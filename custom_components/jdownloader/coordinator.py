import asyncio
import datetime
import logging
from dataclasses import dataclass, field
from typing import Any

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import (
    API_GET_SPEED,
    API_GET_STATUS,
    API_GET_SAVE_TO,
    API_PING,
    API_QUERY_LINKGRABBER_LINKS,
    API_QUERY_LINKGRABBER_PACKAGES,
    API_QUERY_LINKS,
    API_QUERY_PACKAGES,
    CONF_API_URL,
    CONF_REFRESH_INTERVAL,
    DEFAULT_REFRESH_INTERVAL,
)

_LOGGER = logging.getLogger(__name__)


@dataclass
class JDStatus:
    """Status data from JDownloader."""
    running: bool = False
    connected: bool = False
    state: str = "IDLE"
    download_speed: int = 0
    download_size: int = 0
    downloaded_bytes: int = 0
    total_bytes: int = 0
    offline_count: int = 0
    offline_size: int = 0
    paused_count: int = 0
    paused_size: int = 0
    online_count: int = 0
    online_size: int = 0
    skippable_count: int = 0
    extractable_count: int = 0
    antibot_count: int = 0
    waiting_captcha_count: int = 0
    finished_download_count: int = 0
    finished_download_size: int = 0
    finished_extraction_count: int = 0
    finished_extraction_size: int = 0


@dataclass
class JDLink:
    """A single download link."""
    uuid: int = 0
    name: str = ""
    url: str = ""
    status: str = ""
    bytes_loaded: int = 0
    bytes_total: int = 0
    percent: int = 0
    speed: int = 0
    host: str = ""
    package_uuid: int = 0
    enabled: bool = True
    finished: bool = False
    skipped: bool = False
    eta: int = 0


@dataclass
class JDPackage:
    """A download package."""
    uuid: int = 0
    name: str = ""
    bytes_loaded: int = 0
    bytes_total: int = 0
    percent: int = 0
    speed: int = 0
    status: str = ""
    enabled: bool = True
    finished: bool = False
    running: bool = False
    priority: str = "0"
    hosts: list[str] = field(default_factory=list)
    save_to: str = ""
    comment: str = ""
    child_count: int = 0
    active_task: str = ""
    eta: int = 0


@dataclass
class JDLinkgrabberPackage:
    """A Linkgrabber package (queued, not yet downloading)."""
    uuid: int = 0
    name: str = ""
    bytes_total: int = 0
    enabled: bool = True
    finished: bool = False
    priority: str = "0"
    hosts: list[str] = field(default_factory=list)
    save_to: str = ""
    comment: str = ""
    child_count: int = 0


@dataclass
class JDLinkgrabberLink:
    """A single link in the Linkgrabber."""
    uuid: int = 0
    name: str = ""
    url: str = ""
    status: str = ""
    bytes_total: int = 0
    host: str = ""
    package_uuid: int = 0
    enabled: bool = True
    finished: bool = False

@dataclass
class JDownloaderData:
    """All data from JDownloader."""
    status: JDStatus = field(default_factory=JDStatus)
    packages: list[JDPackage] = field(default_factory=list)
    links: list[JDLink] = field(default_factory=list)
    linkgrabber_packages: list[JDLinkgrabberPackage] = field(default_factory=list)
    linkgrabber_links: list[JDLinkgrabberLink] = field(default_factory=list)
    folders: list[str] = field(default_factory=list)
    folder_history: list[str] = field(default_factory=list)
    connected: bool = False

