import type { ProductItemData } from './products.ts';

export const appProductItems = [
  {
    id: 'apps/gulp',
    title: 'Gulp',
    tags: ['app', 'macos', 'swiftui', 'gallery-dl'],
    kind: 'native',
    description: 'Native macOS app for gallery-dl with history and log management',
    redirectFrom: ['/more/gulp'],
    icon: 'https://raw.githubusercontent.com/mnk400/Gulp/main/Assets/gulp.png',
    tagline: 'A native macOS front-end for gallery-dl, built with SwiftUI.',
    repo: 'mnk400/Gulp',
    download: {
      url: 'https://github.com/mnk400/Gulp/releases/latest',
      label: 'Download for macOS 26+',
      icon: 'apple-logo',
    },
    install: [
      {
        label: 'Homebrew',
        command: 'brew tap mnk400/tap && brew install --cask gulp --no-quarantine',
        displayCommand: 'brew install --cask gulp',
      },
    ],
    meta: ['macOS 26+', 'Free & open source'],
    heroImage: 'https://raw.githubusercontent.com/mnk400/Gulp/main/Assets/ui.png',
    heroImageWidth: 2081,
    heroImageHeight: 1426,
    features: [
      {
        icon: 'clock-counter-clockwise',
        title: 'Download history',
        body: 'Revisit past downloads and rerun them whenever you want.',
      },
      {
        icon: 'list-bullets',
        title: 'Per-download logs',
        body: 'Inspect what gallery-dl saw, even after the run completes.',
      },
      {
        icon: 'globe',
        title: 'Wide support',
        body: 'Anywhere gallery-dl goes, Gulp goes out of the box.',
      },
      {
        icon: 'app-window',
        title: 'Native SwiftUI',
        body: 'Lightweight; small native macOS binary.',
      },
    ],
  },
  {
    id: 'apps/synonym',
    title: 'Synonym',
    tags: ['app', 'macos', 'swiftui', 'apple-intelligence', 'images'],
    kind: 'native',
    description: 'Native macOS app that renames screenshots and images based on their content, on-device',
    image: '/assets/images/previews/synonym.jpg',
    icon: 'https://raw.githubusercontent.com/mnk400/synonym/master/docs/icon.png',
    tagline: 'Intelligently rename screenshots and image files based on their content, completely locally on your Mac.',
    repo: 'mnk400/synonym',
    install: [
      {
        label: 'Build',
        command: 'git clone https://github.com/mnk400/synonym && cd synonym && scripts/bundle.sh',
        displayCommand: 'scripts/bundle.sh',
      },
    ],
    meta: ['macOS 27+', 'Apple Intelligence'],
    heroImage: 'https://raw.githubusercontent.com/mnk400/synonym/master/docs/hero.jpg',
    heroImageWidth: 2243,
    heroImageHeight: 1495,
    features: [
      {
        icon: 'cpu',
        title: 'On-device',
        body: "Uses Apple's on-device models to rename your screenshots, or really any photo.",
      },
      {
        icon: 'calendar-blank',
        title: 'Keeps the details',
        body: 'Dates and meaningful words in the old names are kept when relevant.',
      },
      {
        icon: 'arrow-counter-clockwise',
        title: 'Undo',
        body: 'Undo a single rename or a whole batch, or restore original names from History at any time.',
      },
      {
        icon: 'folder-open',
        title: 'Automations',
        body: 'Watch your screenshots folder, or any other folder, and name new images automatically.',
      },
    ],
  },
] satisfies ProductItemData[];

export const appMoreItems = appProductItems;
