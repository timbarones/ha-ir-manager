"""One logical switch per pair of independent IR commands."""
from homeassistant.components.switch import SwitchEntity
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.restore_state import RestoreEntity

from . import DOMAIN, transmit
from .button import device_info


async def async_setup_entry(hass, entry, async_add_entities):
    known = set()
    registry = er.async_get(hass)

    @callback
    def sync():
        current = {
            uid: (device, pair)
            for device in entry.data["devices"].values()
            for uid, pair in device.get("switches", {}).items()
        }
        for entity in er.async_entries_for_config_entry(registry, entry.entry_id):
            if (entity.domain == "switch" and entity.platform == DOMAIN
                    and entity.unique_id not in current):
                registry.async_remove(entity.entity_id)
        new = [IRSwitch(uid, *data) for uid, data in current.items() if uid not in known]
        known.clear()
        known.update(current)
        if new:
            async_add_entities(new)

    entry.async_on_unload(async_dispatcher_connect(hass, DOMAIN+"_sync", sync))
    sync()


class IRSwitch(SwitchEntity, RestoreEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_is_on = None

    def __init__(self, uid, device, pair):
        self._attr_unique_id = uid
        self._attr_device_info = device_info(device)
        self._attr_name = None if pair["name"].casefold() == device["name"].casefold() else pair["name"]
        self._device = device
        self._pair = pair

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last and last.state in ("on", "off"):
            self._attr_is_on = last.state == "on"
        self.async_on_remove(async_dispatcher_connect(self.hass, DOMAIN+"_sent", self._sent))

    @callback
    def _sent(self, key):
        if key in (self._pair["on"], self._pair["off"]):
            self._attr_is_on = key == self._pair["on"]
            self.async_write_ha_state()

    async def _send(self, action):
        entry, lock = self.hass.data[DOMAIN]
        if lock.locked():
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="busy")
        async with lock:
            await transmit(self.hass, self._device, self._pair[action], context=self._context)

    async def async_turn_on(self, **kwargs):
        await self._send("on")

    async def async_turn_off(self, **kwargs):
        await self._send("off")
