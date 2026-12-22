# Changelog

## 1.4.0

### Added

- **runtime:** ship a framework-agnostic Google Translate core (`src/runtime/core/google-translate.ts`): namespaced callback, singleton lazy loader, 30s timeout, scoped polling of `select.goog-te-combo`, 133-language map, `page`/`system` pseudo-codes, RTL sync, change events, and `destroy()`.
  - **Why it matters:** Google's widget is asynchronous and exposes only one stable automation hook. Waiting for the real `<select>` instead of trusting `script.onload` eliminates race conditions; a namespaced callback avoids collisions with other scripts that define `googleTranslateElementInit`.
- **api:** new runtime config options — `pageLanguage`, `includedLanguages`, `excludedLanguages`, `languages`, `default`, `system`, `multilanguagePage`, `layout`, `storageKey`, `loadTimeout`, `pollInterval`, `syncDir`.
  - **Why it matters:** configuration was previously limited to default/supported languages, forcing users to patch source for common cases like excluding languages or disabling RTL sync.
- **api:** `$googleTranslate` / `useGoogleTranslate()` now expose `error`, `current`, `languageNames`, `systemSupported`, `changeLanguage`, `pageLanguage`, `systemLanguage`, `on()`, `retry()` and `destroy()` while preserving the original four keys.
  - **Why it matters:** callers can show an error state, subscribe to changes, restore the original page language, and clean up observers on component unmount instead of silently failing.
- **a11y:** `LanguageSelector` now uses a real button with `aria-expanded`, a listbox with `role="option"`/`aria-selected`, Escape-to-close, and a retry button; the selector is marked `notranslate` so Google never translates its own UI.
  - **Why it matters:** the previous clickable `<div>/<li>` markup was invisible to keyboard and screen-reader users.

### Changed

- **plugin:** stop manually writing the `googtrans` cookie and stop hard-reloading the page when resetting to the default language. The plugin clears stale `googtrans` at boot, persists only the selection mode in `localStorage`, and lets Google's own `change` event own translation state.
  - **Why it matters:** the old code hardcoded `/en/<lang>`, which broke non-English source pages, and `location.reload()` caused a visible flash and lost client state.
- **plugin:** `isLoaded` now becomes `true` only after Google's `<select>` has options; previous code set it immediately after constructing `TranslateElement`.
  - **Why it matters:** UI no longer enables interaction before translation is actually possible.
- **component:** remove 70+ brittle obfuscated Google class selectors (e.g. `VIpgJd-…`) and rely on stable IDs plus offscreen positioning.
  - **Why it matters:** Google changes those generated class names between builds; the old CSS could hide the wrong elements or fail silently after a Google update.
- **i18n:** `LanguageSelector` now shares the module's language catalogue instead of maintaining a second, divergent hardcoded map.
  - **Why it matters:** one source of truth prevents label drift (e.g. `iw` vs `he`, `tl` vs `fil`, missing regional variants).

### Fixed

- **types:** resolved all `vue-tsc` errors — explicit `Record<string, string>` for selector labels, `reject` parameter passed to `rejectAndReset`, `unknown` cast for `Window`, and `instance: unknown` in `TranslateApi`.
  - **Why it matters:** `npm run test:types` now passes with TypeScript 5.9 and Nuxt 4 types.
- **lint:** removed `innerText`, parenthesized mixed `&&`/`||` expressions, and replaced dynamic `delete` with `Reflect.deleteProperty`.
  - **Why it matters:** `npm run lint` passes under the updated `@nuxt/eslint-config`.
- **core:** `destroy()` restores the original page before marking the API destroyed, and failed loader Promises are cleared so `retry()` works.
  - **Why it matters:** teardown actually resets the page and a blocked network can be retried instead of permanently cached as a rejected Promise.
- **build:** removed duplicate/unordered version sections at the top of this changelog and normalized historical headings; no released versions were rewritten.
- **styles:** fixed `width: 18x` typo in the selector icon.

### Documentation

- Updated the playground docs (`DocsSection.vue`) with the new config options, component usage, and composable/event/retry examples.
- Replaced the playground's fake package-manager switcher with a real live translation demo (`DemoSection.vue`) and upgraded `StatusSection.vue` to show real load state, errors, selection mode, and change events.
- Updated `README.md` with configuration and composable examples.
  - **Why it matters:** the demo now exercises the actual plugin contract instead of simulating translation.

### Chore

- Updated playground dependencies to match the root Nuxt 4 / lucide-vue-next versions.
- Removed pnpm-only keys (`shamefully-hoist`, `strict-peer-dependencies`) from `.npmrc` to silence npm's unknown-config warnings.

### Migration notes

- Existing configs using only `defaultLanguage` and `supportedLanguages` need no changes.
- If you called `setLanguage()` before load, the request is now remembered as the desired mode; previously it was dropped with a warning.
- `defaultLanguage` remains the reset target; pass `pageLanguage` explicitly if the source page language differs from your UI default.

## v1.3.8

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.3.5...v1.3.8)

### 🩹 Fixes

