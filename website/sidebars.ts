import type { SidebarsConfig } from '@docusaurus/plugin-content-docs'

// Non-collapsible level-1 categories render as small uppercase section labels (src/css/custom.css).
// Every id must match a file under docs/; the build fails on a missing one.
const sidebars: SidebarsConfig = {
  docs: [
    'intro',
    {
      type: 'category',
      label: 'Get started',
      collapsible: false,
      items: ['getting-started/installation', 'getting-started/quick-start'],
    },
    {
      type: 'category',
      label: 'Guides',
      collapsible: false,
      items: [
        'guides/inks-and-tools',
        'guides/input-and-zoom',
        'guides/selection',
        'guides/ruler',
        'guides/tool-picker',
        'guides/theming',
        'guides/save-and-export',
        'guides/troubleshooting',
      ],
    },
    {
      type: 'category',
      label: 'API reference',
      collapsible: false,
      items: [
        'api/sketch-canvas',
        'api/canvas-controller',
        'api/drawing',
        'api/stroke',
        'api/tool-picker',
        'api/tool-picker-parts',
        'api/glass-background',
        'api/types',
        'api/errors',
      ],
    },
    {
      type: 'category',
      label: 'Resources',
      collapsible: false,
      items: ['resources/example-app', 'resources/contributing', 'resources/changelog'],
    },
  ],
}

export default sidebars
