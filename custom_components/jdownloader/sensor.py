"""Sensor platform for JDownloader Local API integration."""

import logging
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import (
    CoordinatorEntity,
    DataUpdateCoordinator,
)

from .const import (
    DEFAULT_NAME,
    DOMAIN,
    MANUFACTURER,
    SENSOR_DOWNLOADS,
    SENSOR_LINKGRABBER,
    SENSOR_PACKAGES,
    SENSOR_SPEED,
    SENSOR_STATUS,
)
from .coordinator import JDownloaderCoordinator, JDownloaderData

_LOGGER = logging.getLogger(__name__)


@dataclass(frozen=True)
class JDownloaderSensorEntityDescription(SensorEntityDescription):
    """Describes JDownloader sensor entity."""
    value_fn: Callable[[JDownloaderData], str | int | float | None] | None = None
    extra_attr_fn: Callable[[JDownloaderData], dict[str, Any]] | None = None


SENSOR_DESCRIPTIONS: list[JDownloaderSensorEntityDescription] = [
    JDownloaderSensorEntityDescription(
        key=SENSOR_STATUS,
        name="Status",
        icon="mdi:download-box",
        value_fn=lambda data: data.status.state if data.connected else "offline",
        extra_attr_fn=lambda data: {
            "running": data.status.running,
            "connected": data.connected,
            "state": data.status.state,
            "download_size": data.status.download_size,
            "downloaded_bytes": data.status.downloaded_bytes,
            "total_bytes": data.status.total_bytes,
            "offline_count": data.status.offline_count,
            "paused_count": data.status.paused_count,
            "folder_history": data.folder_history,
            "online_count": data.status.online_count,
            "finished_download_count": data.status.finished_download_count,
            "finished_download_size": data.status.finished_download_size,
        },
    ),
    JDownloaderSensorEntityDescription(
        key=SENSOR_SPEED,
        name="Download Speed",
        native_unit_of_measurement="B/s",
        icon="mdi:speedometer",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: data.status.download_speed if data.connected else 0,
        extra_attr_fn=lambda data: {
            "speed_bps": data.status.download_speed,
            "speed_mbps": round(data.status.download_speed / (1024 * 1024), 2) if data.status.download_speed else 0,
        },
    ),
    JDownloaderSensorEntityDescription(
        key=SENSOR_PACKAGES,
        name="Packages",
        icon="mdi:package-variant",
        value_fn=lambda data: len(data.packages),
        extra_attr_fn=lambda data: {
            "packages": [
                {
                    "uuid": pkg.uuid,
                    "name": pkg.name,
                    "bytesLoaded": pkg.bytes_loaded,
                    "bytesTotal": pkg.bytes_total,
                    "percent": pkg.percent,
                    "speed": pkg.speed,
                    "status": pkg.status,
                    "enabled": pkg.enabled,
                    "finished": pkg.finished,
                    "running": pkg.running,
                    "priority": pkg.priority,
                    "hosts": pkg.hosts,
                    "saveTo": pkg.save_to,
                    "comment": pkg.comment,
                    "childCount": pkg.child_count,
                    "activeTask": pkg.active_task,
                    "eta": pkg.eta,
                }
                for pkg in data.packages
            ],
            "total_packages": len(data.packages),
            "active_packages": len([p for p in data.packages if p.running]),
            "finished_packages": len([p for p in data.packages if p.finished]),
            "total_bytes": sum(p.bytes_total for p in data.packages),
            "loaded_bytes": sum(p.bytes_loaded for p in data.packages),
        },
    ),
    JDownloaderSensorEntityDescription(
        key=SENSOR_DOWNLOADS,
        name="Downloads",
        icon="mdi:download-multiple",
        value_fn=lambda data: len(data.links),
        extra_attr_fn=lambda data: {
            "links": [
                {
                    "uuid": link.uuid,
                    "name": link.name,
                    "url": link.url,
                    "status": link.status,
                    "bytesLoaded": link.bytes_loaded,
                    "bytesTotal": link.bytes_total,
                    "percent": link.percent,
                    "speed": link.speed,
                    "host": link.host,
                    "packageUUID": link.package_uuid,
                    "enabled": link.enabled,
                    "finished": link.finished,
                    "skipped": link.skipped,
                    "eta": link.eta,
                }
                for link in data.links
            ],
            "total_links": len(data.links),
            "active_links": len([l for l in data.links if l.status == "running"]),
            "finished_links": len([l for l in data.links if l.finished]),
        },
    ),
    JDownloaderSensorEntityDescription(
        key=SENSOR_LINKGRABBER,
        name="Linkgrabber",
        icon="mdi:inbox-arrow-down",
        value_fn=lambda data: len(data.linkgrabber_packages),
        extra_attr_fn=lambda data: {
            "packages": [
                {
                    "uuid": pkg.uuid,
                    "name": pkg.name,
                    "bytesTotal": pkg.bytes_total,
                    "speed": 0,
                    "status": "waiting",
                    "enabled": pkg.enabled,
                    "finished": False,
                    "running": False,
                    "priority": pkg.priority,
                    "hosts": pkg.hosts,
                    "saveTo": pkg.save_to,
                    "comment": pkg.comment,
                    "childCount": pkg.child_count,
                    "activeTask": "",
                    "eta": 0,
                    "percent": 0,
                    "bytesLoaded": 0,
                    "source": "linkgrabber",
                }
                for pkg in data.linkgrabber_packages
            ],
            "links": [
                {
                    "uuid": link.uuid,
                    "name": link.name,
                    "url": link.url,
                    "status": link.status,
                    "bytesTotal": link.bytes_total,
                    "host": link.host,
                    "packageUUID": link.package_uuid,
                    "enabled": link.enabled,
                    "finished": link.finished,
                }
                for link in data.linkgrabber_links
            ],
            "total_packages": len(data.linkgrabber_packages),
            "total_links": len(data.linkgrabber_links),
            "total_bytes": sum(p.bytes_total for p in data.linkgrabber_packages),
        },
    ),
]


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up JDownloader sensors."""
    coordinator: JDownloaderCoordinator = hass.data[DOMAIN]["config_entries"][entry.entry_id]["coordinator"]
    name = entry.title or DEFAULT_NAME

    async_add_entities(
        JDownloaderSensor(coordinator, description, name, entry.entry_id)
        for description in SENSOR_DESCRIPTIONS
    )


class JDownloaderSensor(CoordinatorEntity[JDownloaderCoordinator], SensorEntity):
    """JDownloader sensor entity."""

    entity_description: JDownloaderSensorEntityDescription

    def __init__(
        self,
        coordinator: JDownloaderCoordinator,
        description: JDownloaderSensorEntityDescription,
        name: str,
        entry_id: str,
    ) -> None:
        """Initialize the sensor."""
        super().__init__(coordinator)
        self.coordinator = coordinator
        self.entity_description = description
        self._attr_name = f"{name} {description.name}"
        self._attr_unique_id = f"{entry_id}_{description.key}"
        self._attr_has_entity_name = True

    @property
    def available(self) -> bool:
        """Return if the sensor is available."""
        return self.coordinator.connected

    @property
    def native_value(self) -> str | int | float | None:
        """Return the state of the sensor."""
        if self.entity_description.value_fn is None:
            return None
        try:
            return self.entity_description.value_fn(self.coordinator.data)  # type: ignore[union-arg]
        except Exception:  # pylint: disable=broad-except
            return None

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Return the state attributes of the sensor."""
        if self.entity_description.extra_attr_fn is None:
            return None
        try:
            return self.entity_description.extra_attr_fn(self.coordinator.data)  # type: ignore[union-arg]
        except Exception:  # pylint: disable=broad-except
            return None

    @property
    def device_info(self) -> dict[str, Any]:
        """Return device info."""
        return {
            "identifiers": {(DOMAIN, self._attr_unique_id.split("_")[0])},
            "name": self.coordinator.name,
            "manufacturer": MANUFACTURER,
            "model": "JDownloader",
        }
