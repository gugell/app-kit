import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'nitro-ui-action-sheet',
  description: 'A predefined sheet of actions for whatever the person picked, in NitroUI apps.',
  base: '/nitro-ui-action-sheet/',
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
          { text: 'Writing a pack', link: '/guide/writing-a-pack' },
        ],
      },
      { text: 'Reference', items: [{ text: 'API', link: '/reference/api' }] },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/gugell/nitro-ui-action-sheet' }],
    search: { provider: 'local' },
    editLink: { pattern: 'https://github.com/gugell/nitro-ui-action-sheet/edit/main/docs/:path' },
    footer: { message: 'MIT licensed' },
  },
})
