import type { MoreItemData } from './types.ts';

export interface ProductDownload {
  url: string;
  label: string;
  icon?: string;
}

export interface ProductInstall {
  label: string;
  command: string;
  displayCommand?: string;
}

export interface ProductShot {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** On a Mac app's stage: a silent loop that plays over `src`, its first frame. */
  video?: string;
  /** false for a picture with nothing to look closer at. */
  zoom?: false;
}

/** Something the app does. With a picture it gets a row, without one a column. */
export interface AppFeature {
  /** The AppPage slot that holds a live picture for it, instead of a `shot`. */
  slot?: string;
  title: string;
  body: string;
  shot?: ProductShot;
}

export interface ProductReadmeImage {
  path: string;
  width?: number;
  height?: number;
}

/** A command-line tool: an install command over its README (ProductPage.astro). */
export interface ProductItemData extends MoreItemData {
  tagline?: string;
  repo?: string;
  branch?: string;
  install?: ProductInstall[];
  meta?: string[];
  readmeImages?: ProductReadmeImage[];
}

/** A Mac or iPhone app (AppPage.astro). */
export interface AppItemData extends MoreItemData {
  platform: 'macos' | 'ios';
  icon: string;
  /** One line for the page, the apps page and search results alike. */
  description: string;
  /** The page's one button: a release, the App Store, or the source. */
  action: ProductDownload;
  /** The quiet line under the description: what it needs to run. */
  facts: string;
  repo?: string;
  /** The repo publishes releases, so the page can show the latest version. */
  releases?: boolean;
  /** Wallpaper behind phones, live pictures and the app's card on /apps/. A Mac
   *  app's shots are taken in front of it, so they bring it along. */
  backdrop?: string;
  /** On the stage: one window for macOS, up to three screens for iOS. */
  shots?: ProductShot[];
  features?: AppFeature[];
  install?: ProductInstall;
  /** A line at the foot, for something to know once it's downloaded. */
  note?: string;
}
