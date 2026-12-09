// @ts-check
import { satteri } from '@astrojs/markdown-satteri'
import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightLinksValidator from 'starlight-links-validator'

const repo = 'https://github.com/nhonn/nitro-ui-sketch'
const npm = 'https://www.npmjs.com/package/nitro-ui-sketch'

/**
 * The changelog page imports the package's CHANGELOG.md, whose H1 repeats the
 * Starlight page title: drop that heading from the rendered markdown.
 * @type {NonNullable<import('@astrojs/markdown-satteri').SatteriProcessorOptions['mdastPlugins']>[number]}
 */
const dropChangelogTitle = {
  name: 'drop-changelog-title',
  before(root, ctx) {
    if (!ctx.fileURL?.pathname.endsWith('/CHANGELOG.md')) return
    const title = root.children.find((node) => node.type === 'heading' && node.depth === 1)
    if (title) ctx.removeNode(title)
  },
}

export default defineConfig({
  site: 'https://nitro-ui-sketch.otterspark.xyz',
  // Clean URLs as on the old site (/docs/page): pages are emitted as
  // docs/page/index.html and served without a trailing slash (wrangler.jsonc).
  trailingSlash: 'never',
  markdown: { processor: satteri({ mdastPlugins: [dropChangelogTitle] }) },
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
