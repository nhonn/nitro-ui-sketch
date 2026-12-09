---
title: Contributing
description: Set up the repo, run the checks and work on the docs.
---

Bug reports, fixes and documentation improvements are welcome. Report a bug with the [bug template](https://github.com/nhonn/nitro-ui-sketch/issues/new/choose).

## Set up

You need [Bun](https://bun.sh) 1.4.4 or newer. iOS work needs Xcode 27; Android work needs the Android SDK and NDK that NitroUI requires.

```bash
bun install          # links the workspace, copies tgfx into vendor/ and prepares the example
bun run specs        # regenerates nitrogen/generated after a spec change
```

| Path                                   | Contents                                                       |
| -------------------------------------- | -------------------------------------------------------------- |
| `packages/nitro-ui-sketch/src`         | The TypeScript API, the components and the `*.nitro.ts` specs. |
| `packages/nitro-ui-sketch/cpp`         | The shared C++ ink engine and the hybrid objects.              |
| `packages/nitro-ui-sketch/ios`, `objc` | The iOS views (Swift) and the Metal canvas view.               |
| `packages/nitro-ui-sketch/android`     | The Android views (Kotlin) and the JNI bridge.                 |
| `example`                              | A NitroUI app that calls the API, and the native tests.        |
| `website`                              | This documentation site.                                       |

After changing a `*.nitro.ts` spec or a type it imports, regenerate the bindings with `bun run specs`. Never edit `nitrogen/generated`.

## Checks

CI runs these on every pull request:

```bash
bun run lint
bun run format:check   # `bun run format` fixes formatting
bun run typecheck
bun run test           # TypeScript unit tests
bun run test:cpp       # host C++ tests of the ink engine (clang++)
```

## Tests

Native behaviour is covered by [nitro-ui-harness](https://www.npmjs.com/package/nitro-ui-harness) tests in `example/__tests__`, which run inside the example app:

```bash
bun run test:ios --device "<simulator name or UDID>"
bun run test:android --device <adb-serial>
```

Name tests that only apply to one platform `*.ios.harness.ts` or `*.android.harness.ts`.

## Pull requests

- Keep the Swift and Kotlin implementations in step. If a behaviour differs between platforms, document it.
- Add an entry under `## [Unreleased]` in `packages/nitro-ui-sketch/CHANGELOG.md` for user-visible changes.
- Add or update harness tests for native behaviour.

## Documentation site

The site lives in `website/`, a standalone [Astro Starlight](https://starlight.astro.build) project outside the Bun workspace.

```bash
cd website
bun install
bun run dev          # dev server with live reload
bun run build        # production build into dist/; broken links fail it
bun run check        # type-check the site
```

The [changelog page](/docs/resources/changelog) renders `packages/nitro-ui-sketch/CHANGELOG.md` directly, so release notes need no second copy.
