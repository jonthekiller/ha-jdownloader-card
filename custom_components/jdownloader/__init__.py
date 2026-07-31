"""JDownloader Local API integration."""

import logging

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_NAME, EVENT_HOMEASSISTANT_STOP
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.typing import ConfigType
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

from .const import (
    CONF_API_URL,
    CONF_REFRESH_INTERVAL,
    DEFAULT_API_URL,
    DEFAULT_NAME,
    DEFAULT_REFRESH_INTERVAL,
    DOMAIN,
    MANUFACTURER,
)
from .coordinator import JDownloaderCoordinator
from .services import async_setup_services

PLATFORMS = ["sensor"]

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = vol.Schema(
    {
        DOMAIN: vol.Schema(
            {
                vol.Optional(CONF_API_URL, default=DEFAULT_API_URL): vol.Url(),
                vol.Optional(CONF_REFRESH_INTERVAL, default=DEFAULT_REFRESH_INTERVAL): vol.All(
                    vol.Coerce(int), vol.Range(min=5, max=3600)
                ),
            }
        )
    },
    extra=vol.ALLOW_EXTRA,
)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up the JDownloader integration from YAML config."""
    async_setup_services(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up JDownloader from a config entry."""
    hass_data = hass.data.get(DOMAIN)
    if hass_data is None:
        hass_data = hass.data[DOMAIN] = {"config_entries": {}}

    api_url = entry.data.get(CONF_API_URL, DEFAULT_API_URL)
    refresh_interval = entry.data.get(CONF_REFRESH_INTERVAL, DEFAULT_REFRESH_INTERVAL)
    name = entry.data.get(CONF_NAME, entry.title or DEFAULT_NAME)

    coordinator = JDownloaderCoordinator(
        hass=hass,
        name=name,
        api_url=api_url,
        refresh_interval=refresh_interval,
    )

    await coordinator.async_config_entry_first_refresh()

    hass_data["config_entries"][entry.entry_id] = {
        "coordinator": coordinator,
    }

    # Register device
    device_registry = dr.async_get(hass)
    device_registry.async_get_or_create(
        config_entry_id=entry.entry_id,
        connections=set(),
        identifiers={(DOMAIN, entry.entry_id)},
        name=name,
        manufacturer=MANUFACTURER,
        model="JDownloader",
    )

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    async_setup_services(hass)

    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    if await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        hass.data[DOMAIN]["config_entries"].pop(entry.entry_id)

        # Remove entities
        entity_reg = er.async_get(hass)
        for ent in er.async_entries_for_config_entry(entity_reg, entry.entry_id):
            entity_reg.async_remove(ent.entity_id)

        # Remove device
        device_reg = dr.async_get(hass)
        for device in dr.async_entries_for_config_entry(device_reg, entry.entry_id):
            device_reg.async_remove_device(device.id)

        return True
    return False
