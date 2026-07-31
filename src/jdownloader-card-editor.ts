/**
 * JDownloader Card Editor
 */
import { LitElement, html, css, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { EDITOR_NAME } from './const';
import { JDownloaderCardConfig } from './card-config';
import { localize } from './translations';

declare global {
  interface HTMLElementEventMap {
    'config-changed': CustomEvent<{ config: JDownloaderCardConfig }>;
  }
}

interface HomeAssistant {
  language: string;
  localize: (key: string) => string;
  resources: Record<string, string>;
}

/**
 * Fire a config-changed event
 */
function fireEvent(
  elem: HTMLElement,
  event: string,
  detail?: Record<string, unknown>,
): void {
  const e = new CustomEvent(event, {
    bubbles: true,
    composed: true,
    detail,
  });
  elem.dispatchEvent(e);
}

@customElement(EDITOR_NAME)
export class JDownloaderCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @property({ type: Object }) private _config?: JDownloaderCardConfig;

  public setConfig(config: JDownloaderCardConfig): void {
    this._config = config;
  }

  protected render(): TemplateResult {
    if (!this.hass || !this._config) {
      return html``;
    }

    const lang = this.hass.language;

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${this._getSchema()}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
      ${this._renderHelp(lang)}
    `;
  }

  private _getSchema() {
    return [
      {
        name: 'title',
        selector: { text: {} },
      },
      {
        name: '',
        type: 'grid',
        schema: [
          { name: 'entity_status', selector: { entity: { filter: [{ domain: 'sensor' }] } } },
          { name: 'entity_speed', selector: { entity: { filter: [{ domain: 'sensor' }] } } },
          { name: 'entity_packages', selector: { entity: { filter: [{ domain: 'sensor' }] } } },
          { name: 'entity_downloads', selector: { entity: { filter: [{ domain: 'sensor' }] } } },
        ],
      },
      {
        name: 'default_download_path',
        selector: { text: {} },
      },
      {
        name: '',
        type: 'grid',
        schema: [
          { name: 'autostart', selector: { boolean: {} } },
          { name: 'show_finished', selector: { boolean: {} } },
          { name: 'compact_mode', selector: { boolean: {} } },
        ],
      },
      {
        name: '',
        type: 'grid',
        schema: [
          { name: 'hide_title', selector: { boolean: {} } },
          { name: 'hide_controls', selector: { boolean: {} } },
          { name: 'hide_add_link', selector: { boolean: {} } },
          { name: 'hide_speed', selector: { boolean: {} } },
          { name: 'hide_eta', selector: { boolean: {} } },
        ],
      },
    ] as const;
  }

  private _computeLabel(schema: { name: string }): string {
    if (!this.hass) return schema.name;
    return localize(this.hass.language, 'config', schema.name);
  }

  private _valueChanged(ev: CustomEvent): void {
    if (!this._config) return;
    this._config = ev.detail.value;
    fireEvent(this, 'config-changed', { config: this._config });
  }

  private _renderHelp(lang: string): TemplateResult {
    return html`
      <div class="help-section">
        <div class="help-title">
          <ha-icon icon="mdi:information"></ha-icon>
          Configuration
        </div>
        <p><strong>Entities:</strong> Link to your JDownloader sensors (auto-detected if left empty).</p>
        <p><strong>Default Download Path:</strong> Pre-fill the destination folder when adding links.</p>
        <p><strong>Autostart:</strong> Automatically start downloading after adding links.</p>
        <p><strong>Compact Mode:</strong> Reduce card height for dashboards with many cards.</p>
      </div>
    `;
  }

  static readonly styles = css`
    .help-section {
      margin-top: 16px;
      padding: 12px;
      background: var(--secondary-background-color, #f5f5f5);
      border-radius: 8px;
      font-size: 0.85rem;
    }

    .help-title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .help-title ha-icon {
      width: 18px;
      height: 18px;
      color: var(--primary-color, #529cf6);
    }

    p {
      margin: 4px 0;
      color: var(--secondary-text-color, #666);
    }

    code {
      background: var(--primary-background-color, #eee);
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 0.8rem;
    }
  `;
}
