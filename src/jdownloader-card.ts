/**
 * JDownloader Card - Main component
 * A Lovelace custom card for managing JDownloader instances in Home Assistant.
 * Works with the jdownloader Local API integration (custom_components/jdownloader).
 */
import { css, html, LitElement, PropertyValues, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import {
  CARD_NAME,
  CARD_VERSION,
  DEFAULT_ENTITY_PREFIX,
  DEFAULT_REFRESH_INTERVAL,
  INTEGRATION_DOMAIN,
  PRIORITY_OPTIONS,
} from './const';
import { cardStyles } from './styles';
import { JDownloaderCardConfig } from './card-config';
import { JDPackage, Priority } from './types';
import {
  formatBytes,
  formatEta,
  formatPercent,
  formatSpeed,
  getDownloadStatus,
  getFolderCache,
  getRecentFolders,
  isFolderCacheExpired,
  saveFolderCache,
  saveRecentFolder,
} from './helpers';
import { localize, translations, getLocale } from './translations';
// Ensure editor custom element is registered and bundled
import './jdownloader-card-editor';

// ─── HA Types (inline to avoid external deps) ──────────────────────────────

interface StateObj {
  state: string;
  attributes: Record<string, unknown>;
}

export interface HomeAssistant {
  states: Record<string, StateObj>;
  languages: Record<string, string>;
  language: string;
  callService(
    domain: string,
    service: string,
    data: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<void>;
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
  `%c  ${CARD_NAME}  \n%c  ${CARD_VERSION}`,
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

  @state() private actionFlash: 'play' | 'pause' | 'stop' | null = null;

  private _refreshIntervalId?: number;

  // ─── Add link form state ───────────────────────────────────────────────

  private _linkInput = '';
  private _destinationFolder = '';
  private _packageName = '';
  private _autostart = true;
  private _priority: Priority = 'default';
  private _autoExtract = false;
  private _showFolderList = false;

  // Full folder cache (all known folders — used for filtering)
  private _allFoldersCache: { folders: string[]; timestamp: number } = {
    folders: [],
    timestamp: 0,
  };

  // ─── Lifecycle ──────────────────────────────────────────────────────────

  connectedCallback(): void {
    super.connectedCallback();
    if (this.config) {
      const interval = (this.config.refresh_interval ?? DEFAULT_REFRESH_INTERVAL) * 1000;
      if (interval > 0 && !this._refreshIntervalId) {
        this._refreshIntervalId = window.setInterval(() => {
          this.requestUpdate();
        }, interval);
      }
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
      max_folder_suggestions: 15,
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

  private _getState(id: string): StateObj | undefined {
    return this.hass?.states[id];
  }

  /**
   * Auto-detect entity by scanning HA states for jdownloader platform sensors.
   * Falls back to entity_<key> in config if set explicitly.
   */
  private _resolveEntity(key: string): string {
    // Explicit config takes priority
    if (this.config[`entity_${key}` as keyof JDownloaderCardConfig] as string) {
      return this.config[`entity_${key}` as keyof JDownloaderCardConfig] as string;
    }

    // Auto-detect: scan hass.states by friendly_name
    if (this.hass) {
      const suffix = ` ${key.charAt(0).toUpperCase()}${key.slice(1)}`;
      for (const entityId of Object.keys(this.hass.states)) {
        if (!entityId.startsWith('sensor.')) continue;
        const attrs = this.hass.states[entityId].attributes as Record<string, unknown>;
        const name = (attrs?.friendly_name ?? '') as string;
        if (
          name.toLowerCase().includes(key.toLowerCase()) &&
          name.toLowerCase().includes('jdownloader')
        ) {
          return entityId;
        }
      }
    }

    // Last resort: pattern-based
    return `${DEFAULT_ENTITY_PREFIX}_${key}`;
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
  private _getLinkgrabberEntity(): StateObj | undefined {
    return this._getState(this._resolveEntity('linkgrabber'));
  }

  private _getStatus(): string {
    const state = this._getStatusEntity();
    if (!state) return 'offline';
    const attrs = state.attributes;
    if (!attrs.connected) return 'offline';
    return (attrs.state as string) ?? 'IDLE';
  }

  /**
   * Normalize JDownloader API status (RUNNING, ONLINE, IDLE, EXTRACTION, STOPPED_STATE, etc.)
   * to CSS-safe lowercase class names used by translations and styles.
   */
  private _getStatusClass(apiStatus: string): string {
    switch (apiStatus) {
      case 'RUNNING':
      case 'ONLINE':
        return 'online';
      case 'PAUSED':
      case 'PAUSED_STATE':
        return 'paused';
      case 'IDLE':
        return 'idle';
      case 'EXTRACTION':
        return 'extraction';
      case 'STOPPED_STATE':
        return 'stopped';
      default:
        if (apiStatus.toLowerCase() === 'offline') return 'offline';
        return apiStatus.toLowerCase();
    }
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
    return ((state.attributes.packages as JDPackage[]) || []).map((pkg) => ({
      ...pkg,
      source: 'download',
    }));
  }

  private _getLinkgrabberPackages(): JDPackage[] {
    const state = this._getLinkgrabberEntity();
    if (!state) return [];
    return ((state.attributes.packages as JDPackage[]) || []).map((pkg) => ({
      ...pkg,
      source: 'linkgrabber',
    }));
  }

  private _getLinkgrabberLinks(): any[] {
    const state = this._getLinkgrabberEntity();
    if (!state) return [];
    return (state.attributes.links as any[]) || [];
  }

  private _getLinks() {
    const state = this._getDownloadsEntity();
    if (!state) return [];
    return (state.attributes.links as any[]) || [];
  }

  private _getFolders(): string[] {
    // Return only max_folder_suggestions (most recent per JD order)
    return this._getAllFolders().slice(0, this.config.max_folder_suggestions ?? 15);
  }

  /**
   * Get ALL known folders (full cache for filtering).
   * Cache persists across renders, refreshes every 5 min.
   */
  private _getAllFolders(): string[] {
    // Check in-memory cache (5 min TTL)
    const now = Date.now();
    if (
      this._allFoldersCache.folders.length > 0 &&
      now - this._allFoldersCache.timestamp < 300_000
    ) {
      return this._allFoldersCache.folders;
    }

    // Try localStorage folder cache
    const cached = getFolderCache();
    if (cached && cached.folders.length > 0 && now - cached.timestamp < 300_000) {
      this._allFoldersCache = { folders: cached.folders, timestamp: cached.timestamp };
      return cached.folders;
    }

    // Build full list from all sources (preserves JD order)
    // 1. folder_history from status sensor (JD order: most recent first)
    const statusAttrs = this.hass?.states[this._resolveEntity('status')]?.attributes ?? {};
    const history = Array.isArray(statusAttrs['folder_history'])
      ? (statusAttrs['folder_history'] as string[])
      : [];

    // 2. Current package saveTo folders (deduplicated)
    const packages = this._getPackages();
    const historySet = new Set(history);
    const currentFolders = packages.map((p) => p.saveTo).filter((p) => p && !historySet.has(p));

    // 3. Recent folders from localStorage (user-saved from form submissions)
    const recentFolders = getRecentFolders().filter((f) => !historySet.has(f));

    // Combine: history (JD order) + current + recent
    const all = [...history, ...currentFolders, ...recentFolders];

    // Cache
    this._allFoldersCache = { folders: all, timestamp: now };

    // Also save to localStorage
    saveFolderCache(all);

    return all;
  }

  private _getTotalStats() {
    const packages = this._getPackages();
    const linkgrabberPackages = this._getLinkgrabberPackages();
    let totalBytes = 0;
    let loadedBytes = 0;
    let activeCount = 0;
    let finishedCount = 0;
    let totalCount = 0;
    let queueCount = 0;

    for (const pkg of packages) {
      totalBytes += pkg.bytesTotal || 0;
      loadedBytes += pkg.bytesLoaded || 0;
      totalCount += pkg.childCount || 1;
      if (pkg.finished) finishedCount++;
      if (pkg.enabled && !pkg.finished) activeCount++;
    }

    // Include linkgrabber queue in total
    for (const pkg of linkgrabberPackages) {
      totalBytes += pkg.bytesTotal || 0;
      totalCount += pkg.childCount || 1;
      queueCount += pkg.childCount || 1;
    }

    const percent = totalBytes > 0 ? (loadedBytes / totalBytes) * 100 : 0;

    return { totalBytes, loadedBytes, percent, activeCount, finishedCount, totalCount, queueCount };
  }

  // ─── Actions (new integration services) ────────────────────────────────

  private async _togglePlay(): Promise<void> {
    this.actionFlash = 'play';
    try {
      // Try start first, then resume (pause?value=false) — start only works from linkgrabber
      try {
        await this._callService(INTEGRATION_DOMAIN, 'start', {});
      } catch {
        await this._callService(INTEGRATION_DOMAIN, 'resume', {});
      }
      this._showToastMessage(localize(this.hass!.language, 'action', 'start_success'), 'success');
    } finally {
      setTimeout(() => { this.actionFlash = null; }, 500);
      setTimeout(() => this.requestUpdate(), 1000);
    }
  }

  private async _togglePause(): Promise<void> {
    this.actionFlash = 'pause';
    try {
      await this._callService(INTEGRATION_DOMAIN, 'pause', {});
      this._showToastMessage(localize(this.hass!.language, 'action', 'pause_success'), 'success');
    } finally {
      setTimeout(() => { this.actionFlash = null; }, 500);
      setTimeout(() => this.requestUpdate(), 1000);
    }
  }

  private async _toggleResume(): Promise<void> {
    this.actionFlash = 'play';
    try {
      await this._callService(INTEGRATION_DOMAIN, 'resume', {});
      this._showToastMessage(localize(this.hass!.language, 'action', 'resume_success'), 'success');
    } finally {
      setTimeout(() => { this.actionFlash = null; }, 500);
      setTimeout(() => this.requestUpdate(), 1000);
    }
  }

  private async _toggleStop(): Promise<void> {
    this.actionFlash = 'stop';
    try {
      await this._callService(INTEGRATION_DOMAIN, 'stop', {});
      this._showToastMessage(localize(this.hass!.language, 'action', 'stop_success'), 'success');
    } finally {
      setTimeout(() => { this.actionFlash = null; }, 500);
      setTimeout(() => this.requestUpdate(), 1000);
    }
  }

  private async _cleanFinished(): Promise<void> {
    try {
      await this._callService(INTEGRATION_DOMAIN, 'clean_finished', {});
      this._showToastMessage(
        localize(this.hass!.language, 'action', 'clean_finished_success'),
        'success',
      );
      setTimeout(() => this.requestUpdate(), 1000);
    } catch {
      this._showToastMessage(localize(this.hass!.language, 'add_link', 'error_failed'), 'error');
    }
  }

  private async _moveToDownload(packageUuid: number): Promise<void> {
    try {
      await this.hass?.callService(INTEGRATION_DOMAIN, 'move_to_download', {
        package_ids: [packageUuid],
      });
      this._showToastMessage(
        localize(this.hass!.language, 'action', 'move_to_download_success'),
        'success',
      );
      setTimeout(() => this.requestUpdate(), 1000);
    } catch {
      this._showToastMessage(localize(this.hass!.language, 'add_link', 'error_failed'), 'error');
    }
  }

  private async _deleteLinkgrabberPackage(packageUuid: number): Promise<void> {
    try {
      await this.hass?.callService(INTEGRATION_DOMAIN, 'delete_linkgrabber', {
        linkgrabber_package_uuids: [packageUuid],
      });
      this._showToastMessage(
        localize(this.hass!.language, 'action', 'delete_from_linkgrabber_success'),
        'success',
      );
      setTimeout(() => this.requestUpdate(), 1000);
    } catch {
      this._showToastMessage(localize(this.hass!.language, 'add_link', 'error_failed'), 'error');
    }
  }

  private async _callService(
    domain: string,
    service: string,
    data: Record<string, unknown>,
  ): Promise<void> {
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
      setTimeout(() => this.requestUpdate(), 1000);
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
    if (this._showFolderList) return;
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
    if (!value) {
      this._onFolderFocus();
    } else {
      // Filter across ALL cached folders (not just displayed max)
      const all = this._getAllFolders();
      this.folderSuggestions = all
        .filter((p) => p.toLowerCase().includes(value.toLowerCase()))
        .slice(0, 30);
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
        ${!this.config.hide_title && !this.config.compact_mode ? this._renderHeader(lang) : ''}
        ${
          connected
            ? html`
                ${this._renderToolbar(lang, status)}
                ${
            !this.config.compact_mode
              ? html`
                  ${!this.config.hide_add_link ? this._renderAddLinkSection(lang) : ''}
                  ${this._renderSummaryBar(lang)} ${this._renderDownloads(lang)}
                `
              : ''
          }
              `
            : html`
                <div class="error-state">
                  <ha-icon icon="mdi:alert-circle"></ha-icon>
                  <span>${localize(lang, 'card', 'error_offline')}</span>
                </div>
              `
        }
        ${this.showToast ? this._renderToast() : ''}
      </ha-card>
    `;
  }

  // ─── Sub-renderers ──────────────────────────────────────────────────────

  private _renderHeader(lang: string): TemplateResult {
    return html`
      <div class="header">
        <div class="header-title">
          <span class="header-icon">📦</span>
          <span>${this.config.title || localize(lang, 'card', 'title')}</span>
        </div>
        <div class="header-actions">
          <button
            class="action-btn"
            @click=${() => this.requestUpdate()}
            title="${localize(lang, 'action', 'refresh')}"
            aria-label="${localize(lang, 'action', 'refresh')}"
          >
            ↻
          </button>
        </div>
      </div>
    `;
  }

  private _renderToolbar(lang: string, status: string): TemplateResult {
    const speed = this._getSpeed();
    const stats = this._getTotalStats();
    const statusClass = this._getStatusClass(status);

    return html`
      <div class="toolbar">
        <div class="toolbar-left">
          <div class="status-badge ${statusClass}">
            <span class="status-dot ${statusClass}"></span>
            <span>${localize(lang, 'status', statusClass)}</span>
          </div>

          ${
            !this.config.hide_speed && stats.totalBytes > 0 && speed > 0
              ? html`
                  <div class="stats">
                    <div class="stat-item" title="${localize(lang, 'card', 'speed')}">
                      <span class="stat-icon">⚡</span>
                      <span>${formatSpeed(speed)}</span>
                    </div>
                    ${
                !this.config.hide_eta
                  ? html`
                      <div class="stat-item" title="${localize(lang, 'card', 'eta')}">
                        <span class="stat-icon">🕐</span>
                        <span>
                          ${
                      stats.percent < 100 && speed > 0
                        ? formatEta(Math.round((stats.totalBytes - stats.loadedBytes) / speed))
                        : '—'
                    }
                        </span>
                      </div>
                    `
                  : ''
              }
                  </div>
                `
              : ''
          }
        </div>

        ${!this.config.hide_controls ? this._renderControls(lang, status) : ''}
      </div>
    `;
  }

  private _renderControls(lang: string, status: string): TemplateResult {
    const isRunning = status === 'ONLINE' || status === 'RUNNING' || status === 'running';
    const isPaused =
      status === 'PAUSED' || status === 'PAUSED_STATE' || status.toLowerCase().includes('pause');
    const isStopped = status === 'STOPPED_STATE';
    const isIdle = status === 'IDLE' || status === 'offline' || status === 'idle';

    const needsResumeOrStart = isPaused || isStopped;

    return html`
      <div class="controls">
        <button
          class="control-btn control-btn--success ${this.actionFlash === 'play' ? 'action-flash' : ''}"
          @click=${this._togglePlay}
          ?disabled=${!isIdle}
          title="${localize(lang, 'action', 'play')}"
          aria-label="${localize(lang, 'action', 'play')}"
        >
          ▶
        </button>
        <button
          class="control-btn control-btn--primary ${this.actionFlash === (needsResumeOrStart ? 'play' : 'pause') ? 'action-flash' : ''}"
          @click=${needsResumeOrStart ? (isPaused ? this._toggleResume : this._togglePlay) : this._togglePause}
          ?disabled=${isIdle}
          title="${localize(lang, 'action', needsResumeOrStart ? 'resume' : 'pause')}"
          aria-label="${localize(lang, 'action', needsResumeOrStart ? 'resume' : 'pause')}"
        >
          ${needsResumeOrStart ? '▶' : '❚❚'}
        </button>
        <button
          class="control-btn control-btn--error ${this.actionFlash === 'stop' ? 'action-flash' : ''}"
          @click=${this._toggleStop}
          ?disabled=${isIdle}
          title="${localize(lang, 'action', 'stop')}"
          aria-label="${localize(lang, 'action', 'stop')}"
        >
          ■
        </button>
        <button
          class="control-btn control-btn--warning"
          @click=${this._cleanFinished}
          title="${localize(lang, 'action', 'clean_finished')}"
          aria-label="${localize(lang, 'action', 'clean_finished')}"
        >
          🗑
        </button>
      </div>
    `;
  }

  private _renderAddLinkSection(lang: string): TemplateResult {
    if (!this.showAddLinkForm) {
      return html`
        <div class="add-link-section">
          <button
            class="add-link-toggle"
            @click=${() => {
            this.showAddLinkForm = true;
            this._onFolderFocus();
          }}
          >
            🔗 ${localize(lang, 'action', 'add_link')}
          </button>
        </div>
      `;
    }

    return html`
      <div class="add-link-section">
        <div class="add-link-form">
          <!-- Links textarea -->
          <div class="form-group">
            <label class="form-label">${localize(lang, 'add_link', 'links_label')}</label>
            <textarea
              class="form-textarea"
              rows="2"
              .value="${this._linkInput}"
              placeholder="${localize(lang, 'add_link', 'links_placeholder')}"
              @input=${(ev: Event) => {
                this._linkInput = (ev.target as HTMLTextAreaElement).value;
              }}
            ></textarea>
          </div>

          <!-- Destination folder with autocomplete (preserves JD order) -->
          <div class="form-group folder-input-wrapper">
            <label class="form-label">${localize(lang, 'add_link', 'folder_label')}</label>
            <input
              class="form-input"
              type="text"
              .value="${this._destinationFolder}"
              placeholder="${localize(lang, 'add_link', 'folder_placeholder')}"
              @input=${this._onFolderInput}
              @focus=${this._onFolderFocus}
              @blur=${this._onFolderBlur}
            />
            ${
              this._showFolderList && this.folderSuggestions.length > 0
                ? html`
                    <div class="folder-list">
                      ${this.folderSuggestions.map(
                  (folder) => html`
                    <div class="folder-item" @click=${() => this._selectFolder(folder)}>
                      ${folder}
                    </div>
                  `,
                )}
                    </div>
                  `
                : ''
            }
          </div>

          <!-- Package name + priority -->
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${localize(lang, 'add_link', 'package_label')}</label>
              <input
                class="form-input"
                type="text"
                .value="${this._packageName}"
                placeholder="${localize(lang, 'add_link', 'package_placeholder')}"
                @input=${(ev: Event) => {
                  this._packageName = (ev.target as HTMLInputElement).value;
                }}
              />
            </div>
            <div class="form-group" style="max-width: 140px;">
              <label class="form-label">${localize(lang, 'add_link', 'priority')}</label>
              <select
                class="form-select"
                .value="${this._priority}"
                @change=${(ev: Event) => {
                  this._priority = (ev.target as HTMLSelectElement).value as Priority;
                }}
              >
                <option value="default">Default</option>
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <!-- Toggles -->
          <div class="form-row" style="align-items: center;">
            <div class="toggle-row">
              <ha-switch
                .checked="${this._autostart}"
                @change=${(ev: Event) => {
                  this._autostart = (ev.target as HTMLInputElement).checked;
                }}
              ></ha-switch>
              <span>${localize(lang, 'add_link', 'autostart')}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="form-actions">
            <button
              class="form-btn form-btn--plain"
              @click=${() => {
              this.showAddLinkForm = false;
            }}
            >
              ${localize(lang, 'action', 'cancel')}
            </button>
            <button class="form-btn form-btn--raised" @click=${this._addLinks}>
              ${localize(lang, 'action', 'confirm_add')}
            </button>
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
        <span class="summary-item">
          <span class="summary-icon">ℹ</span>
          <span>${stats.activeCount} ${localize(lang, 'downloads', 'downloading')}</span>
        </span>
        <div class="summary-progress">
          <span
            >${formatBytes(stats.loadedBytes)} ${localize(lang, 'card', 'of')}
            ${formatBytes(stats.totalBytes)}</span
          >
          <span class="summary-percent">${formatPercent(stats.percent)}</span>
        </div>
        <div
          class="summary-toggle"
          @click=${() => {
          this.showFinished = !this.showFinished;
        }}
        >
          <span class="summary-icon">${this.showFinished ? '👁' : '🚫'}</span>
          <span
            >${
            this.showFinished
              ? localize(lang, 'card', 'hide_finished')
              : localize(lang, 'card', 'show_finished')
          }</span
          >
        </div>
      </div>
    `;
  }

  private _renderDownloads(lang: string): TemplateResult {
    const packages = this._getPackages();
    const linkgrabberPackages = this._getLinkgrabberPackages();
    const allLinks = this._getLinks();
    const allLgLinks = this._getLinkgrabberLinks();

    // Map links to packages
    const linksByPackage = new Map<number, any[]>();
    for (const link of allLinks) {
      const pkgUuid = link.packageUUID;
      if (!linksByPackage.has(pkgUuid)) linksByPackage.set(pkgUuid, []);
      linksByPackage.get(pkgUuid)!.push(link);
    }

    // Map linkgrabber links to packages
    const lgLinksByPackage = new Map<number, any[]>();
    for (const link of allLgLinks) {
      const pkgUuid = link.packageUUID;
      if (!lgLinksByPackage.has(pkgUuid)) lgLinksByPackage.set(pkgUuid, []);
      lgLinksByPackage.get(pkgUuid)!.push(link);
    }

    // Merge downloads and queue items
    const allPackages: JDPackage[] = [...packages, ...linkgrabberPackages];

    if (allPackages.length === 0) {
      return html`
        <div class="no-downloads">
          <div style="font-size:2rem;opacity:0.3">📥</div>
          <div>${localize(lang, 'card', 'no_downloads')}</div>
          <div class="no-downloads-detail">${localize(lang, 'card', 'no_downloads_detail')}</div>
        </div>
      `;
    }

    // Filter finished downloads if needed
    const filteredDownloads = packages.filter((pkg) => {
      if (this.showFinished) return true;
      return !pkg.finished;
    });

    // Sort: running downloads first, then idle/linkgrabber, then finished
    const sortedPackages: JDPackage[] = [
      ...filteredDownloads.filter((p) => p.running).sort((a, b) => b.speed - a.speed),
      ...filteredDownloads.filter((p) => !p.running && !p.finished),
      ...linkgrabberPackages,
      ...filteredDownloads.filter((p) => p.finished),
    ];

    return html`
      <div class="downloads">
        ${sortedPackages.map((pkg) => {
          const links =
            pkg.source === 'linkgrabber'
              ? (lgLinksByPackage.get(pkg.uuid) ?? [])
              : (linksByPackage.get(pkg.uuid) ?? []);
          return this._renderPackage(lang, pkg, links);
        })}
      </div>
    `;
  }

  private _renderPackage(lang: string, pkg: JDPackage, links: any[]): TemplateResult {
    const isExpanded = this.expandedPackages.has(pkg.uuid);
    const dlStatus = getDownloadStatus(pkg);
    const percent = pkg.bytesTotal > 0 ? (pkg.bytesLoaded / pkg.bytesTotal) * 100 : 0;
    const isQueue = pkg.source === 'linkgrabber';

    if (isQueue) {
      return html`
        <div class="package-item queue-item">
          <div class="package-header" @click=${() => this._togglePackage(pkg.uuid)}>
            <span class="chevron ${isExpanded ? 'expanded' : ''}">❯</span>
            <div class="package-info">
              <div class="package-name" title="${pkg.name}">${pkg.name}</div>
              <div class="package-meta">
                ${pkg.saveTo ? html`<span title="${pkg.saveTo}"><span class="meta-icon">📁</span> ${pkg.saveTo.split('/').pop()}</span>` : ''}
                <span>${pkg.childCount || 0} ${localize(lang, 'card', 'files')}</span>
                ${pkg.bytesTotal > 0 ? html`<span>${formatBytes(pkg.bytesTotal)}</span>` : ''}
              </div>
            </div>
            <button
              class="queue-download-btn"
              @click=${(e: Event) => {
                e.stopPropagation();
                this._moveToDownload(pkg.uuid);
              }}
              title="${localize(lang, 'action', 'move_to_download')}"
              aria-label="${localize(lang, 'action', 'move_to_download')}"
            >
              ⬇
            </button>
            <button
              class="queue-delete-btn"
              @click=${(e: Event) => {
                e.stopPropagation();
                this._deleteLinkgrabberPackage(pkg.uuid);
              }}
              title="${localize(lang, 'action', 'delete_from_linkgrabber')}"
              aria-label="${localize(lang, 'action', 'delete_from_linkgrabber')}"
            >
              ✕
            </button>
            <span class="queue-badge">${localize(lang, 'card', 'waiting')}</span>
          </div>
          ${
            isExpanded && links.length > 0
              ? html`
                  <div class="package-links">
                    ${links.map(
                (link) => html`
                  <div class="link-item">
                    <span class="link-status-icon" style="color:var(--jd-inactive-color)">⏳</span>
                    <span class="link-name" title="${link.name}">${link.name}</span>
                    <span class="link-host">${link.host ?? ''}</span>
                    ${link.bytesTotal > 0 ? html`<span class="link-size">${formatBytes(link.bytesTotal)}</span>` : ''}
                  </div>
                `,
              )}
                  </div>
                `
              : ''
          }
          <div class="progress-bar">
            <div class="progress-fill queue" style="width: 0%"></div>
          </div>
        </div>
      `;
    }

    return html`
      <div class="package-item">
        <div class="package-header" @click=${() => this._togglePackage(pkg.uuid)}>
          <span class="chevron ${isExpanded ? 'expanded' : ''}">❯</span>
          <div class="package-info">
            <div class="package-name" title="${pkg.name}">${pkg.name}</div>
            <div class="package-meta">
              ${pkg.saveTo ? html`<span title="${pkg.saveTo}"><span class="meta-icon">📁</span> ${pkg.saveTo.split('/').pop()}</span>` : ''}
              <span>${pkg.childCount || 0} ${localize(lang, 'card', 'files')}</span>
              ${pkg.speed > 0 ? html`<span><span class="meta-icon">⚡</span> ${formatSpeed(pkg.speed)}</span>` : ''}
            </div>
          </div>
          <span
            class="package-status-icon"
            style="color: ${dlStatus === 'downloading' ? 'var(--jd-primary-color)' : dlStatus === 'finished' ? 'var(--jd-success-color)' : 'var(--jd-inactive-color)'}"
          >
            ${dlStatus === 'finished' ? '✅' : dlStatus === 'downloading' ? '⬇' : '⏸'}
          </span>
          <span
            class="package-percent"
            style="color: ${dlStatus === 'finished' ? 'var(--jd-success-color)' : 'inherit'}"
            >${formatPercent(percent)}</span
          >
        </div>
        <div class="progress-bar">
          <div class="progress-fill ${dlStatus}" style="width: ${percent}%"></div>
        </div>
        ${
          isExpanded && links.length > 0
            ? html`
                <div class="package-links">
                  ${links.map((link) => {
              const linkStatus = getDownloadStatus(link);
              const linkPercent =
                link.bytesTotal > 0 ? (link.bytesLoaded / link.bytesTotal) * 100 : 0;
              return html`
                <div class="link-item">
                  <span
                    class="link-status-icon"
                    style="color:${linkStatus === 'downloading' ? 'var(--jd-primary-color)' : linkStatus === 'finished' ? 'var(--jd-success-color)' : 'var(--jd-inactive-color)'}"
                  >
                    ${linkStatus === 'finished' ? '✓' : linkStatus === 'downloading' ? '↓' : '❚'}
                  </span>
                  <span class="link-name" title="${link.name}">${link.name}</span>
                  <div class="link-progress">
                    <div
                      class="link-progress-fill"
                      style="width:${linkPercent}%;background:${linkStatus === 'finished' ? 'var(--jd-success-color)' : linkStatus === 'stopped' ? 'var(--jd-inactive-color)' : 'var(--jd-primary-color)'}"
                    ></div>
                  </div>
                  <span class="link-percent">${formatPercent(linkPercent)}</span>
                </div>
              `;
            })}
                </div>
              `
            : ''
        }
      </div>
    `;
  }

  private _renderToast(): TemplateResult {
    return html` <div class="toast ${this.toastType}">${this.toastMessage}</div> `;
  }

  static readonly styles = css`
    ${cardStyles}
  `;
}
