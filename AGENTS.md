# Project: ha-jdownloader-card

Custom Home Assistant Lovelace card + Python integration for JDownloader 2 via **local deprecated API** (port 3128).

## Rules

> [!CRITICAL] Always Check Sources Before Changes
> 1. **Obsidian**: `Dev-notes` vault → `1-Projects/ha-jdownloader-card/` (context.md, decisions.md, worklog.md, gap-analysis.md)
> 2. **JDownloader API Doc**: `http://192.168.1.181:3128/help` — source de vérité pour endpoints, signatures, objets (AddLinksQuery, CleanupActionOptions...)
> 3. **HA Source**: `https://raw.githubusercontent.com/home-assistant/core/dev/homeassistant/` — vérifie les imports/ casser entre versions

> [!WARNING] Home Assistant évolue rapidement
> - `AddEntitiesHook` → `AddConfigEntryEntitiesCallback` (2025+)
> - `SensorEntity` uses `cached_properties=CACHED_PROPERTIES_WITH_ATTR_`
> - `SensorEntityDescription` uses `frozen_or_thawed=True` (pas `@dataclass(frozen=True)`)
> - `DataUpdateCoordinator.data` est read-only — **pas** d'override par `@property def data`
> - `vol.Url()` au lieu de `cv.url`
> - `aiohttp.ClientTimeout(total=10)` au lieu de `timeout=10` bare int
> - `ha-textfield`, `ha-textarea`, `ha-combo-box` dépréciés HA 2026.7 → éléments HTML natifs

> [!WARNING] Déploiement HA
> - Fichiers `/config/www/` sont en `root:root` — utilise `sudo tee` via SSH
> - Les resources Lovelace DOIVENT être enregistrées (HA → Resources → URL + Type Module)
> - L'intégration Python nécessite un redémarrage complet de HA
> - **HACS ne supporte pas Gitea** (GitHub only) → déploiement manuel obligatoire

## Architecture

```
Browser (Card TypeScript) ←→ Home Assistant ←→ Python Integration ←→ JDownloader API (localhost:3128)
```

- **Integration Python** (`custom_components/jdownloader/`) : poll l'API locale, expose sensors/services
- **Lovelace Card** (`src/*.ts` → `dist/jdownloader-card.js`) : lit sensors, appelle services `jdownloader.*`
- **NE PAS utiliser MyJDownloader cloud** — connexion directe locale uniquement

## JDownloader API (port 3128)

> [!IMPORTANT] Format des requêtes
> **Tous les POST utilisent un body JSON direct** (`Content-Type: application/json`), pas de form-encoded.
> Les GET n'ont pas de body.
>
> **Réponse typique :** `{"src": "DEVICE", "data": "<JSON ou valeur>", "type": ...}`
> Si `type` est une chaîne (non-numérique) = BAD_PARAMETERS = format erroné (400)

### Endpoints Actifs

| Endpoint | Méthode | Corps JSON | Usage |
|----------|---------|------------|-------|
| `/device/ping` | GET | — | Vérifier connectivité |
| `/toolbar/getStatus` | GET | — | Status global, counts, sizes |
| `/downloadcontroller/getSpeedInBps` | GET | — | Vitesse en bytes/s |
| `/downloadsV2/queryPackages` | POST | `{"params": [{"uuid": true, "name": true, ...}], "revision": -1}` | Paquets downloads |
| `/downloadsV2/queryLinks` | POST | `{"params": [{"uuid": true, "name": true, ...}], "revision": -1}` | Liens individuels |
| `/downloadsV2/cleanup` | POST+GET | `{"packageIds": [long], "action": "DELETE_FINISHED", "mode": "REMOVE_LINKS_ONLY", "selectionType": "ALL"}` | Clean downloads |
| `/linkgrabberv2/addLinks` | POST | `{"links": "URL", "destinationFolder": str, ...}` | Ajouter liens |
| `/linkgrabberv2/queryPackages` | POST | `{"params": [{"uuid": true, "finished": true, ...}], "revision": -1}` | Paquets linkgrabber |
| `/linkgrabberv2/cleanup` | GET | `{"action": "DELETE_FINISHED"/"DELETE_FAILED", "mode": "REMOVE_LINKS_ONLY", "selectionType": "ALL"}` | Clean linkgrabber |
| `/linkgrabberv2/queryLinks` | POST | `{"params": [...], "revision": -1}` | Liens linkgrabber |
| `/linkgrabberv2/moveToDownloadlist` | GET | `linkIds=%5B%5D&packageIds=[uuid,...]` | Déplacer linkgrabber → downloads |
| `/downloadcontroller/start` | POST | — | Démarrer |
| `/downloadcontroller/pause` | GET | `?value=true` / `?value=false` | Pause / reprendre |
| `/downloadcontroller/stop` | POST | — | Arrêter |
| `/downloadcontroller/setDownloadLimit` | POST | `{"limit": bytes}` | Limiter vitesse |
| `/linkcollector/getDownloadFolderHistorySelectionBase` | GET | — | Historique dossiers |