- Broken links ([381b458](https://github.com/nexoslabs/nuxt-google-translate/commit/381b458))

### 🏡 Chore

- **release:** V1.3.4 ([88e2094](https://github.com/nexoslabs/nuxt-google-translate/commit/88e2094))
- **release:** V1.3.5 ([0b204d2](https://github.com/nexoslabs/nuxt-google-translate/commit/0b204d2))
- Resolve dependency issue ([68bbc57](https://github.com/nexoslabs/nuxt-google-translate/commit/68bbc57))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](https://github.com/nexoscreator))

## v1.3.5

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.3.4...v1.3.5)

## v1.3.4

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.3.1...v1.3.4)

### 🩹 Fixes

- Improve language switching and cookie handling for Google Translate ([9338c7d](https://github.com/nexoslabs/nuxt-google-translate/commit/9338c7d))

### 🏡 Chore

- **release:** V1.3.2 ([f4c43a6](https://github.com/nexoslabs/nuxt-google-translate/commit/f4c43a6))
- **release:** V1.3.3 ([fc60d97](https://github.com/nexoslabs/nuxt-google-translate/commit/fc60d97))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))

## v1.3.3

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.3.2...v1.3.3)

## v1.3.2

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.3.1...v1.3.2)

### 🩹 Fixes

- Improve language switching and cookie handling for Google Translate ([9338c7d](https://github.com/nexoslabs/nuxt-google-translate/commit/9338c7d))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))

## v1.3.1

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.3.0...v1.3.1)

### 🩹 Fixes

- **translation:** Restore original content when switching back to default language ([109a8a2](https://github.com/nexoslabs/nuxt-google-translate/commit/109a8a2))

### 🏡 Chore

- **release:** V1.3.0 ([79838c0](https://github.com/nexoslabs/nuxt-google-translate/commit/79838c0))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))

## v1.3.0

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.2.0...v1.3.0)

### 🚀 Enhancements

- **translate:** Sync active language with googtrans cookie ([7e4da5b](https://github.com/nexoslabs/nuxt-google-translate/commit/7e4da5b))

### 💅 Refactors

- Community guide ([b748d87](https://github.com/nexoslabs/nuxt-google-translate/commit/b748d87))

### 📖 Documentation

- Update README.md ([e0e0329](https://github.com/nexoslabs/nuxt-google-translate/commit/e0e0329))
- Update yt link ([9c412ff](https://github.com/nexoslabs/nuxt-google-translate/commit/9c412ff))

### 🏡 Chore

- Update dependencies ([b2f5b5f](https://github.com/nexoslabs/nuxt-google-translate/commit/b2f5b5f))
- **release:** V1.1.0 ([d748a58](https://github.com/nexoslabs/nuxt-google-translate/commit/d748a58))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))
- Unknown <nexoscreator@gmail.com>
- Nexos Creator ([@nexoscreator](http://github.com/nexoscreator))

## v1.1.0

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.2.0...v1.1.0)

### 🚀 Enhancements

- **translate:** Sync active language with googtrans cookie ([7e4da5b](https://github.com/nexoslabs/nuxt-google-translate/commit/7e4da5b))

### 💅 Refactors

- Community guide ([b748d87](https://github.com/nexoslabs/nuxt-google-translate/commit/b748d87))

### 📖 Documentation

- Update README.md ([e0e0329](https://github.com/nexoslabs/nuxt-google-translate/commit/e0e0329))
- Update yt link ([9c412ff](https://github.com/nexoslabs/nuxt-google-translate/commit/9c412ff))

### 🏡 Chore

- Update dependencies ([b2f5b5f](https://github.com/nexoslabs/nuxt-google-translate/commit/b2f5b5f))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))
- Unknown <nexoscreator@gmail.com>
- Nexos Creator ([@nexoscreator](http://github.com/nexoscreator))

## v1.0.1

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.9.1...v1.0.1)

### 📖 Documentation

- Update CHANGELOG.md for PR #1 ([#1](https://github.com/nexoslabs/nuxt-google-translate/issues/1))
- Update CHANGELOG.md for PR #2 ([#2](https://github.com/nexoslabs/nuxt-google-translate/issues/2))
- Update CHANGELOG.md for PR #3 ([#3](https://github.com/nexoslabs/nuxt-google-translate/issues/3))
- Update CHANGELOG.md for PR #6 ([#6](https://github.com/nexoslabs/nuxt-google-translate/issues/6))
- Update CHANGELOG.md for PR #7 ([#7](https://github.com/nexoslabs/nuxt-google-translate/issues/7))
- Update CHANGELOG.md for PR #8 ([#8](https://github.com/nexoslabs/nuxt-google-translate/issues/8))
- Update CHANGELOG.md for PR #8 ([#8](https://github.com/nexoslabs/nuxt-google-translate/issues/8))

### 🏡 Chore

- Remove redundant dependency installation step from deployment workflow ([edde6bb](https://github.com/nexoslabs/nuxt-google-translate/commit/edde6bb))

### ❤️ Contributors

- Nexos Creator ([@nexoscreator](http://github.com/nexoscreator))

## v0.9.1

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v1.1.0...v0.9.1)

## v1.1.0

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.6.8...v1.1.0)

### 🚀 Enhancements

- Improve translation handling and language support ([c2a30a5](https://github.com/nexoslabs/nuxt-google-translate/commit/c2a30a5))
- **LanguageSelector:** Enhance UI/UX for better language switching ([b9e4d85](https://github.com/nexoslabs/nuxt-google-translate/commit/b9e4d85))

### 💅 Refactors

- Move unused styles directory ([94393c5](https://github.com/nexoslabs/nuxt-google-translate/commit/94393c5))
- Optimize composable logic for better performance ([3fd54a5](https://github.com/nexoslabs/nuxt-google-translate/commit/3fd54a5))
- **GoogleTranslate:** Clean up code and improve readability ([9b65924](https://github.com/nexoslabs/nuxt-google-translate/commit/9b65924))

### 🏡 Chore

- **plugin:** Rename google-translate plugin to translate for better clarity ([5efccf3](https://github.com/nexoslabs/nuxt-google-translate/commit/5efccf3))
- **release:** V1.0.0 - stable release ([26e06b9](https://github.com/nexoslabs/nuxt-google-translate/commit/26e06b9))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))

## v0.6.8

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.6.2...v0.6.8)

### 🚀 Enhancements

- Improved ui/ux ([643e376](https://github.com/nexoslabs/nuxt-google-translate/commit/643e376))
- **nuxt.config:** Add lucide-vue-next to nitro externals ([0cf65e8](https://github.com/nexoslabs/nuxt-google-translate/commit/0cf65e8))

### 🩹 Fixes

- Ci workflow ([ee3a03a](https://github.com/nexoslabs/nuxt-google-translate/commit/ee3a03a))
- Ci workflow" ([7a00e6f](https://github.com/nexoslabs/nuxt-google-translate/commit/7a00e6f))
- **build:** Resolve vite rollup error for 'lucide-vue-next' ([b1bc701](https://github.com/nexoslabs/nuxt-google-translate/commit/b1bc701))
- **useRouter:** Injection Not Found ([4b63869](https://github.com/nexoslabs/nuxt-google-translate/commit/4b63869))
- **DemoSection:** Remove dependency on Google Translate and set default language ([9b2331f](https://github.com/nexoslabs/nuxt-google-translate/commit/9b2331f))

### 💅 Refactors

- Update deployment workflow and remove Google Translate styles ([efdee6e](https://github.com/nexoslabs/nuxt-google-translate/commit/efdee6e))
- Update styling and improve layout across components ([c0a79c7](https://github.com/nexoslabs/nuxt-google-translate/commit/c0a79c7))

### 🏡 Chore

- Update v ([c734b1a](https://github.com/nexoslabs/nuxt-google-translate/commit/c734b1a))
- Update package version to 0.6.7 and enhance Google Translate integration ([06ec65f](https://github.com/nexoslabs/nuxt-google-translate/commit/06ec65f))
- Update deployment workflow to improve caching and artifact handling ([20e5329](https://github.com/nexoslabs/nuxt-google-translate/commit/20e5329))

### ❤️ Contributors

- Nexoscreator

## v0.6.2

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.5.1...v0.6.2)

### 🚀 Enhancements

- Add all supported languages ([c48393f](https://github.com/nexoslabs/nuxt-google-translate/commit/c48393f))

### 📖 Documentation

- Improved ([a3a2cd0](https://github.com/nexoslabs/nuxt-google-translate/commit/a3a2cd0))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))

## v0.5.1

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.4.12...v0.5.1)

### 🚀 Enhancements

- Added deploy pages to github ([bd50c53](https://github.com/nexoslabs/nuxt-google-translate/commit/bd50c53))

### 🩹 Fixes

- Workflow nuxi pkg missing ([ef7c414](https://github.com/nexoslabs/nuxt-google-translate/commit/ef7c414))

### 🏡 Chore

- **release:** V0.4.12 ([6e69ac5](https://github.com/nexoslabs/nuxt-google-translate/commit/6e69ac5))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))

## v0.4.12

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.4.11...v0.4.12)

## v0.4.11

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.4.10...v0.4.11)

## v0.4.10

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.4.9...v0.4.10)

## v0.4.9

[compare changes](https://github.com/nexoslabs/nuxt-google-translate/compare/v0.4.8...v0.4.9)

### 🩹 Fixes

- Major warnings ([8f18686](https://github.com/nexoslabs/nuxt-google-translate/commit/8f18686))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))

## v0.4.8

### 🚀 Enhancements

- Init nuxt module starter ([79015f7](https://github.com/your-org/my-module/commit/79015f7))
- Added Google Translate ([52f0925](https://github.com/your-org/my-module/commit/52f0925))
- Improved google translate ([18ff8db](https://github.com/your-org/my-module/commit/18ff8db))
- Ipmroved plugins ([9d7aeea](https://github.com/your-org/my-module/commit/9d7aeea))
- New ui/ ui ([ee63fe5](https://github.com/your-org/my-module/commit/ee63fe5))

### ❤️ Contributors

- Nexoscreator ([@nexoscreator](http://github.com/nexoscreator))
