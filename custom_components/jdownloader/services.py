"""Services for JDownloader Local API integration."""

import logging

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
)
from .coordinator import JDownloaderCoordinator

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

SPEED_LIMIT_SCHEMA = vol.Schema(
    {
        vol.Optional(DATA_SPEED_LIMIT_KB, default=0): vol.All(vol.Coerce(int), vol.Range(min=0)),
    }
)


def _get_coordinator(hass: HomeAssistant) -> JDownloaderCoordinator:
    """Get the first available coordinator."""
    coordinators = hass.data.get(DOMAIN, {}).get("config_entries", {}).values()
    for data in coordinators:
        coord = data.get("coordinator")
        if coord:
            return coord  # type: ignore[return-value]
    raise HomeAssistantError("JDownloader integration not configured")


def async_setup_services(hass: HomeAssistant) -> None:
    """Set up the JDownloader services."""
    _registered = "_jdownloader_services_registered"
    if getattr(hass, _registered, False):
        return
    setattr(hass, _registered, True)

    async def _add_link(service_call: ServiceCall) -> None:
        """Add links to JDownloader.

        Uses AddLinksQuery format per official docs:
        links = String (single URL) or multiple URLs separated by newline
        """
        links = service_call.data[DATA_LINKS]
        destination_folder = service_call.data.get(DATA_DESTINATION_FOLDER)
        package_name = service_call.data.get(DATA_PACKAGE_NAME)
        autostart = service_call.data.get(DATA_AUTOSTART, True)
        priority = service_call.data.get(DATA_PRIORITY, "default")

        coordinator = _get_coordinator(hass)

        # AddLinksQuery: links is a String (can contain multiple URLs separated by \n)
        links_str = "\n".join(links)
        post_data: dict[str, object] = {"links": links_str}
        if destination_folder is not None:
            post_data["destinationFolder"] = destination_folder
        if package_name is not None:
            post_data["packageName"] = package_name
        if autostart:
            post_data["autostart"] = True
        if priority and priority != "default":
            post_data["priority"] = priority.upper()

        try:
            result = await coordinator._api_call(API_ADD_LINKS, post_data)
            _LOGGER.info("Added %d links to JDownloader: %s", len(links), result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to add links: {err}") from err

    async def _start(service_call: ServiceCall) -> None:
        """Start downloads."""
        coordinator = _get_coordinator(hass)
        try:
            result = await coordinator._api_call(API_START)
            _LOGGER.info("Started downloads: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to start downloads: {err}") from err

    async def _stop(service_call: ServiceCall) -> None:
        """Stop downloads."""
        coordinator = _get_coordinator(hass)
        try:
            result = await coordinator._api_call(API_STOP)
            _LOGGER.info("Stopped downloads: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to stop downloads: {err}") from err

    async def _pause(service_call: ServiceCall) -> None:
        """Pause downloads."""
        coordinator = _get_coordinator(hass)
        try:
            result = await coordinator._api_call(API_PAUSE, {"value": True})
            _LOGGER.info("Paused downloads: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to pause downloads: {err}") from err

    async def _resume(service_call: ServiceCall) -> None:
        """Resume downloads."""
        await _start(service_call)

    async def _speed_limit(service_call: ServiceCall) -> None:
        """Set download speed limit."""
        limit_kb = service_call.data.get(DATA_SPEED_LIMIT_KB, 0)
        coordinator = _get_coordinator(hass)
        try:
            limit_bytes = limit_kb * 1024
            post_data: dict[str, int] = {"limit": limit_bytes}
            result = await coordinator._api_call(API_SET_DOWNLOAD_LIMIT, post_data)
            _LOGGER.info("Set speed limit to %d KB/s: %s", limit_kb, result)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to set speed limit: {err}") from err

    hass.services.async_register(
        DOMAIN, SERVICE_ADD_LINK, _add_link, schema=ADD_LINK_SCHEMA
    )
    hass.services.async_register(DOMAIN, SERVICE_START, _start)
    hass.services.async_register(DOMAIN, SERVICE_STOP, _stop)
    hass.services.async_register(DOMAIN, SERVICE_PAUSE, _pause)
    hass.services.async_register(DOMAIN, SERVICE_RESUME, _resume)
    hass.services.async_register(
        DOMAIN, SERVICE_SPEED_LIMIT, _speed_limit, schema=SPEED_LIMIT_SCHEMA
    )
