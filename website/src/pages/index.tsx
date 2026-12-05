// Homepage in the MiniMax layout. Every claim is backed by the package README, CHANGELOG or source.
import { useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import Link from '@docusaurus/Link'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import CodeBlock from '@theme/CodeBlock'
import Layout from '@theme/Layout'

import styles from './index.module.css'

const installCommand = 'bun add nitro-ui-sketch'

function CopyIcon({ copied }: { copied: boolean }) {
  return copied ? (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <rect
        x="8"
        y="8"
        width="12"
        height="12"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function InstallPill() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(installCommand)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div className={styles.install}>
      <span className={styles.installPrompt}>$</span>
      <code>{installCommand}</code>
      <button
        type="button"
        className={styles.iconButton}
        onClick={copy}
        aria-label="Copy install command"
      >
        <CopyIcon copied={copied} />
      </button>
    </div>
  )
}

function Hero() {
  return (
    <header className={styles.hero}>
      <div className={styles.heroMeta}>
        <span className={styles.badgeNew}>v0.1.0</span>
        <span>iOS and Android · NitroUI 0.3</span>
      </div>
      {/* 80px display, -2px tracking: keep it to two short lines. */}
      <h1 className={styles.heroTitle}>
        PencilKit-style ink
        <br />
        for NitroUI.
      </h1>
      <p className={styles.heroSubtitle}>
        Pressure- and tilt-sensitive inks, erasers, lasso, ruler, zoom, undo and PNG, JPEG, SVG and
        PDF export. One C++ ink engine on tgfx; touches never cross into JavaScript.
      </p>
      <div className={styles.heroActions}>
        <Link className={styles.buttonPrimary} to="/docs/getting-started/quick-start">
          Get started
        </Link>
        <Link className={styles.buttonSecondary} to="/docs/api/sketch-canvas">
          API reference
        </Link>
      </div>
      <InstallPill />
    </header>
  )
}

interface ProductCard {
  tone: 'coral' | 'blue' | 'magenta' | 'dark'
  eyebrow: string
  /** Short: ~16 characters per line at 32px in a 280px card. Long identifiers go in the eyebrow. */
  title: string
  tagline: string
  to: string
  /** Big 44px mark at the card bottom: a short word or number such as "iOS 16+". */
  mark: string
}

const products: ProductCard[] = [
  {
    tone: 'coral',
    eyebrow: 'SketchCanvas',
    title: 'Seven inks',
    tagline: 'Pen, monoline, fountain pen, marker, pencil, crayon and watercolor.',
    to: '/docs/guides/inks-and-tools',
    mark: 'Pressure',
  },
  {
    tone: 'blue',
    eyebrow: 'ToolPicker',
    title: 'A palette you can theme',
    tagline: 'Drawn instruments, swatches, widths and undo, on Liquid Glass on iOS 26.',
    to: '/docs/guides/tool-picker',
    mark: '3 sizes',
  },
  {
    tone: 'magenta',
    eyebrow: 'Drawing',
    title: 'Export anywhere',
    tagline:
      'PNG, JPEG, SVG and PDF, rendered off the JavaScript thread, with or without a canvas.',
    to: '/docs/guides/save-and-export',
    mark: '4 formats',
  },
  {
    tone: 'dark',
    eyebrow: 'C++ · tgfx',
    title: 'One ink engine',
    tagline: 'Metal on iOS, OpenGL ES on Android. Touch input stays native.',
    to: '/docs',
    mark: 'Native',
  },
]

function ProductMatrix() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Everything a drawing app needs</h2>
        <p className={styles.sectionSubtitle}>
          A canvas, a tool picker and a document model that also works headless.
        </p>
      </div>
      <div className={styles.productMatrix}>
        {products.map((product) => (
          <Link
            key={product.title}
            to={product.to}
            className={clsx(styles.productCard, styles[product.tone])}
          >
            <span className={styles.cardEyebrow}>{product.eyebrow}</span>
            <h3 className={styles.cardTitle}>{product.title}</h3>
            <p className={styles.cardTagline}>{product.tagline}</p>
            <div className={styles.cardMark}>
              <span className={styles.cardMarkText}>{product.mark}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

const iconProps = {
  viewBox: '0 0 24 24',
  width: 28,
  height: 28,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

/** Line icons for the feature tiles. */
const icons = {
  eraser: (
    <svg {...iconProps}>
      <path d="M16.5 4.5l4 4-10 10H6.5l-3-3z" />
      <path d="M11 9l4 4M10.5 18.5H20" />
    </svg>
  ),
  lasso: (
    <svg {...iconProps}>
      <ellipse cx="12" cy="9" rx="8" ry="5" strokeDasharray="2.5 2.5" />
      <path d="M8 13.5c-1 2-1 4 1 5.5" />
    </svg>
  ),
  ruler: (
    <svg {...iconProps}>
      <rect x="2.5" y="8" width="19" height="8" rx="1.5" />
      <path d="M6.5 8v3M10 8v4M13.5 8v3M17 8v4" />
    </svg>
  ),
  zoom: (
    <svg {...iconProps}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" />
    </svg>
  ),
  undo: (
    <svg {...iconProps}>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  ),
  stylus: (
    <svg {...iconProps}>
      <path d="M17 3l4 4L8 20l-5 1 1-5z" />
      <path d="M14.5 5.5l4 4" />
    </svg>
  ),
  glass: (
    <svg {...iconProps}>
      <rect x="3" y="6" width="18" height="12" rx="6" />
      <path d="M7.5 10c1-1.3 2.3-2 4-2" />
    </svg>
  ),
  save: (
    <svg {...iconProps}>
      <path d="M5 4h11l3 3v13H5z" />
      <path d="M8 4v5h7V4M8 20v-6h8v6" />
    </svg>
  ),
}

interface Feature {
  title: string
  description: string
  to: string
  icon: keyof typeof icons
}

// 4 or 8 tiles: the grid is 4 columns on desktop, 2 on tablet, 1 on phones.
const features: Feature[] = [
  {
    title: 'Stroke and pixel erasers',
    description: 'Remove whole strokes, or cut away only the parts you touch.',
    to: '/docs/guides/inks-and-tools#erasers',
    icon: 'eraser',
  },
  {
    title: 'Lasso selection',
    description: 'Move, delete, duplicate and recolour strokes; select them from code too.',
    to: '/docs/guides/selection',
    icon: 'lasso',
  },
  {
    title: 'Ruler',
    description: 'A straightedge that strokes follow, resting on multiples of 45°.',
    to: '/docs/guides/ruler',
    icon: 'ruler',
  },
  {
    title: 'Zoom and pan',
    description: 'Pinch zoom within your limits over any content size.',
    to: '/docs/guides/input-and-zoom',
    icon: 'zoom',
  },
  {
    title: 'Undo and redo',
    description: '100 steps per drawing, with clear, delete and recolour as one step each.',
    to: '/docs/api/drawing#undo',
    icon: 'undo',
  },
  {
    title: 'Stylus first',
    description: 'Pressure, tilt and palm rejection, plus a stylus-only drawing policy.',
    to: '/docs/guides/input-and-zoom#drawing-policy',
    icon: 'stylus',
  },
  {
    title: 'Liquid Glass',
    description: 'The picker sits on glass on iOS 26 and later, with solid fallbacks.',
    to: '/docs/guides/theming',
    icon: 'glass',
  },
  {
    title: 'Save and load',
    description: 'Serialize strokes to a compact binary format and restore them.',
    to: '/docs/guides/save-and-export#save-and-load',
    icon: 'save',
  },
]

function FeatureMatrix() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Built like PencilKit</h2>
        <p className={styles.sectionSubtitle}>
          The tools people expect from a notes app, on both platforms.
        </p>
      </div>
      <div className={styles.featureGrid}>
        {features.map((feature) => (
          <Link key={feature.title} to={feature.to} className={styles.featureTile}>
            <div className={styles.featureIcon}>{icons[feature.icon]}</div>
            <h3 className={styles.featureTitle}>{feature.title}</h3>
            <p className={styles.featureDescription}>{feature.description}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

// Keep lines under ~80 characters: the code pane is ~640px wide on desktop.
const samples = [
  {
    id: 'canvas',
    label: 'Canvas',
    code: `const [drawing] = useState(() => new Drawing())

<SketchCanvas
  layout={{ flex: 1 }}
  drawing={drawing}
  tool={{ type: 'ink', ink: 'pen', color: 0x1e88e5ff, width: 4 }}
  maximumZoom={8}
  onDrawingChange={(d) => setCount(d.strokeCount)}
/>`,
  },
  {
    id: 'picker',
    label: 'Tool picker',
    code: `const [tool, setTool] = useState<Tool>(
  { type: 'ink', ink: 'pen', color: 0x000000ff, width: 4 },
)

<SketchCanvas tool={tool} drawing={drawing} layout={{ flex: 1 }} />
<ToolPicker
  tool={tool}
  onToolChange={setTool}
  drawing={drawing}
  theme={{ ...toolPickerThemes.dark, cornerRadius: 24 }}
/>`,
  },
  {
    id: 'export',
    label: 'Export',
    code: `const data = drawing.toData()
const restored = Drawing.fromData(data)

const png = await drawing.toImage({
  format: 'png',
  quality: 100,
  scale: 2,
})
const svg = await drawing.toSvg({ backgroundColor: 0xffffffff })
const pdf = await drawing.toPdf({})`,
  },
]

function CodeShowcase() {
  const [active, setActive] = useState(samples[0].id)
  const sample = samples.find((s) => s.id === active) ?? samples[0]
  return (
    <section className={styles.section}>
      <div className={styles.showcase}>
        <div className={styles.showcaseText}>
          <h2 className={styles.sectionTitle}>A few props, a whole app</h2>
          <p className={styles.sectionSubtitle}>
            Keep the tool and the drawing in state; the canvas and the picker do the rest.
          </p>
          <Link className={styles.buttonSecondary} to="/docs/guides/inks-and-tools">
            Read the guides
          </Link>
        </div>
        <div className={styles.showcaseCode}>
          <div className={styles.tabs} role="tablist">
            {samples.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === active}
                className={clsx(styles.tab, s.id === active && styles.tabActive)}
                onClick={() => setActive(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <CodeBlock language="tsx">{sample.code}</CodeBlock>
        </div>
      </div>
    </section>
  )
}

// Counted from the source: InkType, defaultToolPickerItems, Drawing export methods, undo history.
const stats = [
  { value: '7', label: 'Inks' },
  { value: '14', label: 'Tool picker items' },
  { value: '4', label: 'Export formats' },
  { value: '100', label: 'Undo steps' },
]

function Stats() {
  return (
    <section className={styles.section}>
      <div className={styles.stats}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <div className={styles.statValue}>{stat.value}</div>
            <div className={styles.statLabel}>{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Promo() {
  return (
    <section className={styles.section}>
      <div className={styles.promo}>
        <div>
          <h2 className={styles.promoTitle}>Draw on iOS and Android today.</h2>
          <p className={styles.promoText}>
            Add the package, run nitro-ui prepare, and drop a SketchCanvas into your app.
          </p>
        </div>
        <Link className={styles.buttonTertiary} to="/docs/getting-started/installation">
          Start the setup
        </Link>
      </div>
    </section>
  )
}

export default function Home(): ReactNode {
  const { siteConfig } = useDocusaurusContext()
  return (
    <Layout title="PencilKit-style ink canvas for NitroUI" description={siteConfig.tagline}>
      <main className={styles.main}>
        <Hero />
        <ProductMatrix />
        <FeatureMatrix />
        <CodeShowcase />
        <Stats />
        <Promo />
      </main>
    </Layout>
  )
}
