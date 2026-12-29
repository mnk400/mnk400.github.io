import type { AppItemData } from './products.ts';
import type { MoreItemData } from './types.ts';

const images = '/assets/images/apps';

export const appProductItems = [
  {
    id: 'apps/gulp',
    title: 'Gulp',
    tags: ['app', 'macos', 'swiftui', 'gallery-dl'],
    platform: 'macos',
    description: 'Native macOS app for gallery-dl with history and log management',
    redirectFrom: ['/more/gulp'],
    icon: `${images}/gulp/icon.png`,
    repo: 'mnk400/Gulp',
    releases: true,
    action: {
      url: 'https://github.com/mnk400/Gulp/releases/latest',
      label: 'Download',
      icon: 'apple',
    },
    facts: 'Needs macOS 26 and gallery-dl',
    note: 'First launch: allow it in System Settings > Privacy & Security',
    backdrop: `${images}/gulp/waterloo.webp`,
    // Taken by scripts/shots.sh in the Gulp repo; run it there after a UI change.
    shots: [
      {
        src: `${images}/gulp/shots/window.webp`,
        video: `${images}/gulp/shots/download.mp4`,
        alt: 'Gulp’s window: a wikiart.org link is pasted into the field at the top, and its 18 files download into the list of past downloads',
        width: 1440,
        height: 960,
      },
    ],
    features: [
      {
        shot: {
          src: `${images}/gulp/shots/logs.webp`,
          alt: 'A failed Pinterest download with its log open, showing a 403 Forbidden error, with Retry and Hide Log beside it',
          width: 1080,
          height: 1270,
        },
        title: 'Readable logs',
        body: 'Easily find out from the logs why a download failed. After the fix, you can retry from the same row.',
      },
      {
        shot: {
          src: `${images}/gulp/shots/again.webp`,
          alt: 'The same Flickr album downloaded twice, a week apart: the second time, 212 of its 226 files were skipped',
          width: 1080,
          height: 540,
        },
        title: 'No repeats',
        body: 'Skip the files from a link that you’ve already downloaded in the past. Good for a link that’s still growing with content.',
      },
      {
        shot: {
          src: `${images}/gulp/sites.webp`,
          alt: 'A wall of icons of sites Gulp can download from, such as Flickr, Reddit, Instagram, DeviantArt and Bluesky',
          width: 1080,
          height: 464,
          zoom: false,
        },
        title: 'Hundreds of sites',
        body: 'If gallery-dl supports it, so does Gulp. Gulp follows your gallery-dl config file, for all your login and auth needs.',
      },
    ],
    install: {
      label: 'brew install',
      command: 'brew install --cask mnk400/tap/gulp',
    },
  },
  {
    id: 'apps/synonym',
    title: 'Synonym',
    tags: ['app', 'macos', 'swiftui', 'apple-intelligence', 'images'],
    platform: 'macos',
    description: 'Automatically rename your screenshots and photos based on what’s in them, locally on your Mac',
    image: '/assets/images/previews/synonym.jpg',
    icon: `${images}/synonym/icon.png`,
    repo: 'mnk400/synonym',
    releases: true,
    action: {
      url: 'https://github.com/mnk400/synonym/releases/latest',
      label: 'Download',
      icon: 'apple',
    },
    facts: 'Needs macOS 27 with Apple Intelligence',
    note: 'First launch: allow it in System Settings > Privacy & Security',
    backdrop: `${images}/synonym/sky.webp`,
    shots: [
      {
        src: `${images}/synonym/shots/window.webp`,
        video: `${images}/synonym/shots/rename.mp4`,
        alt: 'Synonym’s window with five images from Downloads, each with a new name above its old one: 000049410007.jpg becomes Man sitting in a bus.jpg',
        width: 1440,
        height: 960,
      },
    ],
    features: [
      {
        shot: {
          src: `${images}/synonym/shots/automations.webp`,
          alt: 'The Automations tray, with Downloads and Screenshots switched on',
          width: 1000,
          height: 516,
        },
        title: 'Automatic names',
        body: 'Select a directory like Screenshots or Downloads, and any new image added there will be automatically renamed.',
      },
      {
        shot: {
          src: `${images}/synonym/shots/undo.webp`,
          alt: 'Renamed images with their old names under the new ones, and an Undo All button',
          width: 1280,
          height: 660,
        },
        title: 'Undo anytime',
        body: 'The original name stays attached to the file, so you can restore a file or a whole batch, whenever you want.',
      },
    ],
  },
] satisfies AppItemData[];

const appHubItem = {
  id: 'apps',
  isHub: true,
  title: 'Apps',
  url: '/apps/',
  description: 'Some apps I’ve made.',
} satisfies MoreItemData;

export const appMoreItems = [appHubItem, ...appProductItems];
