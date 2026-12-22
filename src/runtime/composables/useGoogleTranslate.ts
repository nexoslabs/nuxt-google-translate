import { computed } from 'vue'
import { useNuxtApp } from '#app'
import type { ChangeDetail } from '../types'

/**
 * Access the Google Translate state and controls from a Vue setup context.
 *
 * State values are computed refs. The returned `on` method subscribes to
 * language changes and returns an unsubscribe function.
 *
 * @example
 * ```ts
 * const { activeLanguage, setLanguage, on } = useGoogleTranslate()
 * setLanguage('fr')
 * const unsubscribe = on((change) => console.log(change.newLanguage))
 * ```
 *
 * @returns Reactive translation state and language selection methods.
 */
export function useGoogleTranslate() {
  // Access the Nuxt app instance to get the injected $googleTranslate object
  const { $googleTranslate } = useNuxtApp()

  // Check if the plugin is properly injected
  if (!$googleTranslate) {
    return {
      activeLanguage: computed(() => 'en'), // Default to English
      supportedLanguages: computed(() => ['en'] as readonly string[]), // Default fallback
      setLanguage: (_lang: string) => false,
      changeLanguage: (_lang: string) => false,
      pageLanguage: () => false,
      systemLanguage: () => false,
      isLoaded: computed(() => false),
      error: computed(() => 'Google Translate plugin not available.' as string | null),
      current: computed(() => 'page'),
      languageNames: computed<Record<string, string>>(() => ({ en: 'English' })),
      systemSupported: computed(() => false),
      on: (_fn: (detail: ChangeDetail) => void) => () => {},
      retry: async () => {},
      destroy: () => {},
    }
  }

  return {
    /**
     * Ref containing the currently active language
     * @type {ComputedRef<string>}
     */
    activeLanguage: computed(() => $googleTranslate.activeLanguage.value),
    supportedLanguages: computed(() => $googleTranslate.supportedLanguages.value),

    /**
     * Function to set the active language
     * @param {string} lang - The language code to set
     */
    setLanguage: (lang: string) => $googleTranslate.setLanguage(lang),
    changeLanguage: (lang: string) => $googleTranslate.changeLanguage(lang),
    pageLanguage: () => $googleTranslate.pageLanguage(),
    systemLanguage: () => $googleTranslate.systemLanguage(),

    /**
     * Ref indicating whether the Google Translate script has been loaded
     * @type {ComputedRef<boolean>}
     */
    isLoaded: computed(() => $googleTranslate.isLoaded.value),
    error: computed(() => $googleTranslate.error.value),
    current: computed(() => $googleTranslate.current.value),
    languageNames: computed(() => $googleTranslate.languageNames.value),
    systemSupported: computed(() => $googleTranslate.systemSupported.value),
    on: (fn: (detail: ChangeDetail) => void) => $googleTranslate.on(fn),
    retry: () => $googleTranslate.retry(),
    destroy: () => $googleTranslate.destroy(),
  }
}
