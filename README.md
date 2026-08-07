# JDownloader Card for Home Assistant

A custom Lovelace card for managing your [JDownloader 2](https://jdownloader.org/) instance directly from your Home Assistant dashboard, via the **local deprecated API** (port 3128) — no cloud, no auth.

## Features

- **Status overview**: Real-time download status with normalized states (IDLE, RUNNING/ONLINE, PAUSED, EXTRACTION, STOPPED_STATE, offline)
- **Speed & ETA**: Current download speed and estimated time remaining
- **Add links**: Add download links with configurable options:
  - Multiple links at once (one per line)
  - **Destination folder** with autocomplete from recent folders and current downloads
  - Package name, priority, autostart
- **Download controls**: Play, pause/resume (single toggle button: ❚❚ when running, ▶ when paused/stopped), stop
  - Visual feedback (toast + button flash) on every control click
- **Per-package details**: Expand packages to see individual file progress
- **Linkgrabber queue**: Visual queue section (WAITING badge, reduced opacity), expandable individual links, and a **Move to Download List** button (`⬇`) per package
- **Recent folders**: Automatically remembers your last used download folders
- **Auto-refresh**: Configurable via integration settings
- **Compact mode**: Minimal version of the card
- **Mushroom-inspired design**: Clean, theme-aware UI
- **i18n**: English and French translations

## Screenshots

| Empty state | Linkgrabber queue | Downloading |
|-------------|------------------|-------------|
| ![Empty state](screenshots/empty-state.png) | ![Linkgrabber queue](screenshots/linkgrabber-queue.png) | ![Downloading](screenshots/downloading.png) |

## Architecture

This project has **two parts**:

1. **Python integration** (`custom_components/jdownloader/`) — polls the local JDownloader API and exposes sensors + services
2. **Lovelace card** (`dist/jdownloader-card.js`) — reads sensors and calls services

```
Browser (Card) ←→ Home Assistant ←→ JDownloader API (port 3128)
                      ↑
              custom_components/
              jdownloader/
```

## Prerequisites

- JDownloader 2 running as a Docker add-on on Home Assistant (or accessible on local network)
- **Deprecated API enabled** in JDownloader settings (`DeprecatedApiEnabled=true`, port `3128`)

## Installation

### 1. Python Integration

Copy `custom_components/jdownloader/` to your Home Assistant config:

```bash
scp -r custom_components/jdownloader/ hassio@<ha-ip>:/config/custom_components/jdownloader/
```

Then **restart Home Assistant**.

### 2. Configure Integration

Go to **Settings** → **Devices & Services** → **Add Integration** → search for **"JDownloader Local API"**.

| Field | Value |
|-------|-------|
| Name | `JDownloader` |
| API URL | `http://<your-jd-ip>:3128` (or your JD IP) |
| Refresh Interval | `5` seconds (integration default) |

This creates 5 sensors:

| Sensor | Description |
|--------|-------------|
| `sensor.jdownloader_status` | State (`IDLE`, `ONLINE`, etc.) + connection stats |
| `sensor.jdownloader_download_speed` | Download speed in bytes/s |
| `sensor.jdownloader_packages` | Package list with progress, folder, speed |
| `sensor.jdownloader_downloads` | Individual link details |
| `sensor.jdownloader_linkgrabber` | Linkgrabber queue (packages + individual links) |

### 3. Lovelace Card

Copy `dist/jdownloader-card.js` to `/config/www/community/ha-jdownloader-card/`:

```bash
scp dist/jdownloader-card.js hassio@<ha-ip>:/config/www/community/ha-jdownloader-card/
```

Register as a **Module** resource: **Settings** → **Devices & Services** → **Resources** (three dots)
- URL: `/community/ha-jdownloader-card/jdownloader-card.js`
- Type: `Module`

Add the card to your dashboard (UI editor or YAML).

### YAML Configuration

```yaml
type: custom:jdownloader-card
title: JDownloader
# Entity IDs (auto-detected if omitted)
entity_status: sensor.jdownloader_status
entity_speed: sensor.jdownloader_download_speed
entity_packages: sensor.jdownloader_packages
entity_downloads: sensor.jdownloader_downloads
entity_linkgrabber: sensor.jdownloader_linkgrabber
# Display options
autostart: true
show_finished: true
default_download_path: /path/to/downloads
compact_mode: false
hide_title: false
hide_controls: false
hide_add_link: false
hide_speed: false
hide_eta: false
hide_progress: false
refresh_interval: 30
max_folder_suggestions: 15
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | string | `"JDownloader"` | Card title |
| `entity_status` | string | `sensor.jdownloader_status` | Status sensor |
| `entity_speed` | string | `sensor.jdownloader_download_speed` | Speed sensor |
| `entity_packages` | string | `sensor.jdownloader_packages` | Packages sensor |
| `entity_downloads` | string | `sensor.jdownloader_downloads` | Downloads sensor |
| `entity_linkgrabber` | string | `sensor.jdownloader_linkgrabber` | Linkgrabber sensor |
| `refresh_interval` | number | `30` | Card refresh interval in seconds |
| `show_finished` | boolean | `true` | Show finished downloads |
| `autostart` | boolean | `true` | Auto-start when adding links |
| `default_download_path` | string | - | Pre-fill destination folder |
| `compact_mode` | boolean | `false` | Reduce card height / hide non-essential sections |
| `hide_title` | boolean | `false` | Hide card title |
| `hide_controls` | boolean | `false` | Hide play/pause/stop controls |
| `hide_add_link` | boolean | `false` | Hide add-link section |
| `hide_speed` | boolean | `false` | Hide speed display |
| `hide_eta` | boolean | `false` | Hide ETA display |
| `hide_progress` | boolean | `false` | Hide progress bars |
| `max_folder_suggestions` | number | `15` | Max folder autocomplete suggestions |

## Services

The integration provides 8 services:

| Service | Endpoint | Description |
|---------|----------|-------------|
| `jdownloader.add_link` | `POST /linkgrabberv2/addLinks` | Add download links (AddLinksQuery) |
| `jdownloader.start` | linkgrabber move + `POST /downloadcontroller/start` | Move linkgrabber packages to download list, then start |
| `jdownloader.stop` | `POST /downloadcontroller/stop` | Stop all downloads |
| `jdownloader.pause` | `GET /downloadcontroller/pause?value=true` | Pause downloads |
| `jdownloader.resume` | `GET /downloadcontroller/pause?value=false` | Resume paused downloads |
| `jdownloader.speed_limit` | `POST /downloadcontroller/setDownloadLimit` | Set speed limit (`limit` in bytes) |
| `jdownloader.clean_finished` | `GET /downloadsV2/cleanup` + `GET /linkgrabberv2/cleanup` | Remove finished/failed links (links only, keeps files) |
| `jdownloader.move_to_download` | `GET /linkgrabberv2/moveToDownloadlist` | Move linkgrabber packages to the download list |

### Example: Add link via automation

```yaml
service: jdownloader.add_link
data:
  links:
    - "https://example.com/file.zip"
  destination_folder: "/downloads/movies"
  package_name: "My Movie"
  autostart: true
  priority: default
```

### Example: Pause/Resume

```yaml
# Pause
service: jdownloader.pause
data: {}

# Resume
service: jdownloader.resume
data: {}
```

### Example: Clean finished links

```yaml
service: jdownloader.clean_finished
data: {}
```

### Example: Move linkgrabber packages to download list

```yaml
service: jdownloader.move_to_download
data:
  package_ids:
    - 1234567890
```

### Usage with AI Agents (MCP / Home Assistant integration)

Because this integration exposes standard HA sensors and services, any AI agent with Home Assistant access can fully control JDownloader — no custom API client needed.

**Hermes Agent** (via the built-in Home Assistant platform) can:

- **Read** sensor state → check download progress, speed, queue, ETA
- **Call** services → add links, start/stop/pause, set speed limit, clean finished
- **Automate** → "add this link, start downloading, notify me when done"

Example (Hermes natural language → service call):

```
"Add https://example.com/file.zip to JDownloader, start it, and tell me when it's done."
```

Hermes resolves this to `jdownloader.add_link` + `jdownloader.start`, then polls `sensor.jdownloader_status` until all packages report `finished: true`.

Any tool with HA access (MCP integrations, Home Assistant CLI, Node-RED, etc.) can do the same through the standard HA API:

- `get_state("sensor.jdownloader_status")` → check connection + status
- `get_state("sensor.jdownloader_packages")` → read package list with progress
- `call_service("jdownloader", "add_link", data={…})` → add links
- `call_service("jdownloader", "start")` → start downloads

## API Endpoints Used

The local deprecated API (port 3128) used by this integration:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/device/ping` | GET | Connectivity check |
| `/toolbar/getStatus` | GET | Global status (running, counts, sizes) |
| `/downloadcontroller/getSpeedInBps` | GET | Current download speed |
| `/downloadcontroller/getCurrentState` | GET | Download state |
| `/downloadsV2/queryPackages` | POST | Query download packages |
| `/downloadsV2/queryLinks` | POST | Query individual download links |
| `/downloadsV2/cleanup` | GET | Cleanup downloads (DELETE_FINISHED / DELETE_FAILED) |
| `/linkgrabberv2/queryPackages` | POST | Query linkgrabber packages |
| `/linkgrabberv2/queryLinks` | POST | Query linkgrabber individual links |
| `/linkgrabberv2/addLinks` | POST | Add links (AddLinksQuery) |
| `/linkgrabberv2/cleanup` | GET | Cleanup linkgrabber (finished/failed) |
| `/linkgrabberv2/moveToDownloadlist` | GET | Move linkgrabber → download list |
| `/downloadcontroller/start` | POST | Start downloads |
| `/downloadcontroller/pause` | GET | Pause (`?value=true`) / resume (`?value=false`) |
| `/downloadcontroller/stop` | POST | Stop downloads |
| `/downloadcontroller/setDownloadLimit` | POST | Set speed limit (`limit` in bytes) |
| `/linkcollector/getDownloadFolderHistorySelectionBase` | GET | Download folder history (autocomplete) |

## Card Behavior Notes

- **Status normalization**: the API returns `RUNNING`, `PAUSED`, `PAUSED_STATE`, `STOPPED_STATE`, `EXTRACTION`, etc. The card maps these to coherent CSS classes/badges.
- **Single pause/resume toggle**: one button that shows ❚❚ when running and ▶ when paused/stopped.
- **Control feedback**: every control click shows a toast and flashes the button (green/blue/red).

## License

MIT
