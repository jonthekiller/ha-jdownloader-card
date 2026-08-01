/**
 * Card configuration types
 */

/**
 * Card configuration
 */
export interface JDownloaderCardConfig {
  type: string;
  title?: string;
  // Entity IDs for the new jdownloader integration
  entity_status?: string;
  entity_speed?: string;
  entity_packages?: string;
  entity_downloads?: string;
  entity_linkgrabber?: string;
  // Display options
  hide_title?: boolean;
  hide_controls?: boolean;
  hide_add_link?: boolean;
  hide_progress?: boolean;
  hide_speed?: boolean;
  hide_eta?: boolean;
  show_finished?: boolean;
  default_download_path?: string;
  autostart?: boolean;
  compact_mode?: boolean;
  refresh_interval?: number;
  // Folder autocomplete
  max_folder_suggestions?: number;
}
