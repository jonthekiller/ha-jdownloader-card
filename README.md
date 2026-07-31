# JDownloader Card for Home Assistant

A custom Lovelace card for managing your [JDownloader 2](https://jdownloader.org/) instances directly from your Home Assistant dashboard.

> **Prerequisites**: Requires the [myjdownloader](https://github.com/doudz/homeassistant-myjdownloader) Home Assistant integration to be installed and configured.

## Features

- **Status overview**: Real-time download status (running, paused, stopped, idle)
- **Speed & ETA**: Current download speed and estimated time remaining
- **Add links**: Add download links with configurable options:
  - Multiple links at once (one per line)
  - **Destination folder** with autocomplete from recent folders and current downloads
  - Package name, priority, autostart, auto-extract
- **Download controls**: Start, pause, stop, speed limit toggle
- **Per-package details**: Expand packages to see individual file progress
- **Recent folders**: Automatically remembers your last used download folders
- **Multi-instance**: Switch between multiple JDownloader instances
- **Auto-refresh**: Configurable refresh interval
- **Mushroom-inspired design**: Clean, theme-aware UI
- **i18n**: English and French translations

## Installation

### Manual Installation

1. Copy `dist/jdownloader-card.js` to `/config/www/community/ha-jdownloader-card/` in your Home Assistant config directory
2. Register as a Module resource: **Settings** > **Devices & Services** > **Devices & Services** (three dots) > **Resources**
   - URL: `/community/ha-jdownloader-card/jdownloader-card.js`
   - Type: `Module`
3. Add the card to your dashboard:
   - Either via the UI editor (should appear as "JDownloader Card")
   - Or via YAML configuration

### YAML Configuration

```yaml
type: custom:jdownloader-card
title: JDownloader
sensor_name: jdownloader        # Must match your myjdownloader integration
refresh_interval: 30             # Auto-refresh every 30 seconds
autostart: true                  # Start downloads immediately after adding
show_finished: true              # Show finished downloads
default_download_path: /path/to/downloads  # Optional default folder
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | string | `"JDownloader"` | Card title |
| `sensor_name` | string | `"jdownloader"` | Sensor name prefix (must match integration) |
| `instance` | string | - | Pre-select a JDownloader instance |
| `refresh_interval` | number | `30` | Refresh interval in seconds |
| `show_finished` | boolean | `true` | Show finished downloads |
| `autostart` | boolean | `true` | Auto-start downloads when adding links |
| `default_download_path` | string | - | Pre-fill destination folder |
| `hide_title` | boolean | `false` | Hide card title |
| `hide_instance` | boolean | `false` | Hide instance selector |
| `hide_controls` | boolean | `false` | Hide play/pause/stop buttons |
| `hide_add_link` | boolean | `false` | Hide the add link section |
| `hide_speed` | boolean | `false` | Hide speed display |
| `hide_eta` | boolean | `false` | Hide ETA display |

## Requirements

- **Home Assistant** >= 2024.1.0
- **[myjdownloader integration](https://github.com/doudz/homeassistant-myjdownloader)** installed and configured

## How It Works

This card reads sensor data from the myjdownloader HA integration and calls its services:

- **Sensor entities** read:
  - `sensor.jdownloader_<instance>_status` — Download status
  - `sensor.jdownloader_<instance>_download_speed` — Download speed
  - `sensor.jdownloader_<instance>_packages` — Package list with progress
  - `sensor.jdownloader_<instance>_links` — Individual link details
  - `switch.jdownloader_<instance>_pause` — Pause state
  - `switch.jdownloader_<instance>_limit` — Speed limit state

- **Services called**:
  - `myjdownloader.add_links` — Add download links
  - `myjdownloader.start_downloads` — Start downloads
  - `myjdownloader.stop_downloads` — Stop downloads
  - `switch.toggle` — Toggle pause / speed limit

## Development

```bash
npm install
npm run build     # Build to dist/
npm run start     # Watch mode
```

### Deploy to Home Assistant

```bash
# Copy to HA config (adjust path as needed)
mkdir -p /config/www/community/ha-jdownloader-card
cp dist/jdownloader-card.js /config/www/community/ha-jdownloader-card/

# Or via SSH to your HA instance
scp dist/jdownloader-card.js hassio@<ha-ip>:/config/www/community/ha-jdownloader-card/
```

## License

MIT
