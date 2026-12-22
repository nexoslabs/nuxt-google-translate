import type { Ref } from 'vue'

/**
 * Runtime configuration options for the Nuxt Google Translate module.
 *
 * These options are available under `runtimeConfig.public.googleTranslate`.
 */
export interface GoogleTranslateOptions {
  /** Fallback source language; always included in `supportedLanguages`. @default 'en' */
  defaultLanguage: string
  /** Target language codes offered by the selector. `defaultLanguage` is added automatically. @default ['en'] */
  supportedLanguages: string[]
  /** Source language to restore to. Defaults to `defaultLanguage`. */
  pageLanguage?: string
  /** Non-empty target language list; otherwise `supportedLanguages` is used. */
  includedLanguages?: string[]
  /** Language codes removed from the selector. */
  excludedLanguages?: string[]
  /** Additional or replacement labels keyed by language code. */
  languages?: Record<string, string>
  /** Initial/persisted selection: `'page'`, `'system'`, or a language code. @default 'page' */
  default?: string
  /** Allow `'system'` to select the browser language when it is supported. @default true */
  system?: boolean
  /** Tell Google the page contains more than one source language. @default false */
  multilanguagePage?: boolean
  /** Layout passed to Google Translate Element. @default 'VERTICAL' */
  layout?: 'VERTICAL' | 'SIMPLE'
  /** `localStorage` key used to persist the selection. @default 'NUXT_GOOGLE_TRANSLATE' */
  storageKey?: string
  /** Maximum time to wait for Google's script and language selector, in milliseconds. @default 30000 */
  loadTimeout?: number
  /** Interval for checking whether Google's language selector is ready, in milliseconds. @default 50 */
  pollInterval?: number
  /** Synchronize `<html dir>` with Google's translated text direction. @default true */
  syncDir?: boolean
}

/** Options passed to Google's `TranslateElement` constructor. */
export interface GoogleTranslateConfig {
  /** Source language code of the page. */
  pageLanguage: string
  /** Comma-separated target language codes displayed by Google. */
  includedLanguages?: string
  /** Google Translate Element layout identifier. */
  layout: string
  /** Whether Google's automatic display behavior is enabled. */
  autoDisplay: boolean
  /** Whether the page contains more than one source language. */
  multilanguagePage?: boolean
}

/** Language change notification emitted by the client plugin. */
export interface ChangeDetail {
  /** Language code active before the change. */
  oldLanguage: string
  /** Selection mode or code active before the change. */
  oldCurrent: string
  /** Language code active after the change. */
  newLanguage: string
  /** Selection mode or code active after the change. */
  newCurrent: string
}

/**
 * Reactive API provided by the client plugin and exposed by `useGoogleTranslate()`.
 *
 * State members are readonly refs. Language-changing methods return `false` if
 * the requested change cannot be applied immediately.
 */
export interface GoogleTranslatePlugin {
  /** Currently active language code. */
  activeLanguage: Readonly<Ref<string>>
  /** Codes offered by the selector. */
  supportedLanguages: Readonly<Ref<readonly string[]>>
  /** True once Google's select is ready. */
  isLoaded: Readonly<Ref<boolean>>
  /** Last load error, if any. */
  error: Readonly<Ref<string | null>>
  /** Selection mode: 'page', 'system' or a language code. */
  current: Readonly<Ref<string>>
  /** Code → label map for all known languages. */
  languageNames: Readonly<Ref<Record<string, string>>>
  /** Whether the browser language can be used as a target. */
  systemSupported: Readonly<Ref<boolean>>
  /** Change language; 'page' and 'system' are supported. */
  setLanguage: (lang: string) => boolean
  /** Alias of setLanguage. */
  changeLanguage: (lang: string) => boolean
  /** Reset to the original page language. */
  pageLanguage: () => boolean
  /** Switch to the browser language. */
  systemLanguage: () => boolean
  /**
   * Subscribe to language changes.
   * @returns A function that removes this listener.
   */
  on: (fn: (detail: ChangeDetail) => void) => () => void
  /** Retry loading the Google Translate script after a failure. */
  retry: () => Promise<void>
  /** Stop observers and remove the injected Google Translate widget. */
  destroy: () => void
}

declare module '@nuxt/schema' {
  interface RuntimeConfig {
    googleTranslate?: GoogleTranslateOptions
  }
  interface PublicRuntimeConfig {
    googleTranslate?: GoogleTranslateOptions
  }
}

declare module '#app' {
  interface NuxtApp {
    $googleTranslate: GoogleTranslatePlugin
  }
}
