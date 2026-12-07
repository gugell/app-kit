import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'app-kit',
  description:
    'Building blocks for NitroUI apps: action sheets for directions and share, the app catalogs behind them, and the nitro-app CLI.',
  base: '/app-kit/',
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'API', link: '/reference/api' },
    ],
    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'Getting started', link: '/guide/getting-started' },
          { text: 'Presentation', link: '/guide/presentation' },
        ],
      },
      {
        text: 'Packs',
        items: [
          { text: 'Navigation', link: '/guide/navigation' },
          { text: 'Share', link: '/guide/share' },
          { text: 'React Native', link: '/guide/react-native' },
          { text: 'Writing a pack', link: '/guide/writing-a-pack' },
        ],
      },
      { text: 'Tools', items: [{ text: 'nitro-app CLI', link: '/guide/cli' }] },
      { text: 'Reference', items: [{ text: 'API', link: '/reference/api' }] },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/gugell/app-kit' }],
    search: { provider: 'local' },
    editLink: { pattern: 'https://github.com/gugell/app-kit/edit/main/docs/:path' },
    footer: { message: 'MIT licensed' },
  },
})
