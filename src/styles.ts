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
    --jd-success-color: var(--state-active-color, #4caf50);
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

  .header-title ha-icon {
    color: var(--jd-primary-color);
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
    gap: 12px;
    flex-wrap: wrap;
  }

  .status-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 1em;
    background: var(--secondary-background-color, #eee);
    font-size: 0.85rem;
    font-weight: 500;
  }

  .status-badge.running {
    background: color-mix(in srgb, var(--jd-success-color) 15%, transparent);
    color: var(--jd-success-color);
  }

  .status-badge.paused {
    background: color-mix(in srgb, var(--jd-primary-color) 15%, transparent);
    color: var(--jd-primary-color);
  }

  .status-badge.stopped {
    background: color-mix(in srgb, var(--jd-inactive-color) 15%, transparent);
    color: var(--jd-inactive-color);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    animation: pulse 2s infinite;
  }

  .status-dot.running {
    background: var(--jd-success-color);
  }

  .status-dot.paused {
    background: var(--jd-primary-color);
    animation: none;
  }

  .status-dot.stopped,
  .status-dot.idle {
    background: var(--jd-inactive-color);
    animation: none;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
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

  .stat-item ha-icon {
    width: 16px;
    height: 16px;
  }

  .controls {
    display: flex;
    gap: 4px;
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

  ha-textfield,
  ha-textarea {
    width: 100%;
  }

  ha-combo-box {
    width: 100%;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
  }

  .form-actions mwc-button {
    min-width: 80px;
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
  }

  .chevron.expanded {
    transform: rotate(90deg);
  }

  /* Folder autocomplete popup */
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

  .folder-item.recent {
    color: var(--jd-secondary-text);
    font-size: 0.8rem;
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
    from { transform: translate(-50%, 100%); opacity: 0; }
    to { transform: translate(-50%, 0); opacity: 1; }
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
    gap: 16px;
    padding: 8px 16px;
    font-size: 0.8rem;
    color: var(--jd-secondary-text);
  }

  .summary-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  /* Responsive */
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
