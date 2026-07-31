"""JDownloader Local API integration."""

import logging

import homeassistant.config_entries as config_entries
import homeassistant.helpers.config_validation as cv
import homeassistant.helpers.device_registry as dr
import homeassistant.helpers.entity_registry as er
import voluptuous as vol
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    CONF_NAME,
    CONF_URL,
    EVENT_HOMEASSISTANT_STOP,
    Platform,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.typing import ConfigType

from .const import (
    CONF_API_URL,
    CONF_REFRESH_INTERVAL,
    DEFAULT_API_URL,
    DEFAULT_NAME,
    DEFAULT_REFRESH_INTERVAL,
    DOMAIN,
    MANUFACTURER,
    SERVICE_ADD_LINK,
    SERVICE_PAUSE,
    SERVICE_RESUME,
    SERVICE_SPEED_LIMIT,
    SERVICE_START,
    SERVICE_STOP,
    DATA_AUTOSTART,
    DATA_DESTINATION_FOLDER,
    DATA_LINKS,
    DATA_PACKAGE_NAME,
    DATA_PRIORITY,
    DATA_SPEED_LIMIT_KB,
)
from .coordinator import JDownloaderCoordinator
from .services import async_setup_services

PLATFORMS: list[Platform] = [Platform.SENSOR]

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = vol.Schema(
    {
        DOMAIN: vol.Schema(
            {
                vol.Optional(CONF_API_URL, default=DEFAULT_API_URL): cv.url,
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

    api_url = entry.data.get(CONF_API_URL, entry.data.get(CONF_URL, DEFAULT_API_URL))
    refresh_interval = entry.data.get(CONF_REFRESH_INTERVAL, DEFAULT_REFRESH_INTERVAL)
    name = entry.data.get(CONF_NAME, DEFAULT_NAME)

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
    await async_register_device(hass, entry, name, api_url)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    async_setup_services(hass)

    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    if await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        coordinator = hass.data[DOMAIN]["config_entries"].pop(entry.entry_id)
        # Unregister device
        registry = er.async_get(hass)
        entries = er.async_entries_for_config_entry(registry, entry.entry_id)
        for ent in entries:
            registry.async_remove(ent.entity_id)
        device_registry = dr.async_get(hass)
        devices = dr.async_entries_for_config_entry(device_registry, entry.entry_id)
        for device in devices:
            device_registry.async_remove_device(device.id)
        return True
    return False


async def async_register_device(
    hass: HomeAssistant,
    entry: ConfigEntry,
    name: str,
    api_url: str,
) -> None:
    """Register the JDownloader device."""
    device_registry = dr.async_get(hass)
    device_registry.async_get_or_create(
        config_entry_id=entry.entry_id,
        connections=set(),
        identifiers={(DOMAIN, entry.entry_id)},
        name=name,
        manufacturer=MANUFACTURER,
        model="JDownloader",
    )
