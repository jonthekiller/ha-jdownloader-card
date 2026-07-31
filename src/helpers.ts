/**
 * Helper utility functions
 */

/**
 * Format bytes to human readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

/**
 * Format speed (bytes/s) to readable string with unit
 */
export function formatSpeed(bytesPerSec: number): string {
  return `${formatBytes(bytesPerSec)}/s`;
}

/**
 * Format ETA in seconds to human readable string
 */
export function formatEta(seconds: number): string {
  if (!seconds || seconds <= 0) return '—';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
}

/**
 * Format percentage
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

/**
 * Get download item status class
 */
export function getDownloadStatus(item: { finished: boolean; enabled: boolean }): string {
  if (item.finished) return 'finished';
  if (item.enabled) return 'downloading';
  return 'stopped';
}

/**
 * Slugify a string (matches HA slugify for entity IDs)
 */
export function slugify(value: string, delimiter = '_'): string {
  const a = 'àáäâãåăæąçćčđďèéěėëêęğǵḧìíïîįłḿǹńňñòóöôœøṕŕřßşśšșťțùúüûǘůűūųẃẍÿýźžż·/_,:;';
  const b = `aaaaaaaaacccddeeeeeeegghiiiiilmnnnnoooooooprrsssssttuuuuuuuuuwxyyzzz${delimiter}${delimiter}${delimiter}${delimiter}${delimiter}${delimiter}`;
  const p = new RegExp(a.split('').join('|'), 'g');

  return value
    .toLowerCase()
    .replace(/\s+/g, delimiter)
    .replace(p, (c) => b.charAt(a.indexOf(c)))
    .replace(/&/g, `${delimiter}and${delimiter}`)
    .replace(/[^\w-]+/g, delimiter)
    .replace(/-/g, delimiter)
    .replace(new RegExp(`(${delimiter})\\1+`, 'g'), '$1')
    .replace(new RegExp(`^${delimiter}+`), '')
    .replace(new RegExp(`${delimiter}+$`), '');
}

/**
 * Get recent folders from localStorage
 */
export function getRecentFolders(): string[] {
  try {
    const data = localStorage.getItem('jd-card-recent-folders');
    if (data) return JSON.parse(data);
  } catch {
    // ignore
  }
  return [];
}

/**
 * Save a folder to recent folders list
 */
export function saveRecentFolder(folder: string): void {
  if (!folder) return;
  const folders = getRecentFolders();
  const updated = [folder, ...folders.filter((f) => f !== folder)].slice(0, 10);
  try {
    localStorage.setItem('jd-card-recent-folders', JSON.stringify(updated));
  } catch {
    // ignore
  }
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => void>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: number | undefined;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = window.setTimeout(() => func(...args), wait);
  };
}

/**
 * Compute ETA from progress and speed
 */
export function computeEta(bytesLoaded: number, bytesTotal: number, speed: number): number {
  if (speed <= 0 || bytesTotal <= bytesLoaded) return 0;
  const remaining = bytesTotal - bytesLoaded;
  return Math.round(remaining / speed);
}
