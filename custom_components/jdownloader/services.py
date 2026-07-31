"""Services for JDownloader Local API integration."""

import asyncio
import logging

import aiohttp
import homeassistant.helpers.config_validation as cv
import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError

from .const import (
    DOMAIN,
    SERVICE_ADD_LINK,
    SERVICE_START,
    SERVICE_STOP,
    SERVICE_PAUSE,
    SERVICE_RESUME,
    SERVICE_SPEED_LIMIT,
    DATA_AUTOSTART,
    DATA_DESTINATION_FOLDER,
    DATA_LINKS,
    DATA_PACKAGE_NAME,
    DATA_PRIORITY,
    DATA_SPEED_LIMIT_KB,
    API_ADD_LINKS,
    API_START,
    API_PAUSE,
    API_STOP,
    API_SET_DOWNLOAD_LIMIT,
    CONF_API_URL,
)

_LOGGER = logging.getLogger(__name__)

# Service schemas
ADD_LINK_SCHEMA = vol.Schema(
    {
        vol.Required(DATA_LINKS): vol.All(cv.ensure_list, [vol.Url()]),
        vol.Optional(DATA_DESTINATION_FOLDER, default=None): vol.Any(None, str),
        vol.Optional(DATA_PACKAGE_NAME, default=None): vol.Any(None, str),
        vol.Optional(DATA_AUTOSTART, default=True): bool,
        vol.Optional(DATA_PRIORITY, default="default"): vol.In(
            ["highest", "higher", "high", "default", "low", "lower", "lowest"]
        ),
    }
)

START_SCHEMA = vol.Schema({})

STOP_SCHEMA = vol.Schema({})

PAUSE_SCHEMA = vol.Schema({})

RESUME_SCHEMA = vol.Schema({})

SPEED_LIMIT_SCHEMA = vol.Schema(
    {
        vol.Optional(DATA_SPEED_LIMIT_KB, default=0): vol.All(vol.Coerce(int), vol.Range(min=0)),
    }
)


def async_setup_services(hass: HomeAssistant) -> None:
    """Set up the JDownloader services."""
    _registered = "_jdownloader_services_registered"
    if getattr(hass, _registered, False):
        return
    setattr(hass, _registered, True)

    async def _add_link(service_call: ServiceCall) -> None:
        """Add links to JDownloader."""
        links = service_call.data[DATA_LINKS]
        destination_folder = service_call.data.get(DATA_DESTINATION_FOLDER)
        package_name = service_call.data.get(DATA_PACKAGE_NAME)
        autostart = service_call.data.get(DATA_AUTOSTART, True)
        priority = service_call.data.get(DATA_PRIORITY, "default")

        # Find the first coordinator
        coordinators = hass.data.get(DOMAIN, {}).get("config_entries", {}).values()
        coordinator = None
        for data in coordinators:
            coordinator = data.get("coordinator")
            break

        if coordinator is None:
            raise HomeAssistantError("JDownloader integration not found")

        # Build the API payload
        link_data_list = []
        for link in links:
            entry: dict[str, object] = {
                "url": link,
            }
            if destination_folder:
                entry["destFolder"] = destination_folder
            if package_name:
                entry["packageName"] = package_name
            link_data_list.append(entry)

        post_data = {
            "links": link_data_list,
        }
        if autostart:
            post_data["autostart"] = True

        try:
            result = await coordinator._api_call(API_ADD_LINKS, post_data)
            _LOGGER.info("Added %d links to JDownloader: %s", len(links), result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to add links: {err}") from err

    async def _start(service_call: ServiceCall) -> None:
        """Start downloads."""
        coordinators = hass.data.get(DOMAIN, {}).get("config_entries", {}).values()
        coordinator = None
        for data in coordinators:
            coordinator = data.get("coordinator")
            break

        if coordinator is None:
            raise HomeAssistantError("JDownloader integration not found")

        try:
            result = await coordinator._api_call(API_START)
            _LOGGER.info("Started downloads: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to start downloads: {err}") from err

    async def _stop(service_call: ServiceCall) -> None:
        """Stop downloads."""
        coordinators = hass.data.get(DOMAIN, {}).get("config_entries", {}).values()
        coordinator = None
        for data in coordinators:
            coordinator = data.get("coordinator")
            break

        if coordinator is None:
            raise HomeAssistantError("JDownloader integration not found")

        try:
            result = await coordinator._api_call(API_STOP)
            _LOGGER.info("Stopped downloads: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to stop downloads: {err}") from err

    async def _pause(service_call: ServiceCall) -> None:
        """Pause downloads."""
        coordinators = hass.data.get(DOMAIN, {}).get("config_entries", {}).values()
        coordinator = None
        for data in coordinators:
            coordinator = data.get("coordinator")
            break

        if coordinator is None:
            raise HomeAssistantError("JDownloader integration not found")

        try:
            result = await coordinator._api_call(API_PAUSE)
            _LOGGER.info("Paused downloads: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to pause downloads: {err}") from err

    async def _resume(service_call: ServiceCall) -> None:
        """Resume downloads."""
        await _start(service_call)

    async def _speed_limit(service_call: ServiceCall) -> None:
        """Set download speed limit."""
        limit_kb = service_call.data.get(DATA_SPEED_LIMIT_KB, 0)

        coordinators = hass.data.get(DOMAIN, {}).get("config_entries", {}).values()
        coordinator = None
        for data in coordinators:
            coordinator = data.get("coordinator")
            break

        if coordinator is None:
            raise HomeAssistantError("JDownloader integration not found")

        try:
            # Convert KB/s to bytes/s for JDownloader
            limit_bytes = limit_kb * 1024
            post_data = {"limit": limit_bytes}
            result = await coordinator._api_call(API_SET_DOWNLOAD_LIMIT, post_data)
            _LOGGER.info("Set speed limit to %d KB/s: %s", limit_kb, result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to set speed limit: {err}") from err

    hass.services.async_register(
        DOMAIN, SERVICE_ADD_LINK, _add_link, schema=ADD_LINK_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_START, _start, schema=START_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_STOP, _stop, schema=STOP_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_PAUSE, _pause, schema=PAUSE_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_RESUME, _resume, schema=RESUME_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_SPEED_LIMIT, _speed_limit, schema=SPEED_LIMIT_SCHEMA
    )
