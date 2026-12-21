from homeassistant.components.button import ButtonEntity
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from . import DOMAIN, transmit

def device_info(device):
    return dr.DeviceInfo(
        identifiers={(DOMAIN, device["id"])},
        name=device["name"],
        model="IR device",
    )


async def async_setup_entry(hass, entry, async_add_entities):
    known = set()
    registry = er.async_get(hass)
    devices = dr.async_get(hass)

    @callback
    def sync():
        # Register even empty remotes, independently of their BroadLink transmitter.
        configured = entry.data["devices"]
        device_ids = {
            device["id"]: devices.async_get_or_create(
                config_entry_id=entry.entry_id, **device_info(device)
            ).id
            for device in configured.values()
        }
        current = {
            key: (device, item)
            for device in configured.values()
            for key, item in device["keys"].items()
        }
        # Attach pre-existing entities, including disabled buttons, without renaming.
        for entity in er.async_entries_for_config_entry(registry, entry.entry_id):
            if entity.domain != "button" or entity.platform != DOMAIN:
                continue
            if entity.unique_id not in current:
                registry.async_remove(entity.entity_id)
                continue
            device_id = device_ids[current[entity.unique_id][0]["id"]]
            if entity.device_id != device_id:
                registry.async_update_entity(entity.entity_id, device_id=device_id)

        for record in list(dr.async_entries_for_config_entry(devices, entry.entry_id)):
            if record.id not in device_ids.values() and any(
                domain == DOMAIN for domain, _ in record.identifiers
            ):
                devices.async_update_device(
                    record.id, remove_config_entry_id=entry.entry_id
                )

        new = [IRButton(key, *pair) for key, pair in current.items() if key not in known]
        known.clear()
        known.update(current)
        if new:
            async_add_entities(new)
    entry.async_on_unload(async_dispatcher_connect(hass,DOMAIN+"_sync",sync))
    sync()

class IRButton(ButtonEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_icon = "mdi:remote"

    def __init__(self,key,device,item):
        self._attr_unique_id = key
        self._attr_device_info = device_info(device)
        self._attr_name = item["name"]
        self.device = device

    async def async_press(self):
        entry, lock = self.hass.data[DOMAIN]
        if lock.locked():
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="busy")
        async with lock:
            await transmit(self.hass,self.device,self.unique_id,context=self._context)
