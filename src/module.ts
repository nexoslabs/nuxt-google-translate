import { defineNuxtModule, addComponent, addImports, addPlugin, createResolver } from '@nuxt/kit'
import type { Nuxt } from '@nuxt/schema'
import { defu } from 'defu'

/**
 * Configuration for the Nuxt Google Translate module.
 *
 * Set these options under `googleTranslate` in `nuxt.config.ts`.
 *
 * @example
 * ```ts
 * export default defineNuxtConfig({
 *   modules: ['nuxt-google-translate'],
 *   googleTranslate: {
 *     defaultLanguage: 'en',
 *     supportedLanguages: ['en', 'fr', 'ja'],
 *   },
 * })
 * ```
 */
export interface ModuleOptions {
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

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'nuxt-google-translate',
    configKey: 'googleTranslate',
    compatibility: {
      nuxt: '>=3.0.0',
    },
  },
  // Default configuration options
  defaults: {
    defaultLanguage: 'en',
    supportedLanguages: ['en'],
    pageLanguage: '',
    includedLanguages: [],
    excludedLanguages: [],
    languages: {},
    default: 'page',
    system: true,
    multilanguagePage: false,
    layout: 'VERTICAL',
    storageKey: 'NUXT_GOOGLE_TRANSLATE',
    loadTimeout: 30000,
    pollInterval: 50,
    syncDir: true,
  },
  setup(options, nuxt: Nuxt) {
    const { resolve } = createResolver(import.meta.url || __filename)

    options.supportedLanguages = Array.from(new Set(options.supportedLanguages || []))
    if (!options.supportedLanguages.includes(options.defaultLanguage)) {
      options.supportedLanguages.unshift(options.defaultLanguage)
    }

    // Register the GoogleTranslate component
    addComponent({
      name: 'GoogleTranslate',
      filePath: resolve('./runtime/components/GoogleTranslate.vue'),
    })
    addComponent({
      name: 'LanguageSelector',
      filePath: resolve('./runtime/components/LanguageSelector.vue'),
    })

    // Register the useGoogleTranslate composable
    addImports({
      name: 'useGoogleTranslate',
      as: 'useGoogleTranslate',
      from: resolve('./runtime/composables/useGoogleTranslate'),
    })

    // Add the Google Translate plugin
    addPlugin({
      src: resolve('./runtime/plugins/translate'),
      mode: 'client', // or 'server' if needed
    })

    // Provide runtime configuration
    nuxt.options.runtimeConfig.public.googleTranslate = defu(nuxt.options.runtimeConfig.public.googleTranslate, {
      ...options,
    })

    // Log initialization information
    console.info(
      `\x1B[32m[nuxt-google-translate] Successfully initialized!\x1B[0m\n`
      + `\x1B[36m- Default Language: \x1B[33m${options.defaultLanguage}\x1B[0m\n`
      + `\x1B[36m- Supported Languages: \x1B[33m${options.supportedLanguages.length}\x1B[0m`,
    )
  },
})