### Cleanup Enums (`CleanupActionOptions`)

| Enum | Valeurs |
|------|---------|
| **Action** | `DELETE_ALL`, `DELETE_DISABLED`, `DELETE_FAILED`, `DELETE_FINISHED`, `DELETE_OFFLINE`, `DELETE_DUPE`, `DELETE_MODE`, `COMPLETE` |
| **Mode** | `REMOVE_LINKS_AND_DELETE_FILES`, `REMOVE_LINKS_ONLY` |
| **SelectionType** | `SELECTED`, `UNSELECTED`, `ALL`, `NONE` |

### AddLinksQuery

```json
{
  "links": "String",               // URLs, séparés par \n
  "destinationFolder": "String",
  "packageName": "String",
  "autostart": true,
  "autoExtract": false,
  "priority": "HIGHEST|HIGHER|HIGH|DEFAULT|LOW|LOWER|LOWEST",
  "comment": "String",
  "downloadPassword": "String",
  "extractPassword": "String"
}
```

## Sensors (entity_ids)

| Entity | Description | Attributs clés |
|--------|-------------|----------------|
| `sensor.jdownloader_status` | État (IDLE/ONLINE/offline) | running, connected, state, folder_history |
| `sensor.jdownloader_download_speed` | Vitesse en B/s | speed_bps, speed_mbps |
| `sensor.jdownloader_packages` | Liste paquets | packages[], total_bytes, loaded_bytes |
| `sensor.jdownloader_downloads` | Liste liens | links[], total_links, active_links |
| `sensor.jdownloader_linkgrabber` | File Linkgrabber | packages[], links[], total_packages, total_links |

## Services (domain: `jdownloader`)

| Service | Endpoint API | Description |
|---------|-------------|-------------|
| `jdownloader.add_link` | `/linkgrabberv2/addLinks` | Ajouter liens |
| `jdownloader.clean_finished` | `/downloadsV2/cleanup` + `/linkgrabberv2/cleanup` | Retirer liens finis/failed (sans supprimer fichiers) |
| `jdownloader.start` | move linkgrabber → downloads + `/downloadcontroller/start` | Déplacer la file Linkgrabber puis démarrer |
| `jdownloader.stop` | `/downloadcontroller/stop` | Arrêter |
| `jdownloader.pause` | `/downloadcontroller/pause?value=true` | Pause |
| `jdownloader.resume` | `/downloadcontroller/pause?value=false` | Reprendre |
| `jdownloader.speed_limit` | `/downloadcontroller/setDownloadLimit` | Limiter vitesse |
| `jdownloader.move_to_download` | `/linkgrabberv2/moveToDownloadlist` | Déplacer paquets Linkgrabber → downloads |

## Stack

- **TypeScript** + **Lit** (LitElement v3) — carte Lovelace
- **Python** — intégration HA
- **Vite** — build card
- API JDownloader dépréciée (port 3128, sans auth, sans HTTPS)

## Directory Structure

