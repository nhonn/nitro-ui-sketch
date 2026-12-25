import type * as Preset from '@docusaurus/preset-classic'
import type { Config } from '@docusaurus/types'
import { themes as prismThemes } from 'prism-react-renderer'

const repo = 'https://github.com/nhonn/nitro-ui-sketch'
const npm = 'https://www.npmjs.com/package/nitro-ui-sketch'

const config: Config = {
  title: 'nitro-ui-sketch',
  tagline: 'PencilKit-style ink canvas for NitroUI apps on iOS and Android.',
  favicon: 'img/logo.svg',

  url: 'https://nitro-ui-sketch.otterspark.xyz',
  baseUrl: '/', // '/<repo>/' only when served from a sub-path such as github.io/<repo>
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: {
    hooks: { onBrokenMarkdownLinks: 'throw' },
  },

  future: {
    v4: true,
    // Everything `faster: true` enables, minus swcHtmlMinimizer: @swc/html's
    // native binding fails to load in Cloudflare Pages builds.
    faster: {
      swcJsLoader: true,
      swcJsMinimizer: true,
      swcHtmlMinimizer: false,
      lightningCssMinimizer: true,
      mdxCrossCompilerCache: true,
      rspackBundler: true,
      rspackPersistentCache: true,
      ssgWorkerThreads: true,
      gitEagerVcs: true,
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  // Structured data so search engines and AI crawlers identify the library.
  headTags: [
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: 'nitro-ui-sketch',
        description:
          'PencilKit-style ink canvas and drawing component for NitroUI apps on iOS and Android: pressure- and tilt-sensitive pens, erasers, lasso selection, ruler, zoom, undo, and PNG, JPEG, SVG and PDF export.',
        url: 'https://nitro-ui-sketch.otterspark.xyz',
        codeRepository: repo,
        programmingLanguage: ['TypeScript', 'C++', 'Swift', 'Kotlin'],
        runtimePlatform: ['iOS', 'Android'],
        license: 'https://opensource.org/licenses/MIT',
        author: { '@type': 'Person', name: 'Noah Nguyen' },
        keywords:
          'PencilKit alternative, Android PencilKit, drawing canvas, sketch, ink, handwriting, Apple Pencil, stylus, NitroUI, Nitro Modules',
      }),
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: `${repo}/tree/master/website/`,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    [
      'docusaurus-plugin-llms',
      {
        // Writes build/llms.txt and build/llms-full.txt (llmstxt.org) for AI assistants.
        title: 'nitro-ui-sketch',
        description:
          'PencilKit-style ink canvas for NitroUI apps on iOS and Android: inks, erasers, lasso selection, ruler, zoom, undo, tool picker, and PNG/JPEG/SVG/PDF export.',
      },
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    metadata: [
      {
        name: 'keywords',
        content:
          'nitro-ui-sketch, PencilKit, PencilKit Android, drawing canvas, sketch canvas, ink, handwriting, Apple Pencil, stylus, NitroUI, Nitro Modules, iOS, Android',
      },
    ],
    // The MiniMax design has no dark palette; enable the switch only after adding dark tokens.
    colorMode: {
      defaultMode: 'light',
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    // Black promo banner above the nav. Links are root-relative: include baseUrl if it is not '/'.
    announcementBar: {
      id: 'release-0-2-0',
      content:
        'nitro-ui-sketch 0.2.0 is out. <a href="/docs/resources/changelog">Read the changelog</a>',
      isCloseable: true,
    },
    navbar: {
      title: 'nitro-ui-sketch',
      logo: { alt: 'nitro-ui-sketch', src: 'img/logo.svg' },
      items: [
        { type: 'docSidebar', sidebarId: 'docs', position: 'left', label: 'Docs' },
        { to: '/docs/guides/inks-and-tools', position: 'left', label: 'Guides' },
        { to: '/docs/api/sketch-canvas', position: 'left', label: 'API' },
        { to: '/docs/resources/changelog', position: 'left', label: 'Changelog' },
        { href: npm, position: 'right', label: 'npm' },
        // `navbar-cta` renders as the black pill (src/css/custom.css).
        { href: repo, position: 'right', label: 'GitHub', className: 'navbar-cta' },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Get started',
          items: [
            { label: 'Overview', to: '/docs' },
            { label: 'Installation', to: '/docs/getting-started/installation' },
            { label: 'Quick start', to: '/docs/getting-started/quick-start' },
          ],
        },
        {
          title: 'Reference',
          items: [
            { label: 'Guides', to: '/docs/guides/inks-and-tools' },
            { label: 'API', to: '/docs/api/sketch-canvas' },
            { label: 'Errors', to: '/docs/api/errors' },
            { label: 'Changelog', to: '/docs/resources/changelog' },
          ],
        },
        {
          title: 'Project',
          items: [
            { label: 'GitHub', href: repo },
            { label: 'npm', href: npm },
            { label: 'Report an issue', href: `${repo}/issues/new/choose` },
          ],
        },
      ],
      copyright: `MIT License · Copyright © ${new Date().getFullYear()} Noah Nguyen · Part of <a href="https://oss.otterspark.xyz/">OtterSpark OSS</a>`,
    },
    prism: {
      theme: prismThemes.github,
      // Prism bundles markup, jsx, tsx, swift, kotlin, json, yaml...; bash and diff are not bundled.
      additionalLanguages: ['bash', 'diff'],
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 3,
    },
  } satisfies Preset.ThemeConfig,
}

export default config
