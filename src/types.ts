/**
 * Types shared across the card
 */

/** Download status from JDownloader */
export type DownloadStatus = 'online' | 'idle' | 'paused' | 'stopped' | 'offline';

/** Link priority values */
export type Priority = 'highest' | 'higher' | 'high' | 'default' | 'low' | 'lower' | 'lowest';

/** A download package from JDownloader */
export interface JDPackage {
  uuid: number;
  name: string;
  bytesLoaded: number;
  bytesTotal: number;
  percent: number;
  speed: number;
  status: string;
  enabled: boolean;
  finished: boolean;
  running: boolean;
  eta: number;
  priority: string;
  hosts: string[];
  saveTo: string;
  comment: string;
  childCount: number;
  activeTask: string;
  source?: 'download' | 'linkgrabber';
}

/** A single download link within a package */
export interface JDLink {
  uuid: number;
  name: string;
  url: string;
  bytesLoaded: number;
  bytesTotal: number;
  percent: number;
  speed: number;
  status: string;
  enabled: boolean;
  finished: boolean;
  skipped: boolean;
  eta: number;
  host: string;
  packageUUID: number;
}
