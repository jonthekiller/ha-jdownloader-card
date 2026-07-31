# JDownloader Card for Home Assistant

A custom Lovelace card for managing your [JDownloader 2](https://jdownloader.org/) instance directly from your Home Assistant dashboard, via the **local deprecated API** (port 3128) — no cloud, no auth.

## Features

- **Status overview**: Real-time download status (IDLE, ONLINE, paused)
- **Speed & ETA**: Current download speed and estimated time remaining
- **Add links**: Add download links with configurable options:
  - Multiple links at once (one per line)
  - **Destination folder** with autocomplete from recent folders and current downloads
  - Package name, priority, autostart
- **Download controls**: Start, pause, stop
- **Per-package details**: Expand packages to see individual file progress
- **Recent folders**: Automatically remembers your last used download folders
- **Auto-refresh**: Configurable via integration settings
- **Mushroom-inspired design**: Clean, theme-aware UI
- **i18n**: English and French translations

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
| API URL | `http://192.168.1.181:3128` (or your JD IP) |
| Refresh Interval | `30` seconds |

This creates 4 sensors:

| Sensor | Description |
|--------|-------------|
| `sensor.jdownloader_status` | State (`IDLE`, `ONLINE`, etc.) + connection stats |
| `sensor.jdownloader_download_speed` | Download speed in bytes/s |
| `sensor.jdownloader_packages` | Package list with progress, folder, speed |
| `sensor.jdownloader_downloads` | Individual link details |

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
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | string | `"JDownloader"` | Card title |
| `entity_status` | string | `sensor.jdownloader_status` | Status sensor |
| `entity_speed` | string | `sensor.jdownloader_download_speed` | Speed sensor |
| `entity_packages` | string | `sensor.jdownloader_packages` | Packages sensor |
| `entity_downloads` | string | `sensor.jdownloader_downloads` | Downloads sensor |
| `refresh_interval` | number | `30` | Refresh interval in seconds |
| `show_finished` | boolean | `true` | Show finished downloads |
| `autostart` | boolean | `true` | Auto-start when adding links |
| `default_download_path` | string | - | Pre-fill destination folder |
| `compact_mode` | boolean | `false` | Reduce card height |
| `hide_title` | boolean | `false` | Hide card title |
| `hide_controls` | boolean | `false` | Hide play/pause/stop |
| `hide_add_link` | boolean | `false` | Hide add link section |
| `hide_speed` | boolean | `false` | Hide speed display |
| `hide_eta` | boolean | `false` | Hide ETA display |

## Services

The integration provides 6 services:

| Service | Description | Fields |
|---------|-------------|--------|
| `jdownloader.add_link` | Add download links | `links`, `destination_folder`, `package_name`, `autostart`, `priority` |
| `jdownloader.start` | Start all downloads | — |
| `jdownloader.stop` | Stop all downloads | — |
| `jdownloader.pause` | Pause downloads | — |
| `jdownloader.resume` | Resume downloads | — |
| `jdownloader.speed_limit` | Set speed limit | `speed_limit_kb` (0 = unlimited) |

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

## JDownloader Deprecated API

The local API (port 3128) used by this integration:

| Endpoint | Purpose |
|----------|---------|
| `/device/ping` | Check connectivity |
| `/toolbar/getStatus` | Overall status (running, counts, sizes) |
| `/downloadcontroller/getSpeedInBps` | Current download speed |
| `/downloadsV2/queryPackages` | Package list with progress |
| `/downloadsV2/queryLinks` | Individual link details |
| `/linkgrabberv2/addLinks` | Add new download links |
| `/downloadcontroller/resume` | Start downloads |
| `/downloadcontroller/pause` | Pause downloads |
| `/downloadcontroller/stop` | Stop downloads |
| `/downloadcontroller/setDownloadLimit` | Set speed limit |

> [!WARNING]
> The deprecated API has **no authentication** and **no encryption**. Only expose it on your local network.

## Development

```bash
npm install
npm run build     # Build to dist/
npm run start     # Watch mode
```

### Deploy to Home Assistant

```bash
# Card
scp dist/jdownloader-card.js hassio@<ha-ip>:/config/www/community/ha-jdownloader-card/

# Integration
scp -r custom_components/jdownloader/ hassio@<ha-ip>:/config/custom_components/jdownloader/
```

## Git Remote

```
git@jonthekiller.synology.me:jonthekiller/ha-jdownloader-card.git
Port: 2222
Key: ~/.ssh/id_ed25519
```

## License

MIT