```
ha-jdownloader-card/
├── AGENTS.md                          # ← ce fichier
├── custom_components/jdownloader/     # Integration Python
│   ├── manifest.json
│   ├── __init__.py
│   ├── config_flow.py
│   ├── const.py                       # Constantes, endpoints, enums
│   ├── coordinator.py                 # DataUpdateCoordinator (polling)
│   ├── sensor.py                      # 5 sensors
│   ├── services.py                    # 8 services
│   ├── services.yaml                  # Description services HA
│   └── strings.json                   # Traductions config/services
├── src/                               # Carte Lovelace TypeScript
│   ├── jdownloader-card.ts            # Composant principal
│   ├── jdownloader-card-editor.ts     # Éditeur de carte
│   ├── card-config.ts                 # Types de configuration
│   ├── const.ts                       # Constantes card
│   ├── helpers.ts                     # Utilitaires (formatting, folder cache)
│   ├── styles.ts                      # CSS Mushroom-inspired
│   ├── translations.ts                # i18n EN/FR
│   └── types.ts                       # Interfaces (JDPackage, JDLink)
├── dist/jdownloader-card.js           # Built output (gitignored, force-added)
├── hacs.json
├── package.json
└── README.md
```

## Build + Deploy

### Build (WSL — node Linux standalone)

```bash
cd /home/jonthekiller/Projets_Perso/ha-jdownloader-card

# Download Linux node if not present
cd /tmp && curl -fsSL https://nodejs.org/dist/v22.21.0/node-v22.21.0-linux-x64.tar.gz -o node-linux.tar.gz
tar xzf node-linux.tar.gz

# Build using Linux node (≠ Windows node!)
export PATH="/tmp/node-v22.21.0-linux-x64/bin:$PATH"
node --version  # should show v22.x.x
npm run build   # tsc + vite → dist/jdownloader-card.js
```

> [!warning] Ne JAMAIS utiliser `/mnt/c/Program Files/nodejs/node.exe` pour build
> Les bindings natifs (rollup, esbuild) seront compilés pour Windows et échoueront sous WSL/Linux.

### Deploy Card

```bash
cat dist/jdownloader-card.js | ssh hassio@192.168.1.181 "sudo tee /config/www/community/ha-jdownloader-card/jdownloader-card.js > /dev/null"
```

### Deploy Integration (Python)

```bash
for f in custom_components/jdownloader/*.py custom_components/jdownloader/*.yaml custom_components/jdownloader/*.json; do
  cat "$f" | ssh hassio@192.168.1.181 "sudo tee /config/custom_components/jdownloader/$(basename $f) > /dev/null"
done
```

> Redémarrage HA requis après déploiement de l'intégration.

### Register Lovelace Resource

La carte NE FONCTIONNE PAS sans resource enregistrée :
- HA → Settings → Devices & Services → Resources (3 dots menu)
- URL: `/community/ha-jdownloader-card/jdownloader-card.js`
- Type: `Module`

## Remote Git

- **Gitea**: `git@jonthekiller.synology.me:jonthekiller/ha-jdownloader-card.git`
- **SSH config**: `~/.ssh/config` (port 2222, key `id_ed25519`)
- **Branch**: `main`

## Key Files to Read Before Changes

| Fichier | Pourquoi |
|---------|----------|
| `Obsidian: 1-Projects/ha-jdownloader-card/gap-analysis.md` | TODOs, features manquantes |
| `Obsidian: 1-Projects/ha-jdownloader-card/context.md` | Architecture, endpoints |
| `Obsidian: 1-Projects/ha-jdownloader-card/worklog.md` | Historique des sessions, bugs résolus |
| `custom_components/jdownloader/const.py` | Endpoints API, enums, constantes |
| `custom_components/jdownloader/services.py` | Implémentation services |
| `custom_components/jdownloader/coordinator.py` | Polling API, data models |
| `src/jdownloader-card.ts` | Composant principal card |
| `src/helpers.ts` | Utilitaires card (formatBytes, folder cache, etc.) |
| `src/translations.ts` | i18n EN/FR |
