// Publishes the prebuilt tgfx libraries from the `nitro-ui-tgfx` devDependency as GitHub release
// assets and pins their version and SHA-256 in Package.swift and android/nitro-ui.cmake, which
// download them at build time. Run it once after bumping nitro-ui-tgfx.
import { $ } from 'bun'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const repo = 'nhonn/nitro-ui-sketch'

const manifestPath = Bun.resolveSync('nitro-ui-tgfx/package.json', import.meta.dir)
const source = dirname(manifestPath)
const { version }: { version: string } = JSON.parse(readFileSync(manifestPath, 'utf8'))
const tag = `tgfx-${version}`
const pkg = join(import.meta.dir, '..', 'packages', 'nitro-ui-sketch')

if ((await $`gh release view ${tag} --repo ${repo}`.quiet().nothrow()).exitCode === 0) {
  throw new Error(`release-tgfx: ${repo} already has release ${tag}; pinned assets are immutable`)
}

const out = mkdtempSync(join(tmpdir(), 'release-tgfx-'))
try {
  // Asset name, archiving command, and the line in the build file that pins its checksum.
  const assets: {
    name: string
    zip: (path: string) => Promise<unknown>
    pin: [string, RegExp, string]
  }[] = [
    {
      name: 'libtgfx.xcframework.zip',
      zip: (path) =>
        $`zip -qrX ${path} libtgfx.xcframework`.cwd(join(source, 'core', 'ios', 'libs')),
      pin: ['Package.swift', /^let tgfxChecksum = ".*"$/m, 'let tgfxChecksum = "%"'],
    },
    ...['arm64-v8a', 'x86_64'].map((abi) => ({
      name: `libtgfx-android-${abi}.zip`,
      zip: (path: string) =>
        $`zip -qjX ${path} ${join(source, 'core', 'android', 'libs', abi, 'libtgfx.a')}`,
      pin: [
        'android/nitro-ui.cmake',
        new RegExp(`^set\\(SKETCH_TGFX_SHA256_${abi} ".*"\\)$`, 'm'),
        `set(SKETCH_TGFX_SHA256_${abi} "%")`,
      ] as [string, RegExp, string],
    })),
  ]
  const pins: [string, RegExp, string][] = [
    ['Package.swift', /^let tgfxVersion = ".*"$/m, `let tgfxVersion = "${version}"`],
    [
      'android/nitro-ui.cmake',
      /^set\(SKETCH_TGFX_VERSION ".*"\)$/m,
      `set(SKETCH_TGFX_VERSION "${version}")`,
    ],
  ]
  for (const asset of assets) {
    const path = join(out, asset.name)
    await asset.zip(path)
    const sha256 = new Bun.CryptoHasher('sha256')
      .update(await Bun.file(path).arrayBuffer())
      .digest('hex')
    const [file, pattern, line] = asset.pin
    pins.push([file, pattern, line.replace('%', sha256)])
  }

  await $`gh release create ${tag} ${assets.map((asset) => join(out, asset.name))} --repo ${repo} --title ${`tgfx ${version}`} --notes ${`Prebuilt tgfx from nitro-ui-tgfx@${version}, downloaded by nitro-ui-sketch at build time.`} --latest=false`

  for (const [file, pattern, line] of pins) {
    const path = join(pkg, file)
    const text = readFileSync(path, 'utf8')
    if (!pattern.test(text)) throw new Error(`release-tgfx: ${pattern} not found in ${file}`)
    writeFileSync(path, text.replace(pattern, line))
  }
  console.log(`release-tgfx: published ${tag} and pinned it`)
} finally {
  rmSync(out, { recursive: true, force: true })
}
