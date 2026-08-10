/**
 * Card constants
 */
export const CARD_NAME = 'jdownloader-card';
export const EDITOR_NAME = 'jdownloader-card-editor';
export const CARD_VERSION = __BUILD_VERSION__;
declare const __BUILD_VERSION__: string;

/** Domain of the new integration */
export const INTEGRATION_DOMAIN = 'jdownloader';

/** Default entity names (auto-detected if not specified) */
export const DEFAULT_ENTITY_PREFIX = 'sensor.jdownloader';

/** Default refresh interval in seconds */
export const DEFAULT_REFRESH_INTERVAL = 5;

/** Status colors matching HA theme vars */
export const STATUS_COLORS = {
  running: 'var(--state-active-color, #4caf50)',
  stopped: 'var(--state-inactive-color, #9e9e9e)',
  paused: 'var(--label-badge-blue, #2196f3)',
  idle: 'var(--state-inactive-color, #9e9e9e)',
  offline: 'var(--error-color, #f44336)',
} as const;

/** Status icons */
export const STATUS_ICONS = {
  running: 'mdi:download',
  stopped: 'mdi:pause',
  paused: 'mdi:pause-circle',
  idle: 'mdi:check-circle',
  offline: 'mdi:alert-circle',
} as const;

/** Priority options for add_link service */
export const PRIORITY_OPTIONS: { value: string; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'high', label: 'High' },
  { value: 'higher', label: 'Higher' },
  { value: 'highest', label: 'Highest' },
  { value: 'low', label: 'Low' },
  { value: 'lower', label: 'Lower' },
  { value: 'lowest', label: 'Lowest' },
];

/** Max number of recent folders to keep */
export const MAX_RECENT_FOLDERS = 10;

/** localStorage key for recent folders */
export const RECENT_FOLDERS_KEY = 'jd-card-recent-folders';
