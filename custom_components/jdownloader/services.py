"""Services for JDownloader Local API integration."""

import logging

import homeassistant.helpers.config_validation as cv
import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError

from .const import (
    API_ADD_LINKS,
    API_CLEAN_LINKGRABBER,
    API_PAUSE,
    API_QUERY_LINKGRABBER_PACKAGES,
    API_SET_DOWNLOAD_LIMIT,
    API_START,
    API_STOP,
    CLEANUP_ACTION_FAILED,
    CLEANUP_ACTION_FINISHED,
    CLEANUP_MODE_LINKS_ONLY,
    DATA_AUTOSTART,
    DATA_DESTINATION_FOLDER,
    DATA_LINKS,
    DATA_PACKAGE_NAME,
    DATA_PRIORITY,
    DATA_SPEED_LIMIT_KB,
    DOMAIN,
    SERVICE_ADD_LINK,
    SERVICE_CLEAN_FINISHED,
    SERVICE_PAUSE,
    SERVICE_RESUME,
    SERVICE_SPEED_LIMIT,
    SERVICE_START,
    SERVICE_STOP,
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

    async def _clean_finished(service_call: ServiceCall) -> None:
        """Remove finished/failed links from Linkgrabber (without deleting files).

        Uses /linkgrabberv2/cleanup via GET with query params (deprecated API format).
        """
        from urllib.parse import urlencode

        coordinator = _get_coordinator(hass)

        # Query Linkgrabber packages to get finished/failed UUIDs
        try:
            query_post_data = {
                "params": [{"uuid": True, "finished": True, "status": True, "enabled": True}],
                "revision": -1,
            }
            result = await coordinator._api_call(API_QUERY_LINKGRABBER_PACKAGES, query_post_data)
            pkg_list = result.get("data", [])
        except Exception as err:  # pylint: disable=broad-except
            _LOGGER.warning("Failed to query linkgrabber packages: %s", err)
            pkg_list = []

        # Separate finished and failed package UUIDs
        finished_uuids: list[int] = []
        failed_uuids: list[int] = []
        for pkg in pkg_list:
            uuid = pkg.get("uuid")
            if uuid is None:
                continue
            if pkg.get("finished"):
                finished_uuids.append(uuid)
            elif not pkg.get("enabled", True) or pkg.get("status") in ("offline", "skipped"):
                failed_uuids.append(uuid)

        # Call cleanup via GET with query params
        # Format: /linkgrabberv2/cleanup?linkIds=1,2,3&packageIds=4,5&action=X&mode=Y&selectionType=Z
        cleanup_count = 0

        def _build_cleanup_url(action: str, uuids: list[int]) -> str:
            """Build cleanup URL with query params."""
            params = {
                "linkIds": ",".join(str(u) for u in uuids) if uuids else "",
                "packageIds": ",".join(str(u) for u in uuids) if uuids else "",
                "action": action,
                "mode": CLEANUP_MODE_LINKS_ONLY,
                "selectionType": "ALL",
            }
            return f"{API_CLEAN_LINKGRABBER}?{urlencode(params)}"

        # Clean finished
        if finished_uuids:
            try:
                url = _build_cleanup_url(CLEANUP_ACTION_FINISHED, finished_uuids)
                result = await coordinator._api_call(url)  # type: ignore[arg-type]
                cleanup_count += len(finished_uuids)
                _LOGGER.info("Cleaned %d finished packages: %s", len(finished_uuids), result)
            except Exception as err:  # pylint: disable=broad-except
                _LOGGER.warning("Failed to clean finished packages: %s", err)
        else:
            # No UUIDs — clean all finished via empty params
            try:
                url = _build_cleanup_url(CLEANUP_ACTION_FINISHED, [])
                result = await coordinator._api_call(url)  # type: ignore[arg-type]
                _LOGGER.info("Cleaned all finished packages: %s", result)
                cleanup_count += 1
            except Exception as err:  # pylint: disable=broad-except
                _LOGGER.warning("Failed to clean finished packages: %s", err)

        # Clean failed/offline
        if failed_uuids:
            try:
                url = _build_cleanup_url(CLEANUP_ACTION_FAILED, failed_uuids)
                result = await coordinator._api_call(url)  # type: ignore[arg-type]
                cleanup_count += len(failed_uuids)
                _LOGGER.info("Cleaned %d failed packages: %s", len(failed_uuids), result)
            except Exception as err:  # pylint: disable=broad-except
                _LOGGER.warning("Failed to clean failed packages: %s", err)
        else:
            # No UUIDs — clean all failed via empty params
            try:
                url = _build_cleanup_url(CLEANUP_ACTION_FAILED, [])
                result = await coordinator._api_call(url)  # type: ignore[arg-type]
                _LOGGER.info("Cleaned all failed packages: %s", result)
                cleanup_count += 1
            except Exception as err:  # pylint: disable=broad-except
                _LOGGER.warning("Failed to clean failed packages: %s", err)

        if cleanup_count > 0:
            _LOGGER.info("Total cleaned operations: %d", cleanup_count)
        else:
            _LOGGER.info("No packages to clean from Linkgrabber")

    hass.services.async_register(
        DOMAIN, SERVICE_ADD_LINK, _add_link, schema=ADD_LINK_SCHEMA
    )
    hass.services.async_register(DOMAIN, SERVICE_START, _start)
    hass.services.async_register(DOMAIN, SERVICE_STOP, _stop)
    hass.services.async_register(DOMAIN, SERVICE_PAUSE, _pause)
    hass.services.async_register(DOMAIN, SERVICE_CLEAN_FINISHED, _clean_finished)
    hass.services.async_register(DOMAIN, SERVICE_RESUME, _resume)
    hass.services.async_register(
        DOMAIN, SERVICE_SPEED_LIMIT, _speed_limit, schema=SPEED_LIMIT_SCHEMA
    )
