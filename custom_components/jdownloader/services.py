"""Services for JDownloader Local API integration."""

import asyncio
import logging

import homeassistant.helpers.config_validation as cv
import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError

from .const import (
    API_ADD_LINKS,
    API_CLEAN_LINKGRABBER,
    API_PAUSE,
    API_CLEAN_DOWNLOADS,
    API_MOVE_TO_DOWNLOAD_LIST,
    API_QUERY_DOWNLOADS_PACKAGES,
    API_QUERY_LINKGRABBER_PACKAGES,
    API_REMOVE_LINKGRABBER,
    API_SET_DOWNLOAD_LIMIT,
    API_START,
    API_STOP,
    CLEANUP_ACTION_FAILED,
    CLEANUP_ACTION_FINISHED,
    CLEANUP_MODE_LINKS_ONLY,
    DATA_AUTOSTART,
    DATA_DESTINATION_FOLDER,
    DATA_LINKS,
    DATA_LINKGRABBER_PACKAGE_UUIDS,
    DATA_PACKAGE_IDS,
    DATA_PACKAGE_NAME,
    DATA_PRIORITY,
    DATA_SPEED_LIMIT_KB,
    DOMAIN,
    SERVICE_ADD_LINK,
    SERVICE_CLEAN_FINISHED,
    SERVICE_DELETE_LINKGRABBER,
    SERVICE_MOVE_TO_DOWNLOAD,
    SERVICE_PAUSE,
    SERVICE_RESUME,
    SERVICE_SPEED_LIMIT,
    SERVICE_START,
    SERVICE_STOP,
)
from .coordinator import JDownloaderCoordinator

_LOGGER = logging.getLogger(__name__)


