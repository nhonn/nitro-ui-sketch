// Copies the tgfx headers and notices from the `nitro-ui-tgfx` devDependency into
// packages/nitro-ui-sketch/vendor/tgfx, which ships inside the published tarball. The libraries are
// release assets pinned in Package.swift and android/nitro-ui.cmake (see release-tgfx.ts); this
// fails while those pins lag the devDependency, so a bump cannot ship with stale binaries.
import {
  constants,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'

const manifestPath = Bun.resolveSync('nitro-ui-tgfx/package.json', import.meta.dir)
const source = dirname(manifestPath)
const pkg = join(import.meta.dir, '..', 'packages', 'nitro-ui-sketch')
const dest = join(pkg, 'vendor', 'tgfx')
const manifest: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'))
if (
  typeof manifest !== 'object' ||
  manifest === null ||
  !('version' in manifest) ||
  typeof manifest.version !== 'string'
) {
  throw new Error('vendor-tgfx: nitro-ui-tgfx/package.json has no version')
}

for (const [file, pattern] of [
  ['Package.swift', /^let tgfxVersion = "(.*)"$/m],
  ['android/nitro-ui.cmake', /^set\(SKETCH_TGFX_VERSION "(.*)"\)$/m],
] as const) {
  const pinned = pattern.exec(readFileSync(join(pkg, file), 'utf8'))?.[1]
  if (pinned !== manifest.version) {
    throw new Error(
      `vendor-tgfx: ${file} pins tgfx ${pinned} but nitro-ui-tgfx is ${manifest.version}; run \`bun run release:tgfx\``,
    )
  }
}

const stamp = `nitro-ui-tgfx@${manifest.version} headers`
const stampPath = join(dest, '.version')

const current = existsSync(stampPath) ? readFileSync(stampPath, 'utf8').trim() : ''
if (current === stamp) {
  process.exit(0)
}

const copies: [string, string][] = [
  ['core/cpp/third_party/tgfx/include', 'include'],
  ['core/cpp/third_party/tgfx/LICENSE.txt', 'LICENSE.txt'],
  ['THIRD_PARTY_NOTICES.md', 'THIRD_PARTY_NOTICES.md'],
]
for (const [from] of copies) {
  if (!existsSync(join(source, from))) {
    throw new Error(`vendor-tgfx: ${from} is missing in nitro-ui-tgfx`)
  }
}

rmSync(dest, { recursive: true, force: true })
for (const [from, to] of copies) {
  const target = join(dest, to)
  mkdirSync(dirname(target), { recursive: true })
  cpSync(join(source, from), target, { recursive: true, mode: constants.COPYFILE_FICLONE })
}
writeFileSync(stampPath, `${stamp}\n`)
console.log(`vendor-tgfx: copied ${stamp}`)
