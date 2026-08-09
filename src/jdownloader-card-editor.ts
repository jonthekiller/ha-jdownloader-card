/**
 * JDownloader Card Editor
 *
 * Pure HTMLElement (no Lit) to avoid any Lit/HA binding issues.
 * Uses native DOM events only.
 */
import { CARD_VERSION } from './const';
import { JDownloaderCardConfig } from './card-config';

declare global {
  interface HTMLElementEventMap {
    'config-changed': CustomEvent<{ config: JDownloaderCardConfig }>;
  }
}

@customElement('jdownloader-card-editor')
export class JDownloaderCardEditor extends HTMLElement {
  public hass?: any;
  public lovelace?: any;
  public context?: any;

  private _config: JDownloaderCardConfig = { type: '' };
  private _container: HTMLDivElement | null = null;

  public setConfig(config: JDownloaderCardConfig): void {
    this._config = { ...config };
    this._render();
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = `
      :host { display: block; font-family: var(--paper-font-body_-_font-family, -apple-system, BlinkMacSystemFont, sans-serif); }
      .form { padding: 8px 0; }
      .section { font-size: 0.75rem; font-weight: 600; color: var(--primary-color, #529cf6); text-transform: uppercase; letter-spacing: 0.04em; margin: 16px 0 8px 4px; }
      .field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
      .label { font-size: 0.7rem; color: var(--secondary-text-color, #888); font-weight: 500; text-transform: uppercase; letter-spacing: 0.04em; margin-left: 4px; }
      .input { width: 100%; box-sizing: border-box; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--primary-text-color, #000) 20%, transparent); border-radius: 8px; background: var(--card-background-color, #fff); color: var(--primary-text-color, #000); font-size: 0.9rem; outline: none; transition: border-color 0.2s; }
      .input:focus { border-color: var(--primary-color, #529cf6); box-shadow: 0 0 0 1px var(--primary-color, #529cf6); }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 8px; margin-bottom: 8px; }
      .tog { display: flex; align-items: center; padding: 6px 0; font-size: 0.85rem; }
      .tog-label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
      .checkbox { width: 32px; height: 18px; cursor: pointer; accent-color: var(--primary-color, #529cf6); }
    `;
    this.shadowRoot!.appendChild(style);

    const container = document.createElement('div');
    container.className = 'form';
    this.shadowRoot!.appendChild(container);
    this._container = container;
  }

  private _render(): void {
    if (!this._container) return;
    this._container.innerHTML = '';

    const c = this._config;
    if (!c || Object.keys(c).length === 0) {
      this._container.textContent = 'Loading...';
      return;
    }

    const sections = [
      { title: null, fields: [['title', 'Card Title', 'text', '', false]] },
      {
        title: 'Entities (leave blank for auto-detect)',
        fields: [
          ['entity_status', 'Status', 'text', 'sensor.jdownloader_status', false],
          ['entity_speed', 'Speed', 'text', 'sensor.jdownloader_speed', false],
          ['entity_packages', 'Packages', 'text', 'sensor.jdownloader_packages', false],
          ['entity_downloads', 'Downloads', 'text', 'sensor.jdownloader_downloads', false],
          ['entity_linkgrabber', 'Linkgrabber', 'text', 'sensor.jdownloader_linkgrabber', false],
        ],
      },
      {
        title: null,
        fields: [
          ['default_download_path', 'Default download path', 'text', '/share/downloads', false],
          ['max_folder_suggestions', 'Max folder suggestions', 'number', '15', true],
        ],
      },
      {
        title: 'Options',
        fields: [
          ['autostart', 'Autostart downloads', 'toggle', '0', false],
          ['show_finished', 'Show finished downloads', 'toggle', '1', false],
          ['compact_mode', 'Compact mode', 'toggle', '0', false],
        ],
        isGrid: true,
      },
      {
        title: 'Hide sections',
        fields: [
          ['hide_title', 'Title', 'toggle', '0', false],
          ['hide_controls', 'Controls', 'toggle', '0', false],
          ['hide_add_link', 'Add link', 'toggle', '0', false],
          ['hide_speed', 'Speed', 'toggle', '0', false],
          ['hide_eta', 'ETA', 'toggle', '0', false],
        ],
        isGrid: true,
      },
    ];

    for (const section of sections) {
      if (section.title) {
        const div = document.createElement('div');
        div.className = 'section';
        div.textContent = section.title;
        this._container.appendChild(div);
      }

      const container = document.createElement('div');
      container.className = section.isGrid ? 'grid' : '';

      for (const field of section.fields) {
        const [key, label, type, defaultVal, isInt] = field as [
          string,
          string,
          string,
          string,
          boolean,
        ];

        if (type === 'toggle') {
          const div = document.createElement('div');
          div.className = 'tog';

          const lbl = document.createElement('label');
          lbl.className = 'tog-label';

          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'checkbox';
          cb.checked = !!(c as any)[key];
          cb.addEventListener('change', () => {
            (c as any)[key] = cb.checked || undefined;
            this._fireConfigChanged();
          });

          const span = document.createElement('span');
          span.textContent = label;

          lbl.appendChild(cb);
          lbl.appendChild(span);
          div.appendChild(lbl);
          container.appendChild(div);
        } else {
          const fieldDiv = document.createElement('div');
          fieldDiv.className = 'field';

          const labelEl = document.createElement('label');
          labelEl.className = 'label';
          labelEl.textContent = label;

          const input = document.createElement('input');
          input.className = 'input';
          input.type = type;
          input.placeholder = defaultVal;
          input.value = (c as any)[key] ?? '';
          if (type === 'number') {
            input.min = isInt ? '1' : '0';
            input.max = isInt ? '50' : '';
          }
          input.addEventListener('input', () => {
            const numVal = type === 'number' ? Number(input.value) : 0;
            const strVal = type !== 'number' ? input.value : undefined;
            const finalVal = numVal > 0 ? numVal : strVal || undefined;
            (c as any)[key] = finalVal;
            this._fireConfigChanged();
          });

          fieldDiv.appendChild(labelEl);
          fieldDiv.appendChild(input);
          container.appendChild(fieldDiv);
        }
      }

      this._container.appendChild(container);
    }
  }

  private _fireConfigChanged(): void {
    try {
      this.dispatchEvent(
        new CustomEvent('config-changed', {
          bubbles: true,
          composed: true,
          detail: { config: this._config },
        }),
      );
    } catch {
      // ignore
    }
  }
}

// Register the custom element immediately
if (!customElements.get('jdownloader-card-editor')) {
  customElements.define('jdownloader-card-editor', JDownloaderCardEditor);
}

// Decorator fallback for bundled code
function customElement(name: string) {
  return function (cls: any) {
    if (!customElements.get(name)) {
      customElements.define(name, cls);
    }
    return cls;
  };
}
