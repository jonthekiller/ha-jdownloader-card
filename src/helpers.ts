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
 * Folder cache structure
 */
export interface FolderCache {
  folders: string[];
  timestamp: number;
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
 * Get folder cache from localStorage (with timestamp)
 */
export function getFolderCache(): FolderCache | null {
  try {
    const data = localStorage.getItem('jd-card-folder-cache');
    if (data) return JSON.parse(data) as FolderCache;
  } catch {
    // ignore
  }
  return null;
}

/**
 * Save folder cache to localStorage
 */
export function saveFolderCache(folders: string[]): void {
  try {
    const cache: FolderCache = { folders, timestamp: Date.now() };
    localStorage.setItem('jd-card-folder-cache', JSON.stringify(cache));
  } catch {
    // ignore
  }
}

/**
 * Check if folder cache is expired
 */
export function isFolderCacheExpired(maxAgeMs: number = 300_000): boolean {
  const cache = getFolderCache();
  if (!cache) return true;
  return Date.now() - cache.timestamp > maxAgeMs;
}

/**
 * Group folders by parent directory
 */
export interface FolderGroup {
  parent: string;
  folders: string[];
}

export function groupFoldersByParent(folders: string[]): FolderGroup[] {
  const parentMap = new Map<string, string[]>();
  const unrated: string[] = [];

  for (const folder of folders) {
    const parts = folder.split('/');
    if (parts.length > 1) {
      const parent = parts.slice(0, -1).join('/');
      const existing = parentMap.get(parent) || [];
      existing.push(folder);
      parentMap.set(parent, existing);
    } else {
      unrated.push(folder);
    }
  }

  const groups: FolderGroup[] = [];
  for (const [parent, children] of [...parentMap.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    groups.push({ parent, folders: children.sort((a, b) => a.localeCompare(b)) });
  }

  if (unrated.length > 0) {
    groups.push({ parent: '(root)', folders: unrated.sort((a, b) => a.localeCompare(b)) });
  }

  return groups;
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