def _async_refresh(hass: HomeAssistant) -> None:
    """Schedule a coordinator refresh 2s after an action."""
    async def _refresh_later() -> None:
        await asyncio.sleep(2)
        coordinator = _get_coordinator(hass)
        await coordinator.async_refresh()
    asyncio.create_task(_refresh_later())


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
            _async_refresh(hass)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to add links: {err}") from err

    async def _start(service_call: ServiceCall) -> None:
        """Start downloads.

        Moves any linkgrabber packages to the download list first,
        then starts the download controller.
        /downloadcontroller/start alone only sets RUNNING state
        but does NOT move packages from linkgrabber.
        """
        coordinator = _get_coordinator(hass)
        try:
            # Step 1: query linkgrabber packages and move them to download list
            lg_query = {
                "params": [{"uuid": True, "finished": True}],
                "revision": -1,
            }
            lg_result = await coordinator._api_call(API_QUERY_LINKGRABBER_PACKAGES, lg_query)
            lg_packages = lg_result.get("data", [])
            if lg_packages:
                uuids = [p["uuid"] for p in lg_packages if not p.get("finished")]
                if uuids:
                    ids_json = "[" + ",".join(str(u) for u in uuids) + "]"
                    from urllib.parse import quote as url_quote
                    move_url = (
                        f"{API_MOVE_TO_DOWNLOAD_LIST}"
                        f"?linkIds=%5B%5D&packageIds={url_quote(ids_json, safe='')}"
                    )
                    await coordinator._api_call(move_url)  # type: ignore[arg-type]
                    _LOGGER.info("Moved %d linkgrabber packages to download list", len(uuids))
            else:
                _LOGGER.info("No linkgrabber packages to move")

            # Step 2: start the download controller
            result = await coordinator._api_call(API_START)
            _LOGGER.info("Started downloads: %s", result)
            _async_refresh(hass)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to start downloads: {err}") from err

    async def _stop(service_call: ServiceCall) -> None:
        """Stop downloads."""
        coordinator = _get_coordinator(hass)
        try:
            result = await coordinator._api_call(API_STOP)
            _LOGGER.info("Stopped downloads: %s", result)
            _async_refresh(hass)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to stop downloads: {err}") from err

    async def _pause(service_call: ServiceCall) -> None:
        """Pause downloads."""
        coordinator = _get_coordinator(hass)
        try:
            # GET /downloadcontroller/pause?value=true (per API doc)
            result = await coordinator._api_call(f"{API_PAUSE}?value=true")  # type: ignore[arg-type]
            _LOGGER.info("Paused downloads: %s", result)
            _async_refresh(hass)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to pause downloads: {err}") from err

    async def _resume(service_call: ServiceCall) -> None:
        """Resume paused downloads (pause?value=false)."""
        coordinator = _get_coordinator(hass)
        try:
            result = await coordinator._api_call(f"{API_PAUSE}?value=false")  # type: ignore[arg-type]
            _LOGGER.info("Resumed downloads: %s", result)
            _async_refresh(hass)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to resume downloads: {err}") from err

    async def _speed_limit(service_call: ServiceCall) -> None:
        """Set download speed limit."""
        limit_kb = service_call.data.get(DATA_SPEED_LIMIT_KB, 0)
        coordinator = _get_coordinator(hass)
        try:
            limit_bytes = limit_kb * 1024
            post_data: dict[str, int] = {"limit": limit_bytes}
            result = await coordinator._api_call(API_SET_DOWNLOAD_LIMIT, post_data)
            _LOGGER.info("Set speed limit to %d KB/s: %s", limit_kb, result)
            _async_refresh(hass)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to set speed limit: {err}") from err

    async def _clean_finished(service_call: ServiceCall) -> None:
        """Cleanup finished/failed packages from Download Controller and Linkgrabber.

        Uses cleanup API with empty IDs + selectionType=ALL.
        Reads API doc: downloadsV2/cleanup works without passing individual UUIDs.
        """
        coordinator = _get_coordinator(hass)
        cleanup_count = 0

        # Cleanup Download Controller — finished
        try:
            url = (
                f"{API_CLEAN_DOWNLOADS}?"
                "linkIds=&packageIds="
                "&action=DELETE_FINISHED&mode=REMOVE_LINKS_ONLY&selectionType=ALL"
            )
            result = await coordinator._api_call(url)  # type: ignore[arg-type]
            cleanup_count += 1
            _LOGGER.info("Cleaned finished from downloads: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            _LOGGER.warning("Failed to clean finished downloads: %s", err)

        # Cleanup Download Controller — failed
        try:
            url = (
                f"{API_CLEAN_DOWNLOADS}?"
                "linkIds=&packageIds="
                "&action=DELETE_FAILED&mode=REMOVE_LINKS_ONLY&selectionType=ALL"
            )
            result = await coordinator._api_call(url)  # type: ignore[arg-type]
            cleanup_count += 1
            _LOGGER.info("Cleaned failed from downloads: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            _LOGGER.warning("Failed to clean failed downloads: %s", err)

        # Cleanup Linkgrabber — finished
        try:
            url = (
                f"{API_CLEAN_LINKGRABBER}?"
                "linkIds=&packageIds="
                "&action=DELETE_FINISHED&mode=REMOVE_LINKS_ONLY&selectionType=ALL"
            )
            result = await coordinator._api_call(url)  # type: ignore[arg-type]
            cleanup_count += 1
            _LOGGER.info("Cleaned finished from linkgrabber: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            _LOGGER.warning("Failed to clean finished from linkgrabber: %s", err)

        # Cleanup Linkgrabber — failed
        try:
            url = (
                f"{API_CLEAN_LINKGRABBER}?"
                "linkIds=&packageIds="
                "&action=DELETE_FAILED&mode=REMOVE_LINKS_ONLY&selectionType=ALL"
            )
            result = await coordinator._api_call(url)  # type: ignore[arg-type]
            cleanup_count += 1
            _LOGGER.info("Cleaned failed from linkgrabber: %s", result)
        except Exception as err:  # pylint: disable=broad-except
            _LOGGER.warning("Failed to clean failed from linkgrabber: %s", err)

        _LOGGER.info("Cleanup complete: %d operations executed", cleanup_count)
        _async_refresh(hass)

    async def _move_to_download(service_call: ServiceCall) -> None:
        """Move packages from Linkgrabber to Download List.

        Accepts package_ids (list of package UUIDs) to move.
        API requires arrays encoded as JSON strings in query params:
        packageIds=[12345,67890] (not packageIds=12345,67890)
        """
        package_ids = service_call.data.get(DATA_PACKAGE_IDS, [])
        coordinator = _get_coordinator(hass)
        try:
            # Encode arrays as JSON strings in URL (deprecated API format)
            ids_json = "[" + ",".join(str(p) for p in package_ids) + "]"
            from urllib.parse import quote as url_quote
            url = f"{API_MOVE_TO_DOWNLOAD_LIST}?linkIds=%5B%5D&packageIds={url_quote(ids_json, safe='')}"
            result = await coordinator._api_call(url)  # type: ignore[arg-type]
            _LOGGER.info("Moved %d packages to download list: %s", len(package_ids), result)
            _async_refresh(hass)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to move to download list: {err}") from err

    async def _delete_linkgrabber(service_call: ServiceCall) -> None:
        """Delete packages from Linkgrabber via removeLinks (GET, query params).

        API: /linkgrabberv2/removeLinks?linkIds&packageIds
        """
        package_uuids = service_call.data.get(DATA_LINKGRABBER_PACKAGE_UUIDS, [])
        coordinator = _get_coordinator(hass)
        try:
            ids_json = "[" + ",".join(str(u) for u in package_uuids) + "]"
            from urllib.parse import quote as url_quote
            url = (
                f"{API_REMOVE_LINKGRABBER}?"
                f"linkIds=%5B%5D&packageIds={url_quote(ids_json, safe='')}"
            )
            result = await coordinator._api_call(url)  # type: ignore[arg-type]
            _LOGGER.info("Deleted %d packages from linkgrabber: %s", len(package_uuids), result)
            _async_refresh(hass)
        except Exception as err:  # pylint: disable=broad-except
            raise HomeAssistantError(f"Failed to delete from linkgrabber: {err}") from err

    hass.services.async_register(
        DOMAIN, SERVICE_ADD_LINK, _add_link, schema=ADD_LINK_SCHEMA
    )
    hass.services.async_register(DOMAIN, SERVICE_START, _start)
    hass.services.async_register(DOMAIN, SERVICE_STOP, _stop)
    hass.services.async_register(DOMAIN, SERVICE_PAUSE, _pause)
    hass.services.async_register(DOMAIN, SERVICE_CLEAN_FINISHED, _clean_finished)
    hass.services.async_register(DOMAIN, SERVICE_MOVE_TO_DOWNLOAD, _move_to_download)
    hass.services.async_register(DOMAIN, SERVICE_RESUME, _resume)
    hass.services.async_register(
        DOMAIN, SERVICE_SPEED_LIMIT, _speed_limit, schema=SPEED_LIMIT_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_DELETE_LINKGRABBER, _delete_linkgrabber
    )
