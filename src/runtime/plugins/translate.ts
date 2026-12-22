import { computed, readonly, ref } from 'vue'
import type { Ref } from 'vue'
import { defineNuxtPlugin, useRuntimeConfig } from '#app'
import { createGoogleTranslate, LANGUAGES } from '../core/google-translate'
import type { ChangeDetail, TranslateApi } from '../core/google-translate'

/** Runtime configuration passed from `nuxt.config.ts` into the client plugin. */
interface PluginConfig {
  defaultLanguage?: string
  supportedLanguages?: string[]
  pageLanguage?: string
  includedLanguages?: string[]
  excludedLanguages?: string[]
  languages?: Record<string, string>
  default?: string
  system?: boolean
  multilanguagePage?: boolean
  layout?: 'VERTICAL' | 'SIMPLE'
  storageKey?: string
  loadTimeout?: number
  pollInterval?: number
  syncDir?: boolean
}

export interface GoogleTranslatePluginApi {
  activeLanguage: Readonly<Ref<string>>
  supportedLanguages: Readonly<Ref<readonly string[]>>
  isLoaded: Readonly<Ref<boolean>>
  error: Readonly<Ref<string | null>>
  current: Readonly<Ref<string>>
  languageNames: Readonly<Ref<Record<string, string>>>
  systemSupported: Readonly<Ref<boolean>>
  setLanguage: (lang: string) => boolean
  changeLanguage: (lang: string) => boolean
  pageLanguage: () => boolean
  systemLanguage: () => boolean
  on: (fn: (detail: ChangeDetail) => void) => () => void
  retry: () => Promise<void>
  destroy: () => void
}

export default defineNuxtPlugin((nuxtApp) => {
  // Get configuration from Nuxt runtime config
  const config = (useRuntimeConfig().public.googleTranslate || {}) as PluginConfig
  // Initialize state variables
  const defaultLanguage = config.defaultLanguage || 'en'
  const supported = Array.from(new Set([...(config.supportedLanguages || []), defaultLanguage]))
  // Legacy configs treat defaultLanguage as the reset target; an explicit
  // pageLanguage separates "original page" from "default UI language".
  const pageLanguage = config.pageLanguage || defaultLanguage
  const resetToPageByDefault = !config.pageLanguage
  const included = config.includedLanguages?.length
    ? config.includedLanguages
    : config.supportedLanguages?.length ? supported : []

  const activeLanguage = ref(pageLanguage)
  const current = ref(config.default || 'page')
  const isLoaded = ref(false)
  const error = ref<string | null>(null)
  const systemSupported = ref(false)
  const languageNames = ref<Record<string, string>>({ ...LANGUAGES, ...(config.languages || {}) })

  let api: TranslateApi | null = null
  const listeners = new Set<(detail: ChangeDetail) => void>()

  const start = async () => {
    if (api || !import.meta.client) return
    error.value = null

    try {
      api = await createGoogleTranslate({
        pageLanguage,
        includedLanguages: included,
        excludedLanguages: config.excludedLanguages || [],
        languages: config.languages || {},
        default: config.default || 'page',
        system: config.system !== false,
        multilanguagePage: config.multilanguagePage === true,
        layout: config.layout === 'SIMPLE' ? 'SIMPLE' : 'VERTICAL',
        storageKey: config.storageKey || 'NUXT_GOOGLE_TRANSLATE',
        loadTimeout: config.loadTimeout || 30000,
        pollInterval: config.pollInterval || 50,
        syncDir: config.syncDir !== false,
        onToast: label => console.info(`[nuxt-google-translate] Page translated to ${label}.`),
      })

      languageNames.value = { ...api.languages }
      systemSupported.value = api.system.supported && api.system.enabled
      activeLanguage.value = api.language || pageLanguage
      current.value = api.current
      isLoaded.value = true

      api.on('change', (detail) => {
        activeLanguage.value = detail.newLanguage
        current.value = detail.newCurrent
        listeners.forEach(fn => fn(detail))
      })
    }
    catch (err) {
      error.value = err instanceof Error ? err.message : String(err)
      console.warn('[nuxt-google-translate]', error.value)
    }
  }

  const setLanguage = (lang: string) => {
    const mode = resetToPageByDefault && lang === defaultLanguage ? 'page' : lang
    if (!api) {
      // Allow queuing a language before Google finishes loading.
      current.value = mode
      return false
    }
    const changed = api.changeLanguage(mode)
    if (changed || mode === 'page') {
      activeLanguage.value = api.language || pageLanguage
      current.value = api.current
    }
    return changed
  }

  const pluginApi: GoogleTranslatePluginApi = {
    activeLanguage: readonly(activeLanguage),
    supportedLanguages: readonly(computed(() => supported)),
    isLoaded: readonly(isLoaded),
    error: readonly(error),
    current: readonly(current),
    languageNames: readonly(languageNames),
    systemSupported: readonly(systemSupported),
    setLanguage,
    changeLanguage: setLanguage,
    pageLanguage: () => setLanguage('page'),
    systemLanguage: () => setLanguage('system'),
    on: (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    retry: async () => {
      api?.destroy()
      api = null
      isLoaded.value = false
      systemSupported.value = false
      await start()
    },
    destroy: () => {
      api?.destroy()
      api = null
      isLoaded.value = false
      listeners.clear()
    },
  }

  nuxtApp.hook('app:mounted', start)

  return {
    provide: { googleTranslate: pluginApi },
  }
})
