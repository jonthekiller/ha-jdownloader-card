/**
 * i18n translations
 */

export interface TranslationMessages {
  status: Record<string, string>;
  card: Record<string, string>;
  action: Record<string, string>;
  add_link: Record<string, string>;
  downloads: Record<string, string>;
  config: Record<string, string>;
  [key: string]: Record<string, string>;
}

export const translations: Record<string, TranslationMessages> = {
  en: {
    status: {
      online: 'Downloading',
      idle: 'Idle',
      paused: 'Paused',
      stopped: 'Stopped',
      stopped_state: 'Stopped',
      offline: 'Offline',
      extraction: 'Extracting',
    },
    card: {
      title: 'JDownloader',
      refresh: 'Refresh',
      no_downloads: 'No active downloads',
      no_downloads_detail: 'Add a link above to start downloading.',
      hide_finished: 'Hide finished',
      show_finished: 'Show finished',
      error_offline: 'JDownloader is offline. Check the API URL in integration settings.',
      speed: 'Speed',
      eta: 'ETA',
      of: 'of',
      total: 'Total',
      files: 'Files',
      queue: 'Queue',
      linkgrabber_queue: 'Linkgrabber Queue',
      waiting: 'Waiting',
    },
    action: {
      play: 'Start downloads',
      pause: 'Pause downloads',
      resume: 'Resume downloads',
      stop: 'Stop downloads',
      start_success: 'Downloads started',
      pause_success: 'Downloads paused',
      resume_success: 'Downloads resumed',
      stop_success: 'Downloads stopped',
      clean_finished: 'Clean finished links',
      clean_finished_success: 'Finished links removed from Linkgrabber',
      move_to_download: 'Move to Download List',
      move_to_download_success: 'Package moved to Download List',
      delete_from_linkgrabber: 'Delete from Linkgrabber',
      delete_from_linkgrabber_success: 'Removed from Linkgrabber',
      speed_limit: 'Toggle speed limit',
      refresh: 'Refresh',
      add_link: 'Add link',
      confirm_add: 'Add',
      cancel: 'Cancel',
    },
    add_link: {
      title: 'Add Download Links',
      links_label: 'Links (one per line)',
      links_placeholder: 'https://example.com/file.zip',
      folder_label: 'Destination Folder',
      folder_placeholder: 'Leave empty for default',
      folder_recent: 'Recent folders',
      folder_custom: 'Custom path...',
      package_label: 'Package Name',
      package_placeholder: 'Leave empty for auto',
      autostart: 'Start downloading',
      priority: 'Priority',
      extracting: 'Auto-extract',
      error_empty: 'At least one link is required',
      error_failed: 'Failed to add links',
      success: 'Links added successfully',
    },
    downloads: {
      downloading: 'Downloading',
      finished: 'Finished',
      stopped: 'Stopped',
      waiting: 'Waiting',
      waiting_status: 'Waiting',
    },
    config: {
      title: 'Card Title',
      entity_status: 'Status Entity',
      entity_speed: 'Speed Entity',
      entity_packages: 'Packages Entity',
      entity_downloads: 'Downloads Entity',
      entity_linkgrabber: 'Linkgrabber Entity',
      hide_title: 'Hide Title',
      hide_controls: 'Hide Controls',
      hide_add_link: 'Hide Add Link',
      hide_progress: 'Hide Progress',
      hide_speed: 'Hide Speed',
      hide_eta: 'Hide ETA',
      show_finished: 'Show Finished Downloads',
      default_download_path: 'Default Download Path',
      autostart: 'Autostart Downloads',
      compact_mode: 'Compact Mode',
      refresh_interval: 'Refresh Interval (s)',
      max_folder_suggestions: 'Max Folder Suggestions',
    },
  },
  fr: {
    status: {
      online: 'Téléchargement',
      idle: 'Inactif',
      paused: 'En pause',
      stopped: 'Arrêté',
      stopped_state: 'Arrêté',
      offline: 'Hors ligne',
      extraction: 'Décompression',
    },
    card: {
      title: 'JDownloader',
      refresh: 'Actualiser',
      no_downloads: 'Aucun téléchargement en cours',
      no_downloads_detail: 'Ajoutez un lien ci-dessus pour commencer.',
      hide_finished: 'Masquer terminés',
      show_finished: 'Afficher terminés',
      error_offline: "JDownloader est hors ligne. Vérifiez l'URL API dans les paramètres.",
      speed: 'Vitesse',
      eta: 'Temps restant',
      of: 'sur',
      total: 'Total',
      files: 'Fichiers',
      queue: "File d'attente",
      linkgrabber_queue: 'File Linkgrabber',
      waiting: 'En attente',
    },
    action: {
      play: 'Démarrer',
      pause: 'Pause',
      resume: 'Reprendre',
      stop: 'Arrêter',
      start_success: 'Téléchargements démarrés',
      pause_success: 'Téléchargements en pause',
      resume_success: 'Téléchargements repris',
      stop_success: 'Téléchargements arrêtés',
      clean_finished: 'Nettoyer liens terminés',
      clean_finished_success: 'Liens terminés retirés du Linkgrabber',
      move_to_download: 'Passer en téléchargement',
      move_to_download_success: 'Paquet passé en téléchargement',
      delete_from_linkgrabber: 'Supprimer du Linkgrabber',
      delete_from_linkgrabber_success: 'Retiré du Linkgrabber',
      speed_limit: 'Limite de vitesse',
      refresh: 'Actualiser',
      add_link: 'Ajouter un lien',
      confirm_add: 'Ajouter',
      cancel: 'Annuler',
    },
    add_link: {
      title: 'Ajouter des liens de téléchargement',
      links_label: 'Liens (un par ligne)',
      links_placeholder: 'https://example.com/file.zip',
      folder_label: 'Dossier de destination',
      folder_placeholder: 'Laisser vide pour le dossier par défaut',
      folder_recent: 'Dossiers récents',
      folder_custom: 'Chemin personnalisé...',
      package_label: 'Nom du paquet',
      package_placeholder: 'Laisser vide pour automatique',
      autostart: 'Démarrer le téléchargement',
      priority: 'Priorité',
      extracting: 'Décompression auto',
      error_empty: 'Au moins un lien est requis',
      error_failed: "Échec de l'ajout des liens",
      success: 'Liens ajoutés avec succès',
    },
    downloads: {
      downloading: 'En cours',
      finished: 'Terminé',
      stopped: 'Arrêté',
      waiting: 'En attente',
      waiting_status: 'En attente',
    },
    config: {
      title: 'Titre de la carte',
      entity_status: 'Entité Statut',
      entity_speed: 'Entité Vitesse',
      entity_packages: 'Entité Paquets',
      entity_downloads: 'Entité Téléchargements',
      entity_linkgrabber: 'Entité Linkgrabber',
      hide_title: 'Masquer le titre',
      hide_controls: 'Masquer les contrôles',
      hide_add_link: "Masquer l'ajout de lien",
      hide_progress: 'Masquer la progression',
      hide_speed: 'Masquer la vitesse',
      hide_eta: 'Masquer le temps restant',
      show_finished: 'Afficher les téléchargements terminés',
      default_download_path: 'Chemin de téléchargement par défaut',
      autostart: 'Démarrage automatique',
      compact_mode: 'Mode compact',
      refresh_interval: 'Intervalle de rafraîchissement (s)',
      max_folder_suggestions: 'Suggestions dossiers (max)',
    },
  },
};

/**
 * Get locale from HA language
 */
export function getLocale(hassLanguage?: string): string {
  if (hassLanguage && hassLanguage.toLowerCase().startsWith('fr')) return 'fr';
  return 'en';
}

/**
 * Format a translation message
 */
export function formatMessage(
  messages: TranslationMessages,
  category: string,
  key: string,
  params?: Record<string, string | number>,
): string {
  const msg = messages[category]?.[key] ?? key;
  if (!params) return msg;
  return msg.replace(/\{(.*?)\}/g, (_: string, k: string) => String(params[k] ?? `{${k}}`));
}

/**
 * Localize a message key (shortcut)
 */
export function localize(
  hassLanguage: string,
  category: string,
  key: string,
  params?: Record<string, string | number>,
): string {
  const locale = getLocale(hassLanguage);
  const messages = translations[locale] ?? translations.en;
  return formatMessage(messages, category, key, params);
}
