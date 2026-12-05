// Copies the prebuilt tgfx libraries and headers from the `nitro-ui-tgfx` devDependency into
// packages/nitro-ui-sketch/vendor/tgfx, which ships inside the published tarball.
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
const dest = join(import.meta.dir, '..', 'packages', 'nitro-ui-sketch', 'vendor', 'tgfx')
const manifest: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'))
if (
  typeof manifest !== 'object' ||
  manifest === null ||
  !('version' in manifest) ||
  typeof manifest.version !== 'string'
) {
  throw new Error('vendor-tgfx: nitro-ui-tgfx/package.json has no version')
}
const stamp = `nitro-ui-tgfx@${manifest.version}`
const stampPath = join(dest, '.version')

const current = existsSync(stampPath) ? readFileSync(stampPath, 'utf8').trim() : ''
if (current === stamp && existsSync(join(dest, 'ios', 'libtgfx.xcframework', 'Info.plist'))) {
  process.exit(0)
}

const copies: [string, string][] = [
  ['core/ios/libs/libtgfx.xcframework', 'ios/libtgfx.xcframework'],
  ['core/android/libs/arm64-v8a/libtgfx.a', 'android/arm64-v8a/libtgfx.a'],
  ['core/android/libs/x86_64/libtgfx.a', 'android/x86_64/libtgfx.a'],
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
