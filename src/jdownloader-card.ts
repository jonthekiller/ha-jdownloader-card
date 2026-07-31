/**
 * JDownloader Card - Main component
 * A Lovelace custom card for managing JDownloader instances in Home Assistant.
 * Works with the jdownloader Local API integration (custom_components/jdownloader).
 */
import { css, html, LitElement, PropertyValues, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { CARD_NAME, CARD_VERSION, DEFAULT_ENTITY_PREFIX, DEFAULT_REFRESH_INTERVAL, INTEGRATION_DOMAIN, PRIORITY_OPTIONS, STATUS_ICONS } from './const';
import { cardStyles } from './styles';
import { JDownloaderCardConfig } from './card-config';
import { JDPackage, Priority } from './types';
import { formatBytes, formatEta, formatPercent, formatSpeed, getDownloadStatus, getRecentFolders, saveRecentFolder } from './helpers';
import { localize, translations, getLocale } from './translations';

// ─── HA Types (inline to avoid external deps) ──────────────────────────────

interface StateObj {
  state: string;
  attributes: Record<string, unknown>;
}

export interface HomeAssistant {
  states: Record<string, StateObj>;
  languages: Record<string, string>;
  language: string;
  callService(domain: string, service: string, data: Record<string, unknown>, target?: Record<string, unknown>): Promise<void>;
}

declare global {
  interface HTMLElementTagNameMap {
    'jdownloader-card-editor': LovelaceCardEditor;
  }
  interface Window {
    customCards: unknown[];
  }
}

interface LovelaceCardEditor {
  setConfig(config: JDownloaderCardConfig): void;
}

// ─── Register Card ──────────────────────────────────────────────────────────

console.info(
  `%c  ${CARD_NAME}  \n%c  v${CARD_VERSION}`,
  'color: orange; font-weight: bold; background: black',
  'color: white; font-weight: bold; background: dimgray',
);

window.customCards = window.customCards || [];
window.customCards.push({
  type: CARD_NAME,
  name: 'JDownloader Card',
  preview: true,
  description: 'Manage JDownloader downloads from Home Assistant',
});

// ─── Card Component ─────────────────────────────────────────────────────────

@customElement(CARD_NAME)
export class JDownloaderCard extends LitElement {
  public static getConfigElement(): LovelaceCardEditor {
    const editor = document.createElement('jdownloader-card-editor');
    return editor;
  }

  public static getStubConfig(): Record<string, unknown> {
    return { title: 'JDownloader' };
  }

  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private config!: JDownloaderCardConfig;

  @state() private showAddLinkForm = false;

  @state() private showFinished = true;

  @state() private expandedPackages: Set<number> = new Set();

  @state() private folderSuggestions: string[] = [];

  @state() private showToast = false;

  @state() private toastMessage = '';

  @state() private toastType: 'success' | 'error' = 'success';

  private _refreshIntervalId?: number;

  // ─── Add link form state ───────────────────────────────────────────────

  private _linkInput = '';
  private _destinationFolder = '';
  private _packageName = '';
  private _autostart = true;
  private _priority: Priority = 'default';
  private _autoExtract = false;
  private _showFolderList = false;

  // ─── Lifecycle ──────────────────────────────────────────────────────────

  connectedCallback(): void {
    super.connectedCallback();
    const interval = (this.config.refresh_interval ?? DEFAULT_REFRESH_INTERVAL) * 1000;
    if (interval > 0) {
      this._refreshIntervalId = window.setInterval(() => {
        this.requestUpdate();
      }, interval);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._refreshIntervalId) {
      clearInterval(this._refreshIntervalId);
    }
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this.config) return false;
    if (changedProps.size === 0) return true;
    if (changedProps.has('hass')) return true;
    return true;
  }

  public setConfig(config: JDownloaderCardConfig): void {
    if (!config) throw new Error('Invalid configuration');

    this.config = {
      title: 'JDownloader',
      hide_title: false,
      hide_controls: false,
      hide_add_link: false,
      hide_progress: false,
      hide_speed: false,
      hide_eta: false,
      show_finished: true,
      default_download_path: undefined,
      autostart: true,
      compact_mode: false,
      ...config,
    };

    this._autostart = this.config.autostart ?? true;
    this._destinationFolder = this.config.default_download_path ?? '';
    this.showFinished = this.config.show_finished ?? true;
  }

  public getCardSize(): number {
    return 3;
  }

  public getLayoutOptions() {
    return {
      grid_rows: 5,
      grid_min_rows: 3,
      grid_columns: 4,
      grid_min_columns: 2,
    };
  }

  // ─── Entity ID Helpers ──────────────────────────────────────────────────

  /**
   * Auto-detect entity by scanning HA states for sensors with the right attributes.
   * Falls back to ENTITY_PREFIX_<key> if entity_<key> is not configures.
   */
  private _resolveEntity(key: string): string {
    if (this.config[`entity_${key}` as keyof JDownloaderCardConfig] as string) {
      return this.config[`entity_${key}` as keyof JDownloaderCardConfig] as string;
    }
    return `${DEFAULT_ENTITY_PREFIX}_${key}`;
  }

  private _getState(id: string): StateObj | undefined {
    return this.hass?.states[id];
  }

  // ─── Data Access (new integration) ──────────────────────────────────────

  private _getStatusEntity(): StateObj | undefined {
    return this._getState(this._resolveEntity('status'));
  }

  private _getSpeedEntity(): StateObj | undefined {
    return this._getState(this._resolveEntity('speed'));
  }

  private _getPackagesEntity(): StateObj | undefined {
    return this._getState(this._resolveEntity('packages'));
  }

  private _getDownloadsEntity(): StateObj | undefined {
    return this._getState(this._resolveEntity('downloads'));
  }

  private _getStatus(): string {
    const state = this._getStatusEntity();
    if (!state) return 'offline';
    const attrs = state.attributes;
    if (!attrs.connected) return 'offline';
    return (attrs.state as string) ?? 'IDLE';
  }

  private _isConnected(): boolean {
    const state = this._getStatusEntity();
    if (!state) return false;
    return !!state.attributes.connected;
  }

  private _getSpeed(): number {
    const state = this._getSpeedEntity();
    if (!state) return 0;
    const val = parseFloat(state.state);
    return isNaN(val) ? 0 : val;
  }

  private _getPackages(): JDPackage[] {
    const state = this._getPackagesEntity();
    if (!state) return [];
    return (state.attributes.packages as JDPackage[]) || [];
  }

  private _getLinks() {
    const state = this._getDownloadsEntity();
    if (!state) return [];
    return (state.attributes.links as any[]) || [];
  }

  private _getFolders(): string[] {
    const recent = getRecentFolders();
    const packages = this._getPackages();
    const folderPaths = [...new Set(packages.map((p) => p.saveTo).filter((p) => p))];
    return [...new Set([...recent, ...folderPaths])];
  }

  private _getTotalStats() {
    const packages = this._getPackages();
    let totalBytes = 0;
    let loadedBytes = 0;
    let activeCount = 0;
    let finishedCount = 0;
    let totalCount = 0;

    for (const pkg of packages) {
      totalBytes += pkg.bytesTotal || 0;
      loadedBytes += pkg.bytesLoaded || 0;
      totalCount += pkg.childCount || 1;
      if (pkg.finished) finishedCount++;
      if (pkg.enabled && !pkg.finished) activeCount++;
    }

    const percent = totalBytes > 0 ? (loadedBytes / totalBytes) * 100 : 0;

    return { totalBytes, loadedBytes, percent, activeCount, finishedCount, totalCount };
  }

  // ─── Actions (new integration services) ────────────────────────────────

  private async _togglePlay(): Promise<void> {
    await this._callService(INTEGRATION_DOMAIN, 'start', {});
  }

  private async _togglePause(): Promise<void> {
    await this._callService(INTEGRATION_DOMAIN, 'pause', {});
  }

  private async _toggleStop(): Promise<void> {
    await this._callService(INTEGRATION_DOMAIN, 'stop', {});
  }

  private async _callService(domain: string, service: string, data: Record<string, unknown>): Promise<void> {
    try {
      await this.hass?.callService(domain, service, data);
    } catch (err) {
      this._showToastMessage(localize(this.hass!.language, 'add_link', 'error_failed'), 'error');
    }
  }

  private async _addLinks(): Promise<void> {
    const links = this._linkInput
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (links.length === 0) {
      this._showToastMessage(localize(this.hass!.language, 'add_link', 'error_empty'), 'error');
      return;
    }

    const serviceData: Record<string, unknown> = {
      links,
      autostart: this._autostart,
      priority: this._priority,
    };

    if (this._destinationFolder.trim()) {
      serviceData.destination_folder = this._destinationFolder.trim();
      saveRecentFolder(this._destinationFolder.trim());
    }

    if (this._packageName.trim()) {
      serviceData.package_name = this._packageName.trim();
    }

    try {
      await this.hass?.callService(INTEGRATION_DOMAIN, 'add_link', serviceData);
      this._linkInput = '';
      this._packageName = '';
      this.showAddLinkForm = false;
      this._showToastMessage(localize(this.hass!.language, 'add_link', 'success'), 'success');
    } catch {
      this._showToastMessage(localize(this.hass!.language, 'add_link', 'error_failed'), 'error');
    }
  }

  private _showToastMessage(message: string, type: 'success' | 'error'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  // ─── Folder Suggestions ─────────────────────────────────────────────────

  private _onFolderFocus(): void {
    this.folderSuggestions = this._getFolders();
    this._showFolderList = this.folderSuggestions.length > 0;
  }

  private _onFolderBlur(): void {
    setTimeout(() => {
      this._showFolderList = false;
    }, 200);
  }

  private _onFolderInput(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value;
    this._destinationFolder = value;
    if (value.length === 0) {
      this._onFolderFocus();
    } else {
      const all = this._getFolders();
      this.folderSuggestions = all.filter((p) => p.toLowerCase().includes(value.toLowerCase()));
      this._showFolderList = this.folderSuggestions.length > 0 && value.length > 0;
    }
  }

  private _selectFolder(folder: string): void {
    this._destinationFolder = folder;
    this._showFolderList = false;
  }

  // ─── Expand/Collapse Package ────────────────────────────────────────────

  private _togglePackage(uuid: number): void {
    const expanded = new Set(this.expandedPackages);
    if (expanded.has(uuid)) {
      expanded.delete(uuid);
    } else {
      expanded.add(uuid);
    }
    this.expandedPackages = expanded;
  }

  // ─── Render ─────────────────────────────────────────────────────────────

  protected render(): TemplateResult {
    if (!this.config || !this.hass) {
      return html``;
    }

    const lang = this.hass.language;
    const status = this._getStatus();
    const connected = this._isConnected();

    return html`
      <ha-card>
        ${!this.config.hide_title ? this._renderHeader(lang) : ''}

        ${connected ? html`
          ${this._renderToolbar(lang, status)}
          ${!this.config.hide_add_link ? this._renderAddLinkSection(lang) : ''}
          ${this._renderSummaryBar(lang)}
          ${this._renderDownloads(lang)}
        ` : html`
          <div class="error-state">
            <ha-icon icon="mdi:alert-circle"></ha-icon>
            <span>${localize(lang, 'card', 'error_offline')}</span>
          </div>
        `}

        ${this.showToast ? this._renderToast() : ''}
      </ha-card>
    `;
  }

  // ─── Sub-renderers ──────────────────────────────────────────────────────

  private _renderHeader(lang: string): TemplateResult {
    return html`
      <div class="header">
        <div class="header-title">
          <ha-icon icon="mdi:download-box"></ha-icon>
          <span>${this.config.title || localize(lang, 'card', 'title')}</span>
        </div>
        <div class="header-actions">
          <ha-icon-button
            icon="mdi:refresh"
            @click=${() => this.requestUpdate()}
            title="${localize(lang, 'action', 'refresh')}"
          ></ha-icon-button>
        </div>
      </div>
    `;
  }

  private _renderToolbar(lang: string, status: string): TemplateResult {
    const speed = this._getSpeed();
    const stats = this._getTotalStats();
    const isIdle = status === 'IDLE' || status === 'offline';

    return html`
      <div class="toolbar">
        <div class="status-badge ${isIdle ? 'idle' : status}">
          <span class="status-dot ${isIdle ? 'idle' : status}"></span>
          <span>${localize(lang, 'status', isIdle ? 'idle' : status.toLowerCase())}</span>
        </div>

        ${!this.config.hide_speed && stats.totalBytes > 0 && speed > 0 ? html`
          <div class="stats">
            <div class="stat-item" title="${localize(lang, 'card', 'speed')}">
              <ha-icon icon="mdi:speedometer"></ha-icon>
              <span>${formatSpeed(speed)}</span>
            </div>
            ${!this.config.hide_eta ? html`
              <div class="stat-item" title="${localize(lang, 'card', 'eta')}">
                <ha-icon icon="mdi:clock-outline"></ha-icon>
                <span>
                  ${stats.percent < 100 && speed > 0
                    ? formatEta(Math.round((stats.totalBytes - stats.loadedBytes) / speed))
                    : '—'}
                </span>
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${!this.config.hide_controls ? this._renderControls(lang, status) : ''}
      </div>
    `;
  }

  private _renderControls(lang: string, status: string): TemplateResult {
    const isRunning = status === 'ONLINE' || status === 'running';
    const isIdle = status === 'IDLE' || status === 'offline' || status === 'idle';

    return html`
      <div class="controls">
        <ha-icon-button
          icon="${STATUS_ICONS.running}"
          @click=${this._togglePlay}
          title="${localize(lang, 'action', 'play')}"
          ?disabled=${isRunning}
          style=${isRunning ? 'opacity: 0.4;' : 'color: var(--jd-success-color);'}
        ></ha-icon-button>
        <ha-icon-button
          icon="${STATUS_ICONS.paused}"
          @click=${this._togglePause}
          title="${localize(lang, 'action', 'pause')}"
          ?disabled=${!isRunning}
          style=${isRunning ? 'color: var(--jd-primary-color);' : 'opacity: 0.4;'}
        ></ha-icon-button>
        <ha-icon-button
          icon="${STATUS_ICONS.stopped}"
          @click=${this._toggleStop}
          title="${localize(lang, 'action', 'stop')}"
          ?disabled=${isIdle}
          style=${!isIdle ? 'color: var(--jd-error-color);' : 'opacity: 0.4;'}
        ></ha-icon-button>
      </div>
    `;
  }

  private _renderAddLinkSection(lang: string): TemplateResult {
    if (!this.showAddLinkForm) {
      return html`
        <div class="add-link-section">
          <button class="add-link-toggle" @click=${() => { this.showAddLinkForm = true; this._onFolderFocus(); }}>
            <ha-icon icon="mdi:link-plus" style="width:16px;height:16px;"></ha-icon>
            ${localize(lang, 'action', 'add_link')}
          </button>
        </div>
      `;
    }

    return html`
      <div class="add-link-section">
        <div class="add-link-form">
          <!-- Links textarea -->
          <div class="form-group">
            <label>${localize(lang, 'add_link', 'links_label')}</label>
            <ha-textarea
              rows="2"
              .value="${this._linkInput}"
              placeholder="${localize(lang, 'add_link', 'links_placeholder')}"
              @input=${(ev: Event) => { this._linkInput = (ev.target as HTMLTextAreaElement).value; }}
            ></ha-textarea>
          </div>

          <!-- Destination folder with autocomplete -->
          <div class="form-group folder-input-wrapper">
            <label>${localize(lang, 'add_link', 'folder_label')}</label>
            <ha-textfield
              .value="${this._destinationFolder}"
              placeholder="${localize(lang, 'add_link', 'folder_placeholder')}"
              @input=${this._onFolderInput}
              @focus=${this._onFolderFocus}
              @blur=${this._onFolderBlur}
            ></ha-textfield>
            ${this._showFolderList && this.folderSuggestions.length > 0 ? html`
              <div class="folder-list">
                ${this.folderSuggestions.map((folder) => html`
                  <div class="folder-item" @click=${() => this._selectFolder(folder)}>
                    ${folder}
                  </div>
                `)}
              </div>
            ` : ''}
          </div>

          <!-- Package name + priority -->
          <div class="form-row">
            <div class="form-group">
              <label>${localize(lang, 'add_link', 'package_label')}</label>
              <ha-textfield
                .value="${this._packageName}"
                placeholder="${localize(lang, 'add_link', 'package_placeholder')}"
                @input=${(ev: Event) => { this._packageName = (ev.target as HTMLInputElement).value; }}
              ></ha-textfield>
            </div>
            <div class="form-group" style="max-width: 140px;">
              <label>${localize(lang, 'add_link', 'priority')}</label>
              <ha-combo-box
                fixedMenuPosition
                .items=${PRIORITY_OPTIONS}
                .value="${this._priority}"
                @value-changed=${(ev: CustomEvent) => { this._priority = ev.detail.value as Priority; }}
              ></ha-combo-box>
            </div>
          </div>

          <!-- Toggles -->
          <div class="form-row" style="align-items: center;">
            <div class="toggle-row">
              <ha-switch
                .checked="${this._autostart}"
                @change=${(ev: Event) => { this._autostart = (ev.target as HTMLInputElement).checked; }}
              ></ha-switch>
              <span>${localize(lang, 'add_link', 'autostart')}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="form-actions">
            <mwc-button @click=${() => { this.showAddLinkForm = false; }}>
              Cancel
            </mwc-button>
            <mwc-button raised @click=${this._addLinks}>
              ${localize(lang, 'action', 'confirm_add')}
            </mwc-button>
          </div>
        </div>
      </div>
    `;
  }

  private _renderSummaryBar(lang: string): TemplateResult {
    const stats = this._getTotalStats();
    if (stats.totalBytes === 0) return html``;

    return html`
      <div class="summary-bar">
        <div class="summary-item">
          <ha-icon icon="mdi:package-variant" style="width:14px;height:14px;"></ha-icon>
          <span>${stats.activeCount} ${localize(lang, 'downloads', 'downloading')}</span>
        </div>
        <div class="summary-item">
          <span>${formatBytes(stats.loadedBytes)} ${localize(lang, 'card', 'of')} ${formatBytes(stats.totalBytes)}</span>
        </div>
        <div class="summary-item">
          <span>${formatPercent(stats.percent)}</span>
        </div>
        <div class="summary-item" style="margin-left:auto;">
          <ha-icon icon="mdi:eye${this.showFinished ? '' : '-off'}" style="width:14px;height:14px;cursor:pointer;"
            @click=${() => { this.showFinished = !this.showFinished; }}
          ></ha-icon>
          <span style="cursor:pointer;font-size:0.75rem;"
            @click=${() => { this.showFinished = !this.showFinished; }}
          >${this.showFinished
            ? localize(lang, 'card', 'hide_finished')
            : localize(lang, 'card', 'show_finished')}</span>
        </div>
      </div>
    `;
  }

  private _renderDownloads(lang: string): TemplateResult {
    const packages = this._getPackages();
    const allLinks = this._getLinks();

    // Map links to packages
    const linksByPackage = new Map<number, any[]>();
    for (const link of allLinks) {
      const pkgUuid = link.packageUUID;
      if (!linksByPackage.has(pkgUuid)) linksByPackage.set(pkgUuid, []);
      linksByPackage.get(pkgUuid)!.push(link);
    }

    if (packages.length === 0) {
      return html`
        <div class="no-downloads">
          <ha-icon icon="mdi:download-off" style="width:32px;height:32px;opacity:0.4;"></ha-icon>
          <div>${localize(lang, 'card', 'no_downloads')}</div>
          <div class="no-downloads-detail">${localize(lang, 'card', 'no_downloads_detail')}</div>
        </div>
      `;
    }

    const filteredPackages = packages.filter((pkg) => {
      if (this.showFinished) return true;
      return !pkg.finished;
    });

    return html`
      <div class="downloads">
        ${filteredPackages.map((pkg) => this._renderPackage(lang, pkg, linksByPackage.get(pkg.uuid) ?? []))}
      </div>
    `;
  }

  private _renderPackage(lang: string, pkg: JDPackage, links: any[]): TemplateResult {
    const isExpanded = this.expandedPackages.has(pkg.uuid);
    const dlStatus = getDownloadStatus(pkg);
    const percent = pkg.bytesTotal > 0 ? ((pkg.bytesLoaded / pkg.bytesTotal) * 100) : 0;

    return html`
      <div class="package-item">
        <div class="package-header" @click=${() => this._togglePackage(pkg.uuid)}>
          <ha-icon class="chevron ${isExpanded ? 'expanded' : ''}" icon="mdi:chevron-right"></ha-icon>
          <div class="package-info">
            <div class="package-name" title="${pkg.name}">${pkg.name}</div>
            <div class="package-meta">
              ${pkg.saveTo ? html`<span title="${pkg.saveTo}"><ha-icon icon="mdi:folder" style="width:12px;height:12px;"></ha-icon> ${pkg.saveTo.split('/').pop()}</span>` : ''}
              <span>${pkg.childCount || 0} ${localize(lang, 'card', 'files')}</span>
              ${pkg.speed > 0 ? html`<span><ha-icon icon="mdi:speedometer" style="width:12px;height:12px;"></ha-icon> ${formatSpeed(pkg.speed)}</span>` : ''}
            </div>
          </div>
          <ha-icon
            class="package-status-icon"
            icon="${dlStatus === 'downloading' ? 'mdi:download' : dlStatus === 'finished' ? 'mdi:check-circle' : 'mdi:pause'}"
            style="color: ${dlStatus === 'downloading' ? 'var(--jd-primary-color)' : dlStatus === 'finished' ? 'var(--jd-success-color)' : 'var(--jd-inactive-color)'}"
          ></ha-icon>
          <span class="package-percent" style="color: ${dlStatus === 'finished' ? 'var(--jd-success-color)' : 'inherit'}">${formatPercent(percent)}</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill ${dlStatus}" style="width: ${percent}%"></div>
        </div>
        ${isExpanded && links.length > 0 ? html`
          <div class="package-links">
            ${links.map((link) => {
              const linkStatus = getDownloadStatus(link);
              const linkPercent = link.bytesTotal > 0 ? ((link.bytesLoaded / link.bytesTotal) * 100) : 0;
              return html`
                <div class="link-item">
                  <ha-icon icon="${linkStatus === 'downloading' ? 'mdi:download' : linkStatus === 'finished' ? 'mdi:check' : 'mdi:pause'}"
                    style="width:14px;height:14px;color:${linkStatus === 'downloading' ? 'var(--jd-primary-color)' : linkStatus === 'finished' ? 'var(--jd-success-color)' : 'var(--jd-inactive-color)'}"></ha-icon>
                  <span class="link-name" title="${link.name}">${link.name}</span>
                  <div class="link-progress">
                    <div class="link-progress-fill" style="width:${linkPercent}%;background:${linkStatus === 'finished' ? 'var(--jd-success-color)' : linkStatus === 'stopped' ? 'var(--jd-inactive-color)' : 'var(--jd-primary-color)'}"></div>
                  </div>
                  <span class="link-percent">${formatPercent(linkPercent)}</span>
                </div>
              `;
            })}
          </div>
        ` : ''}
      </div>
    `;
  }

  private _renderToast(): TemplateResult {
    return html`
      <div class="toast ${this.toastType}">
        ${this.toastMessage}
      </div>
    `;
  }

  static readonly styles = css`
    ${cardStyles}
  `;
}
