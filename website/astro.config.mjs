// @ts-check
import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightLinksValidator from 'starlight-links-validator'

const repo = 'https://github.com/nhonn/nitro-ui-sketch'
const npm = 'https://www.npmjs.com/package/nitro-ui-sketch'

export default defineConfig({
  site: 'https://nitro-ui-sketch.otterspark.xyz',
  // Same URLs as the old site: /docs/page is served from docs/page.html.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    starlight({
      title: 'nitro-ui-sketch',
      description: 'PencilKit-style ink canvas for NitroUI apps on iOS and Android.',
      logo: { src: './public/img/logo.svg', alt: 'nitro-ui-sketch' },
      favicon: '/img/logo.svg',
      social: [
        { icon: 'npm', label: 'npm', href: npm },
        { icon: 'github', label: 'GitHub', href: repo },
      ],
      editLink: { baseUrl: `${repo}/edit/master/website/` },
      customCss: ['@fontsource-variable/dm-sans', './src/styles/custom.css'],
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      expressiveCode: { themes: ['github-light'] },
      components: {
        Banner: './src/components/Banner.astro',
        Footer: './src/components/Footer.astro',
        // The design has no dark palette: light only, no theme switch.
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      plugins: [starlightLinksValidator()],
      sidebar: [
        'docs',
        {
          label: 'Get started',
          items: ['docs/getting-started/installation', 'docs/getting-started/quick-start'],
        },
        {
          label: 'Guides',
          items: [
            'docs/guides/inks-and-tools',
            'docs/guides/input-and-zoom',
            'docs/guides/selection',
            'docs/guides/ruler',
            'docs/guides/tool-picker',
            'docs/guides/theming',
            'docs/guides/save-and-export',
            'docs/guides/troubleshooting',
          ],
        },
        {
          label: 'API reference',
          items: [
            'docs/api/sketch-canvas',
            'docs/api/canvas-controller',
            'docs/api/drawing',
            'docs/api/stroke',
            'docs/api/tool-picker',
            'docs/api/tool-picker-parts',
            'docs/api/glass-background',
            'docs/api/types',
            'docs/api/errors',
          ],
        },
        {
          label: 'Resources',
          items: [
            'docs/resources/example-app',
            'docs/resources/contributing',
            'docs/resources/changelog',
          ],
        },
      ],
    }),
  ],
})
