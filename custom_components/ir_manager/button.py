from homeassistant.components.button import ButtonEntity
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from . import DOMAIN, transmit

async def async_setup_entry(hass, entry, async_add_entities):
    known = set()
    registry = er.async_get(hass)

    @callback
    def sync():
        current = {key:(device,item) for device in entry.data["devices"].values()
                   for key,item in device["keys"].items()}
        for entity in er.async_entries_for_config_entry(registry,entry.entry_id):
            if entity.domain=="button" and entity.unique_id not in current:
                registry.async_remove(entity.entity_id)
        new = [IRButton(key,*pair) for key,pair in current.items() if key not in known]
        known.clear()
        known.update(current)
        if new:
            async_add_entities(new)
    entry.async_on_unload(async_dispatcher_connect(hass,DOMAIN+"_sync",sync))
    sync()

class IRButton(ButtonEntity):
    _attr_should_poll = False
    _attr_icon = "mdi:remote"

    def __init__(self,key,device,item):
        self._attr_unique_id = key
        self._attr_name = f"{device['name']} {item['name']}"
        self.device = device

    async def async_press(self):
        entry, lock = self.hass.data[DOMAIN]
        if lock.locked():
            raise HomeAssistantError("IR Manager is bezig.")
        async with lock:
            await transmit(self.hass,self.device,self.unique_id,context=self._context)
