/**
 * Mushroom-inspired card styles
 */
import { css } from 'lit';

export const cardStyles = css`
  /* Card layout */
  ha-card {
    padding: 0;
    overflow: hidden;
    --jd-primary-color: var(--primary-color, #529cf6);
    --jd-success-color: var(--success-color, #4caf50);
    --jd-warning-color: var(--accent-color, #ff9800);
    --jd-error-color: var(--error-color, #f44336);
    --jd-inactive-color: var(--state-inactive-color, #9e9e9e);
    --jd-bg-color: var(--card-background-color, var(--background-color, #ffffff));
    --jd-text-color: var(--primary-text-color, #212121);
    --jd-secondary-text: var(--secondary-text-color, #cccccc);
    --jd-bar-radius: 0.5em;
  }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 16px 8px;
    gap: 12px;
  }

  .header-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--su-bearing-font-size-l, 1.25rem);
    font-weight: var(--su-bearing-font-weight-l, 600);
    color: var(--jd-text-color);
  }

  .header-title ha-icon,
  .header-icon {
    color: var(--jd-primary-color);
    font-size: 1.3rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.3rem;
    height: 1.3rem;
  }

  .header-actions {
    display: flex;
    gap: 4px;
  }

  /* Instance selector */
  .instance-selector {
    font-size: 0.85rem;
    color: var(--jd-secondary-text);
  }

  .instance-selector ha-combo-box,
  .instance-selector ha-select {
    width: 100%;
  }

  /* Toolbar (status + speed + controls) */
  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 16px;
    gap: 8px;
    flex-wrap: wrap;
  }

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .status-badge {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 14px;
    border-radius: 1em;
    font-size: 0.85rem;
    font-weight: 600;
    transition: all 0.3s ease;
    text-transform: capitalize;
  }

  /* Default (unknown state) */
  .status-badge {
    background: color-mix(in srgb, var(--jd-inactive-color) 12%, transparent);
    color: var(--jd-inactive-color);
  }

  /* Online / Downloading — vibrant green with glow */
  .status-badge.online {
    background: color-mix(in srgb, var(--jd-success-color) 18%, transparent);
    color: var(--jd-success-color);
    box-shadow: 0 0 8px color-mix(in srgb, var(--jd-success-color) 25%, transparent);
  }

  /* Extraction — purple/amber */
  .status-badge.extraction {
    background: color-mix(in srgb, var(--jd-warning-color) 18%, transparent);
    color: var(--jd-warning-color);
    box-shadow: 0 0 8px color-mix(in srgb, var(--jd-warning-color) 25%, transparent);
  }

  /* Paused — blue */
  .status-badge.paused {
    background: color-mix(in srgb, var(--jd-primary-color) 18%, transparent);
    color: var(--jd-primary-color);
  }

  /* Stopped — dim grey */
  .status-badge.stopped {
    background: color-mix(in srgb, var(--jd-inactive-color) 10%, transparent);
    color: var(--jd-inactive-color);
    opacity: 0.7;
  }

  /* Idle — muted yellow-green */
  .status-badge.idle {
    background: color-mix(in srgb, var(--jd-success-color) 8%, transparent);
    color: var(--jd-secondary-text);
  }

  /* Offline — red glow */
  .status-badge.offline {
    background: color-mix(in srgb, var(--jd-error-color) 15%, transparent);
    color: var(--jd-error-color);
    box-shadow: 0 0 6px color-mix(in srgb, var(--jd-error-color) 20%, transparent);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  /* Default dot */
  .status-dot {
    background: var(--jd-inactive-color);
    animation: none;
  }

  /* Online — pulsing green dot */
  .status-dot.online {
    background: var(--jd-success-color);
    box-shadow: 0 0 6px var(--jd-success-color);
    animation: pulse-glow 1.5s ease-in-out infinite;
  }

  /* Extraction — pulsing amber */
  .status-dot.extraction {
    background: var(--jd-warning-color);
    box-shadow: 0 0 6px var(--jd-warning-color);
    animation: pulse-glow 1.5s ease-in-out infinite;
  }

  /* Paused — static blue */
  .status-dot.paused {
    background: var(--jd-primary-color);
    animation: none;
  }

  /* Stopped/Idle — dim */
  .status-dot.stopped,
  .status-dot.idle {
    background: var(--jd-inactive-color);
    animation: none;
  }

  /* Offline — pulsing red */
  .status-dot.offline {
    background: var(--jd-error-color);
    animation: pulse-glow 2s ease-in-out infinite;
  }

  @keyframes pulse-glow {
    0%,
    100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.5;
      transform: scale(0.75);
    }
  }

  .stats {
    display: flex;
    gap: 16px;
    font-size: 0.85rem;
    color: var(--jd-secondary-text);
    align-items: center;
  }

  .stat-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .stat-icon {
    font-size: 0.85rem;
    line-height: 1;
  }

  .controls {
    display: flex;
    gap: 4px;
    align-items: center;
  }

  .control-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: none;
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
    transition:
      background 0.2s,
      opacity 0.2s;
    color: inherit;
    outline: none;
    font-size: 16px;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
    line-height: 1;
  }

  .control-btn:disabled {
    opacity: 0.3;
    cursor: default;
  }

  .control-btn:not(:disabled):hover {
    background: color-mix(in srgb, var(--jd-text-color) 8%, transparent);
  }

  /* Action flash — immediate visual feedback on button click */
  .control-btn.action-flash {
    animation: btn-flash 0.5s ease-out;
  }

  .control-btn--success.action-flash {
    animation: btn-flash-green 0.5s ease-out;
  }

  .control-btn--primary.action-flash {
    animation: btn-flash-blue 0.5s ease-out;
  }

  .control-btn--error.action-flash {
    animation: btn-flash-red 0.5s ease-out;
  }

  @keyframes btn-flash {
    0% {
      transform: scale(1);
    }
    25% {
      transform: scale(1.3);
    }
    100% {
      transform: scale(1);
    }
  }

  @keyframes btn-flash-green {
    0% {
      transform: scale(1);
      background: transparent;
    }
    25% {
      transform: scale(1.3);
      background: color-mix(in srgb, var(--jd-success-color) 40%, transparent);
    }
    100% {
      transform: scale(1);
      background: transparent;
    }
  }

  @keyframes btn-flash-blue {
    0% {
      transform: scale(1);
      background: transparent;
    }
    25% {
      transform: scale(1.3);
      background: color-mix(in srgb, var(--jd-primary-color) 40%, transparent);
    }
    100% {
      transform: scale(1);
      background: transparent;
    }
  }

  @keyframes btn-flash-red {
    0% {
      transform: scale(1);
      background: transparent;
    }
    25% {
      transform: scale(1.3);
      background: color-mix(in srgb, var(--jd-error-color) 40%, transparent);
    }
    100% {
      transform: scale(1);
      background: transparent;
    }
  }

  .control-btn--success {
    color: var(--jd-success-color);
  }

  .control-btn--primary {
    color: var(--jd-primary-color);
  }

  .control-btn--error {
    color: var(--jd-error-color);
  }

  .control-btn--warning {
    color: var(--jd-warning-color);
  }

  /* Action button (header refresh) */
  .action-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: none;
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
    color: var(--jd-text-color);
    transition: background 0.2s;
    outline: none;
    font-size: 22px;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
    line-height: 1;
  }

  .action-btn:hover {
    background: color-mix(in srgb, var(--jd-text-color) 8%, transparent);
  }

  /* Add link section */
  .add-link-section {
    padding: 0 16px 8px;
  }

  .add-link-toggle {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
    border: 1px dashed var(--jd-secondary-text);
    border-radius: var(--mdc-shape-small, 8px);
    background: transparent;
    color: var(--jd-secondary-text);
    cursor: pointer;
    font-size: 0.85rem;
    gap: 6px;
    transition: all 0.2s;
  }

  .add-link-toggle:hover {
    border-color: var(--jd-primary-color);
    color: var(--jd-primary-color);
    background: color-mix(in srgb, var(--jd-primary-color) 5%, transparent);
  }

  .add-link-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    background: var(--secondary-background-color, #f5f5f5);
    border-radius: var(--mdc-shape-small, 8px);
  }

  .form-row {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .form-row .flex-grow {
    flex: 1;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
  }

  .form-group label {
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    font-weight: 500;
  }

  /* Form labels */
  .form-label {
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  /* Native form inputs — HA 2026.7 replaced MWC with Web Awesome:
   * ha-textfield → ha-input, ha-combo-box → ha-select.
   * Web Awesome components are not registered in Lovelace card context,
   * so we use native elements styled with HA theme vars.
   */
  .form-input,
  .form-textarea,
  .form-select {
    width: 100%;
    box-sizing: border-box;
    padding: 8px 12px;
    border: 1px solid color-mix(in srgb, var(--jd-text-color) 20%, transparent);
    border-radius: var(--mdc-shape-small, 8px);
    background: var(--jd-bg-color);
    color: var(--jd-text-color);
    font-size: 0.9rem;
    font-family: var(
      --paper-font-body_-_font-family,
      var(--paper-font-common_-_body_-_font-family, inherit)
    );
    line-height: 1.4;
    outline: none;
    transition: border-color 0.2s;
    -webkit-appearance: none;
    appearance: none;
  }

  .form-input:focus,
  .form-textarea:focus,
  .form-select:focus {
    border-color: var(--jd-primary-color);
    box-shadow: 0 0 0 1px var(--jd-primary-color);
  }

  .form-textarea {
    resize: vertical;
    min-height: 40px;
  }

  .form-select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23888' stroke-width='1.5' fill='none'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 32px;
  }

  /* Form buttons */
  .form-btn {
    min-width: 80px;
    padding: 8px 20px;
    border: none;
    border-radius: var(--mdc-shape-small, 8px);
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
    transition:
      background 0.2s,
      opacity 0.2s;
  }

  .form-btn--plain {
    background: transparent;
    color: var(--jd-primary-color);
  }

  .form-btn--plain:hover {
    background: color-mix(in srgb, var(--jd-primary-color) 8%, transparent);
  }

  .form-btn--raised {
    background: var(--jd-primary-color);
    color: white;
  }

  .form-btn--raised:hover {
    opacity: 0.85;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
  }

  /* Toggle (ha-checkbox style) */
  .toggle-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
  }

  /* Downloads list */
  .downloads {
    padding: 8px 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .no-downloads {
    text-align: center;
    padding: 24px 16px;
    color: var(--jd-secondary-text);
    font-size: 0.9rem;
  }

  .no-downloads-detail {
    font-size: 0.8rem;
    margin-top: 4px;
  }

  /* Package item */
  .package-item {
    background: var(--secondary-background-color, #f5f5f5);
    border-radius: var(--mdc-shape-small, 8px);
    overflow: hidden;
    transition: all 0.2s;
  }
  /* Queue item (Linkgrabber packages) */
  .queue-item {
    background: var(--secondary-background-color, #f5f5f5);
    border-left: 3px solid var(--jd-inactive-color);
    opacity: 0.8;
  }

  .queue-item .package-header:hover {
    background: color-mix(in srgb, var(--jd-inactive-color) 5%, transparent);
  }

  .queue-item .package-name {
    color: var(--jd-secondary-text);
  }

  .queue-badge {
    display: inline-flex;
    align-items: center;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: white;
    background: var(--jd-warning-color, #ff9800);
    border-radius: 1em;
    padding: 2px 8px;
    flex-shrink: 0;
  }

  .queue-download-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 50%;
    background: var(--jd-primary-color);
    color: white;
    cursor: pointer;
    flex-shrink: 0;
    font-size: 14px;
    transition:
      background 0.2s,
      transform 0.15s;
    line-height: 1;
  }

  .queue-download-btn:hover {
    background: color-mix(in srgb, var(--jd-primary-color) 80%, black);
    transform: scale(1.1);
  }

  .queue-download-btn:active {
    transform: scale(0.95);
  }

  .queue-delete-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--jd-error-color, #f44336);
    cursor: pointer;
    flex-shrink: 0;
    font-size: 12px;
    transition:
      background 0.2s,
      transform 0.15s;
    line-height: 1;
    opacity: 0.6;
  }

  .queue-delete-btn:hover {
    background: color-mix(in srgb, var(--jd-error-color) 20%, transparent);
    opacity: 1;
    transform: scale(1.1);
  }

  .queue-delete-btn:active {
    transform: scale(0.95);
  }

  .progress-fill.queue {
    background: var(--jd-inactive-color);
  }

  .package-header {
    display: flex;
    align-items: center;
    padding: 10px 12px;
    gap: 10px;
    cursor: pointer;
    user-select: none;
  }

  .package-header:hover {
    background: color-mix(in srgb, var(--jd-primary-color) 5%, transparent);
  }

  .package-info {
    flex: 1;
    min-width: 0;
  }

  .package-name {
    font-size: 0.9rem;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .package-meta {
    display: flex;
    gap: 12px;
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    margin-top: 2px;
  }

  .package-meta span {
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .package-meta ha-icon {
    width: 12px !important;
    height: 12px !important;
    flex-shrink: 0;
  }

  .package-status-icon {
    flex-shrink: 0;
  }

  .package-percent {
    font-size: 0.85rem;
    font-weight: 600;
    flex-shrink: 0;
    min-width: 48px;
    text-align: right;
  }

  /* Progress bar */
  .progress-bar {
    height: 3px;
    background: color-mix(in srgb, var(--jd-text-color) 10%, transparent);
    border-radius: var(--jd-bar-radius);
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    border-radius: var(--jd-bar-radius);
    transition: width 0.5s ease;
    background: var(--jd-primary-color);
  }

  .progress-fill.finished {
    background: var(--jd-success-color);
  }

  .progress-fill.stopped {
    background: var(--jd-inactive-color);
  }

  /* Links inside package */
  .package-links {
    padding: 0 12px 8px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .link-item {
    display: flex;
    align-items: center;
    padding: 6px 8px;
    gap: 8px;
    border-radius: 6px;
    font-size: 0.8rem;
  }

  .link-item:hover {
    background: color-mix(in srgb, var(--jd-text-color) 5%, transparent);
  }

  .link-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  .link-status {
    font-size: 0.7rem;
    color: var(--jd-secondary-text);
    flex-shrink: 0;
  }

  .link-percent {
    font-size: 0.75rem;
    font-weight: 600;
    flex-shrink: 0;
    min-width: 40px;
    text-align: right;
  }

  .link-host {
    font-size: 0.7rem;
    color: var(--jd-secondary-text);
    flex-shrink: 0;
    min-width: 70px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .link-size {
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    flex-shrink: 0;
    min-width: 50px;
    text-align: right;
  }

  .link-progress {
    flex: 0 0 60px;
    height: 2px;
    background: color-mix(in srgb, var(--jd-text-color) 8%, transparent);
    border-radius: 1px;
    overflow: hidden;
  }

  .link-progress-fill {
    height: 100%;
    background: var(--jd-primary-color);
    transition: width 0.5s ease;
  }

  /* Expand/collapse chevron */
  .chevron {
    flex-shrink: 0;
    transition: transform 0.2s;
    color: var(--jd-secondary-text);
    font-size: 1rem;
    font-weight: bold;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.2rem;
  }

  .chevron.expanded {
    transform: rotate(90deg);
  }

  /* Meta icons (folder, speedometer in package meta) */
  .meta-icon {
    font-size: 0.85rem;
    line-height: 1;
    display: inline-flex;
    align-items: center;
  }

  /* Link status icon */
  .link-status-icon {
    font-size: 0.8rem;
    font-weight: bold;
    flex-shrink: 0;
    width: 1rem;
    text-align: center;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  /* Folder autocomplete popup — preserves JD folder order (not alpha-sorted) */
  .folder-list {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-height: 200px;
    overflow-y: auto;
    background: var(--mdc-theme-surface, #fff);
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    z-index: 100;
    margin-top: 4px;
  }

  .folder-item {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .folder-item:hover {
    background: color-mix(in srgb, var(--jd-primary-color) 10%, transparent);
  }

  .folder-input-wrapper {
    position: relative;
  }

  /* Error state */
  .error-state {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 24px;
    color: var(--jd-error-color);
    font-size: 0.9rem;
  }

  /* Toast notification */
  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    padding: 12px 24px;
    background: var(--mdc-theme-surface, #333);
    color: var(--on-primary-text-color, #fff);
    border-radius: 8px;
    font-size: 0.9rem;
    z-index: 9999;
    animation: slide-up 0.3s ease;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }

  .toast.success {
    background: var(--jd-success-color);
    color: white;
  }

  .toast.error {
    background: var(--jd-error-color);
    color: white;
  }

  @keyframes slide-up {
    from {
      transform: translate(-50%, 100%);
      opacity: 0;
    }
    to {
      transform: translate(-50%, 0);
      opacity: 1;
    }
  }

  /* Section divider */
  .section-divider {
    height: 1px;
    background: color-mix(in srgb, var(--jd-text-color) 8%, transparent);
    margin: 4px 16px;
  }

  /* Summary bar */
  .summary-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 16px;
    font-size: 0.8rem;
    color: var(--jd-secondary-text);
  }

  .summary-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .summary-icon {
    font-size: 0.9rem;
    line-height: 1;
    display: inline-flex;
    align-items: center;
  }

  .summary-progress {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .summary-percent {
    font-weight: 600;
    color: var(--jd-text-color);
  }

  .summary-toggle {
    display: flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    transition: color 0.2s;
  }

  .summary-toggle:hover {
    color: var(--jd-primary-color);
  }
  @media (max-width: 400px) {
    .toolbar {
      flex-direction: column;
      align-items: flex-start;
    }

    .stats {
      width: 100%;
      justify-content: space-between;
    }

    .controls {
      margin-left: auto;
    }

    .form-row {
      flex-direction: column;
    }
  }
`;
