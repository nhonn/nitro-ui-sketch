// Builds and runs the host C++ unit tests of the ink engine core (no tgfx, no Nitro).
import { $ } from 'bun'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = join(import.meta.dir, '..')
const pkg = join(root, 'packages', 'nitro-ui-sketch')
const sources = [
  ...new Bun.Glob('cpp/sketch/{model,geometry,input}/*.cpp').scanSync({ cwd: pkg }),
  'cpp/sketch/engine/Viewport.cpp',
  ...new Bun.Glob('tests/cpp/*.cpp').scanSync({ cwd: pkg }),
].map((file) => join(pkg, file))
const output = join(tmpdir(), 'nitro-ui-sketch-tests')
const compiler = process.env.CXX ?? 'clang++'

await $`${compiler} -std=c++20 -Wall -Wextra -Werror -fsanitize=address,undefined -I ${join(pkg, 'cpp')} ${sources} -o ${output}`
const run = Bun.spawnSync([output], { stdout: 'inherit', stderr: 'inherit' })
process.exit(run.exitCode)
