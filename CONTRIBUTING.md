# Contributing

Thanks for helping improve `nitro-ui-sketch`. Bug reports, fixes and documentation improvements are welcome. Report a bug with the [bug template](https://github.com/nhonn/nitro-ui-sketch/issues/new/choose).

## Set up

You need [Bun](https://bun.sh) 1.4.4 or newer. iOS work needs Xcode 27; Android work needs the Android SDK and NDK that NitroUI requires.

```sh
bun install          # links the workspace, generates bindings and prepares the example
```

| Path                                               | Contents                                                   |
| -------------------------------------------------- | ---------------------------------------------------------- |
| `packages/nitro-ui-sketch/src`                     | The TypeScript API and the `UiSketch.nitro.ts` Nitro spec. |
| `packages/nitro-ui-sketch/ios`                     | The Swift implementation.                                  |
| `packages/nitro-ui-sketch/android/src/main/java/…` | The Kotlin implementation.                                 |
| `example`                                          | A NitroUI app that calls the API, and the native tests.    |

After changing `UiSketch.nitro.ts` or a type it imports, regenerate the bindings with `bun run specs`. Never edit `nitrogen/generated`.

## Checks

CI runs these on every pull request. Run them before you push:

```sh
bun run lint
bun run format:check   # `bun run format` fixes formatting
bun run typecheck
bun run test
```

`bun install` sets up a pre-commit hook (`.githooks/pre-commit`) that runs the lint, format and typecheck checks.

`bun run test` runs the TypeScript unit tests, `src/**/*.test.ts`. Native behaviour is covered by [nitro-ui-harness](https://www.npmjs.com/package/nitro-ui-harness) tests in `example/__tests__`, which run inside the example app:

```sh
bun run test:ios --device "<simulator name or UDID>"
bun run test:android --device <adb-serial>
```

CI builds the example and runs the harness tests on an iOS simulator and an Android emulator. Name tests that only apply to one platform `*.ios.harness.ts` or `*.android.harness.ts`.

## Pull requests

- Keep the Swift and Kotlin implementations in step. If a behaviour differs between platforms, document it in the package README.
- Add an entry under `## [Unreleased]` in [`packages/nitro-ui-sketch/CHANGELOG.md`](packages/nitro-ui-sketch/CHANGELOG.md) for user-visible changes.
- Add or update harness tests for native behaviour.

## Releasing

Maintainers release from `main`:

1. Move the `[Unreleased]` entries in the changelog under a new version heading and update the compare links.
2. Bump `version` in `packages/nitro-ui-sketch/package.json`.
3. Tag the commit `vX.Y.Z`, then run `bun publish` in `packages/nitro-ui-sketch`.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
