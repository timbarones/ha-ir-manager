import asyncio
from copy import deepcopy
from pathlib import Path
from uuid import uuid4

import voluptuous as vol
from homeassistant.components import frontend, panel_custom, websocket_api as ws
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send

DOMAIN = "ir_manager"
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PATH = "ir-manager"
VERSION = "1.2.0"
URL = "/ir_manager_static/panel.js"
PANEL_TAG = "ir-manager-panel-" + VERSION.replace(".", "-")
PLATFORMS = [Platform.BUTTON, Platform.SWITCH]

async def async_setup(hass, config):
    await hass.http.async_register_static_paths([
        StaticPathConfig(URL, str(Path(__file__).with_name("panel.js")), False)
    ])
    ws.async_register_command(hass, manage)
    return True

async def async_setup_entry(hass, entry):
    hass.data[DOMAIN] = (entry, asyncio.Lock())
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await panel_custom.async_register_panel(
        hass, webcomponent_name=PANEL_TAG, frontend_url_path=PATH,
        sidebar_title="IR Manager", sidebar_icon="mdi:remote",
        module_url=f"{URL}?v={VERSION}", require_admin=True)
    return True

async def async_unload_entry(hass, entry):
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    frontend.async_remove_panel(hass, PATH)
    hass.data.pop(DOMAIN, None)
    return True

def remotes(hass):
    return [e.entity_id for e in er.async_get(hass).entities.values()
            if e.platform == "broadlink" and e.domain == "remote" and not e.disabled_by]

async def transmit(hass, device, key, learn=False, context=None):
    target = device["remote"]
    if target not in remotes(hass) or not hass.states.get(target) or hass.states.get(target).state in ("unknown","unavailable"):
        raise HomeAssistantError("BroadLink unavailable. Check your connection and integration.")
    data = {"entity_id":target, "device":"ir_manager_"+device["id"], "command":key}
    if learn:
        data.update(command_type="ir", timeout=30)
    await hass.services.async_call("remote", "learn_command" if learn else "send_command",
                                   data, blocking=True, context=context)
    if not learn:
        hass.data.setdefault(DOMAIN + "_last", {})[device["id"]] = key
        async_dispatcher_send(hass, DOMAIN+"_sent", key)

def label(msg, items):
    value = msg.get("name","").strip()
    if not 1 <= len(value) <= 60:
        raise ValueError("Enter a name of up to 60 characters.")
    if any(item["name"].casefold()==value.casefold() for item in items.values()):
        raise ValueError("This name is already in use.")
    return value

async def change(hass, entry, msg, context):
    devices = deepcopy(entry.data["devices"])
    op = msg["op"]
    if op == "add":
        if msg.get("remote") not in remotes(hass):
            raise ValueError("Select a BroadLink remote.")
        uid = uuid4().hex
        devices[uid] = dict(id=uid, name=label(msg,devices), remote=msg["remote"], keys={})
    else:
        device = devices[msg["device_id"]]
        keys = device["keys"]
        if op == "learn":
            name = label(msg,keys)
            key = uuid4().hex
            await transmit(hass,device,key,True,context)
            keys[key] = {"name":name}
        elif op == "pair":
            on, off = msg.get("on"), msg.get("off")
            if on == off or on not in keys or off not in keys:
                raise ValueError("Select two different buttons on this device.")
            pairs = device.setdefault("switches", {})
            pairs[uuid4().hex] = dict(name=label(msg, pairs), on=on, off=off)
        elif op == "unpair":
            del device["switches"][msg["key"]]
        elif op == "remove":
            del devices[msg["device_id"]]
        else:
            key = msg["key"]
            if key not in keys:
                raise ValueError("Button no longer exists.")
            if op == "forget":
                for pair in device.get("switches", {}).values():
                    if key in (pair["on"], pair["off"]):
                        raise ValueError("Remove the linked switch first.")
                del keys[key]
            else:
                await transmit(hass,device,key,op=="again",context)
                return
    hass.config_entries.async_update_entry(entry, data={"devices":devices})
    async_dispatcher_send(hass,DOMAIN+"_sync")

@ws.websocket_command({
    vol.Required("type"): "ir_manager/manage",
    vol.Required("op"):vol.In(["list","add","learn","again","send","forget","remove","pair","unpair"]),
    vol.Optional("device_id"):str, vol.Optional("key"):str,
    vol.Optional("on"):str, vol.Optional("off"):str,
    vol.Optional("name"):str, vol.Optional("remote"):str})
@ws.async_response
async def manage(hass, connection, msg):
    if not connection.user.is_admin:
        connection.send_error(msg["id"],"unauthorized","Administrator access required.")
        return
    try:
        entry, lock = hass.data[DOMAIN]
        if msg["op"] != "list":
            if lock.locked():
                raise ValueError("Another command is in progress.")
            async with lock:
                await change(hass,entry,msg,connection.context(msg))
        connection.send_result(msg["id"],dict(devices=entry.data["devices"],remotes=remotes(hass), last=dict(hass.data.get(DOMAIN + "_last", {}))))
    except KeyError:
        connection.send_error(msg["id"],"missing","Refresh the page and check the integration.")
    except Exception as exc:
        connection.send_error(msg["id"],"failed",str(exc) or "Request timed out.")