class JDownloaderCoordinator(DataUpdateCoordinator[JDownloaderData]):
    """Class to manage fetching JDownloader data."""

    def __init__(
        self,
        hass: HomeAssistant,
        name: str,
        api_url: str,
        refresh_interval: int = DEFAULT_REFRESH_INTERVAL,
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            _LOGGER,
            name=f"JDownloader ({name})",
            update_interval=datetime.timedelta(seconds=refresh_interval),
        )
        self.api_url = api_url.rstrip("/")
        self._session: aiohttp.ClientSession | None = None

    @property
    def status(self) -> JDStatus | None:
        """Return status."""
        return self.data.status if self.data else None

    @property
    def packages(self) -> list[JDPackage]:
        """Return packages."""
        return self.data.packages if self.data else []

    @property
    def links(self) -> list[JDLink]:
        """Return links."""
        return self.data.links if self.data else []

    @property
    def connected(self) -> bool:
        """Return connection status."""
        return self.data.connected if self.data else False

    def _get_session(self) -> aiohttp.ClientSession:
        """Get or create aiohttp session."""
        if self._session is None or self._session.closed:
            self._session = aiohttp.ClientSession()
        return self._session

    def _api_url(self, endpoint: str) -> str:
        """Build full API URL."""
        return f"{self.api_url}{endpoint}"

    async def _api_call(self, endpoint: str, post_data: dict | None = None) -> dict:
        """Make an API call to JDownloader.

        The deprecated JDownloader API:
        - POST with JSON body for complex queries (addLinks, queryLinks)
        - GET with query params for simple calls (pause, start, stop)
        """
        import json as _json
        from urllib.parse import urlencode

        session = self._get_session()
        base_url = self._api_url(endpoint)

        try:
            timeout = aiohttp.ClientTimeout(total=10)
            if post_data is not None:
                # POST with JSON body
                _LOGGER.debug("POST %s -> json=%s", base_url, _json.dumps(post_data)[:200])
                async with session.post(
                    base_url, json=post_data, timeout=timeout
                ) as resp:
                    _LOGGER.debug("POST %s -> %s", base_url, resp.status)
                    resp.raise_for_status()
                    result = await resp.json()
                    data = result.get("data")
                    if isinstance(data, str) and data:
                        return _json.loads(data)
                    return result
            else:
                # GET request
                async with session.get(base_url, timeout=timeout) as resp:
                    _LOGGER.debug("GET %s -> %s", base_url, resp.status)
                    resp.raise_for_status()
                    result = await resp.json()
                    data = result.get("data")
                    if isinstance(data, str) and data:
                        return _json.loads(data)
                    return result
        except asyncio.TimeoutError as err:
            raise UpdateFailed(f"Timeout connecting to {base_url}") from err
        except aiohttp.ClientError as err:
            raise UpdateFailed(f"Error connecting to {base_url}: {err}") from err
        except Exception as err:
            raise UpdateFailed(f"Error calling {base_url}: {err}") from err

    async def _async_update_data(self) -> JDownloaderData:
        """Fetch all data from JDownloader API."""
        data = JDownloaderData()

        # Ping
        try:
            result = await self._api_call(API_PING)
            data.connected = result.get("data", False)
        except UpdateFailed:
            return data

        if not data.connected:
            return data

        # Status
        try:
            result = await self._api_call(API_GET_STATUS)
            status_data = result.get("data", {})
            data.status = JDStatus(
                running=status_data.get("running", False),
                connected=status_data.get("connected", True),
                state=status_data.get("state", "IDLE"),
                download_size=status_data.get("download_size", 0),
                downloaded_bytes=status_data.get("downloaded_bytes", 0),
                total_bytes=status_data.get("total_bytes", 0),
                offline_count=status_data.get("offline_count", 0),
                offline_size=status_data.get("offline_size", 0),
                paused_count=status_data.get("paused_count", 0),
                paused_size=status_data.get("paused_size", 0),
                online_count=status_data.get("online_count", 0),
                online_size=status_data.get("online_size", 0),
                skippable_count=status_data.get("skippable_count", 0),
                extractable_count=status_data.get("extractable_count", 0),
                antibot_count=status_data.get("antibot_count", 0),
                waiting_captcha_count=status_data.get("waiting_captcha_count", 0),
                finished_download_count=status_data.get("finished_download_count", 0),
                finished_download_size=status_data.get("finished_download_size", 0),
                finished_extraction_count=status_data.get("finished_extraction_count", 0),
                finished_extraction_size=status_data.get("finished_extraction_size", 0),
            )
        except UpdateFailed:
            pass

        # Speed
        try:
            result = await self._api_call(API_GET_SPEED)
            data.status.download_speed = result.get("data", 0)
        except UpdateFailed:
            data.status.download_speed = 0

        # Packages
        try:
            post_data = {
                "params": [
                    {
                        "bytesLoaded": True,
                        "bytesTotal": True,
                        "childCount": True,
                        "enabled": True,
                        "eta": True,
                        "finished": True,
                        "hosts": True,
                        "name": True,
                        "priority": True,
                        "running": True,
                        "saveTo": True,
                        "speed": True,
                        "status": True,
                        "uuid": True,
                    }
                ],
                "revision": -1,
            }
            result = await self._api_call(API_QUERY_PACKAGES, post_data)
            pkg_list = result.get("data", [])
            data.packages = [
                JDPackage(
                    uuid=p.get("uuid", 0),
                    name=p.get("name", ""),
                    bytes_loaded=p.get("bytesLoaded", 0),
                    bytes_total=p.get("bytesTotal", 0),
                    percent=int((p.get("bytesLoaded", 0) / max(p.get("bytesTotal", 1), 1)) * 100),
                    speed=p.get("speed", 0),
                    status=p.get("status", ""),
                    enabled=p.get("enabled", True),
                    finished=p.get("finished", False),
                    running=p.get("running", False),
                    priority=p.get("priority", "0"),
                    hosts=p.get("hosts", []),
                    save_to=p.get("saveTo", ""),
                    comment=p.get("comment", ""),
                    child_count=p.get("childCount", 0),
                    active_task=p.get("activeTask", ""),
                    eta=p.get("eta", 0),
                )
                for p in pkg_list
            ]
            save_to_set: set[str] = set()
            for p in data.packages:
                if p.save_to:
                    save_to_set.add(p.save_to)
            data.folders = sorted(save_to_set)
        except UpdateFailed:
            pass

        # Links
        try:
            post_data = {
                "params": [
                    {
                        "bytesLoaded": True,
                        "bytesTotal": True,
                        "enabled": True,
                        "eta": True,
                        "finished": True,
                        "host": True,
                        "name": True,
                        "packageUUID": True,
                        "skipped": True,
                        "speed": True,
                        "status": True,
                        "url": True,
                        "uuid": True,
                    }
                ],
                "revision": -1,
            }
            result = await self._api_call(API_QUERY_LINKS, post_data)
            link_list = result.get("data", [])
            data.links = [
                JDLink(
                    uuid=l.get("uuid", 0),
                    name=l.get("name", ""),
                    url=l.get("url", ""),
                    status=l.get("status", ""),
                    bytes_loaded=l.get("bytesLoaded", 0),
                    bytes_total=l.get("bytesTotal", 0),
                    percent=int((l.get("bytesLoaded", 0) / max(l.get("bytesTotal", 1), 1)) * 100),
                    speed=l.get("speed", 0),
                    host=l.get("host", ""),
                    package_uuid=l.get("packageUUID", 0),
                    enabled=l.get("enabled", True),
                    finished=l.get("finished", False),
                    skipped=l.get("skipped", False),
                    eta=l.get("eta", 0),
                )
                for l in link_list
            ]
        except UpdateFailed:
            pass

        # Linkgrabber packages (queued, not yet in download list)
        try:
            post_data = {
                "params": [
                    {
                        "bytesTotal": True,
                        "childCount": True,
                        "enabled": True,
                        "finished": True,
                        "hosts": True,
                        "name": True,
                        "priority": True,
                        "saveTo": True,
                        "uuid": True,
                    }
                ],
                "revision": -1,
            }
            result = await self._api_call(API_QUERY_LINKGRABBER_PACKAGES, post_data)
            lg_list = result.get("data", [])
            data.linkgrabber_packages = [
                JDLinkgrabberPackage(
                    uuid=p.get("uuid", 0),
                    name=p.get("name", ""),
                    bytes_total=p.get("bytesTotal", 0),
                    enabled=p.get("enabled", True),
                    finished=p.get("finished", False),
                    priority=p.get("priority", "0"),
                    hosts=p.get("hosts", []),
                    save_to=p.get("saveTo", ""),
                    comment=p.get("comment", ""),
                    child_count=p.get("childCount", 0),
                )
                for p in lg_list
            ]
        except UpdateFailed:
            pass

        # Linkgrabber links (individual entries within packages)
        try:
            post_data = {
                "params": [
                    {
                        "bytesTotal": True,
                        "enabled": True,
                        "finished": True,
                        "host": True,
                        "name": True,
                        "packageUUID": True,
                        "status": True,
                        "url": True,
                        "uuid": True,
                    }
                ],
                "revision": -1,
            }
            result = await self._api_call(API_QUERY_LINKGRABBER_LINKS, post_data)
            lg_link_list = result.get("data", [])
            data.linkgrabber_links = [
                JDLinkgrabberLink(
                    uuid=l.get("uuid", 0),
                    name=l.get("name", ""),
                    url=l.get("url", ""),
                    status=l.get("status", ""),
                    bytes_total=l.get("bytesTotal", 0),
                    host=l.get("host", ""),
                    package_uuid=l.get("packageUUID", 0),
                    enabled=l.get("enabled", True),
                    finished=l.get("finished", False),
                )
                for l in lg_link_list
            ]
        except UpdateFailed:
            pass

        # Folder history (last 30 most recent download folders from JD)
        try:
            result = await self._api_call(API_GET_SAVE_TO)
            history = result.get("data", [])
            if isinstance(history, list):
                # Keep last 30 (most recent first)
                data.folder_history = list(reversed(history))[-30:]
        except UpdateFailed:
            pass

        return data
