/**
 * Framework-agnostic wrapper around Google Translate Element.
 *
 * singleton lazy loader with timeout, scoped polling of `select.goog-te-combo`,
 * localStorage persistence with `googtrans` cleanup, `page`/`system` modes,
 * RTL direction sync, change events and explicit destroy().
 */

export interface LanguageMap {
  [code: string]: string
}

/** The 133-code catalogue used by the reference implementation. */
export const LANGUAGES: LanguageMap = {
  'af': 'Afrikaans', 'sq': 'Albanian', 'am': 'Amharic', 'ar': 'Arabic', 'hy': 'Armenian',
  'as': 'Assamese', 'ay': 'Aymara', 'az': 'Azerbaijani', 'bm': 'Bambara', 'eu': 'Basque',
  'be': 'Belarusian', 'bn': 'Bengali', 'bho': 'Bhojpuri', 'bs': 'Bosnian', 'bg': 'Bulgarian',
  'ca': 'Catalan', 'ceb': 'Cebuano', 'ny': 'Chichewa', 'zh-CN': 'Chinese (Simplified)',
  'zh-TW': 'Chinese (Traditional)', 'co': 'Corsican', 'hr': 'Croatian', 'cs': 'Czech',
  'da': 'Danish', 'dv': 'Dhivehi', 'doi': 'Dogri', 'nl': 'Dutch', 'en': 'English',
  'eo': 'Esperanto', 'et': 'Estonian', 'ee': 'Ewe', 'tl': 'Filipino', 'fi': 'Finnish',
  'fr': 'French', 'fy': 'Frisian', 'gl': 'Galician', 'ka': 'Georgian', 'de': 'German',
  'el': 'Greek', 'gn': 'Guarani', 'gu': 'Gujarati', 'ht': 'Haitian Creole', 'ha': 'Hausa',
  'haw': 'Hawaiian', 'iw': 'Hebrew', 'hi': 'Hindi', 'hmn': 'Hmong', 'hu': 'Hungarian',
  'is': 'Icelandic', 'ig': 'Igbo', 'ilo': 'Ilocano', 'id': 'Indonesian', 'ga': 'Irish Gaelic',
  'it': 'Italian', 'ja': 'Japanese', 'jw': 'Javanese', 'kn': 'Kannada', 'kk': 'Kazakh',
  'km': 'Khmer', 'rw': 'Kinyarwanda', 'gom': 'Konkani', 'ko': 'Korean', 'kri': 'Krio',
  'ku': 'Kurdish (Kurmanji)', 'ckb': 'Kurdish (Sorani)', 'ky': 'Kyrgyz', 'lo': 'Lao',
  'la': 'Latin', 'lv': 'Latvian', 'ln': 'Lingala', 'lt': 'Lithuanian', 'lg': 'Luganda',
  'lb': 'Luxembourgish', 'mk': 'Macedonian', 'mai': 'Maithili', 'mg': 'Malagasy',
  'ms': 'Malay', 'ml': 'Malayalam', 'mt': 'Maltese', 'mi': 'Maori', 'mr': 'Marathi',
  'mni-Mtei': 'Meiteilon (Manipuri)', 'lus': 'Mizo', 'mn': 'Mongolian',
  'my': 'Myanmar (Burmese)', 'ne': 'Nepali', 'no': 'Norwegian', 'or': 'Odia (Oriya)',
  'om': 'Oromo', 'ps': 'Pashto', 'fa': 'Persian', 'pl': 'Polish', 'pt': 'Portuguese',
  'pa': 'Punjabi', 'qu': 'Quechua', 'ro': 'Romanian', 'ru': 'Russian', 'sm': 'Samoan',
  'sa': 'Sanskrit', 'gd': 'Scots Gaelic', 'nso': 'Sepedi', 'sr': 'Serbian', 'st': 'Sesotho',
  'sn': 'Shona', 'sd': 'Sindhi', 'si': 'Sinhala', 'sk': 'Slovak', 'sl': 'Slovenian',
  'so': 'Somali', 'es': 'Spanish', 'su': 'Sundanese', 'sw': 'Swahili', 'sv': 'Swedish',
  'tg': 'Tajik', 'ta': 'Tamil', 'tt': 'Tatar', 'te': 'Telugu', 'th': 'Thai', 'ti': 'Tigrinya',
  'ts': 'Tsonga', 'tr': 'Turkish', 'tk': 'Turkmen', 'ak': 'Twi', 'uk': 'Ukrainian',
  'ur': 'Urdu', 'ug': 'Uyghur', 'uz': 'Uzbek', 'vi': 'Vietnamese', 'cy': 'Welsh',
  'xh': 'Xhosa', 'yi': 'Yiddish', 'yo': 'Yoruba', 'zu': 'Zulu',
}

/** Extra aliases seen in the playground that Google also accepts. */
const EXTRA_LANGUAGES: LanguageMap = {
  'ab': 'Abkhaz', 'ace': 'Acehnese', 'ach': 'Acholi', 'alz': 'Alur', 'awa': 'Awadhi',
  'ban': 'Balinese', 'ba': 'Bashkir', 'btx': 'Batak Karo', 'bts': 'Batak Simalungun',
  'bbc': 'Batak Toba', 'bem': 'Bemba', 'bew': 'Betawi', 'bik': 'Bikol', 'br': 'Breton',
  'bua': 'Buryat', 'yue': 'Cantonese', 'cv': 'Chuvash', 'crh': 'Crimean Tatar',
  'din': 'Dinka', 'dov': 'Dombe', 'dz': 'Dzongkha', 'fj': 'Fijian', 'fil': 'Filipino (Tagalog)',
  'fr-FR': 'French (French)', 'fr-CA': 'French (Canadian)', 'ff': 'Fulfulde',
  'gaa': 'Ga', 'he': 'Hebrew', 'hil': 'Hiligaynon', 'pam': 'Kapampangan',
}

export interface GoogleTranslateOptions {
  /** Language of the original page. Defaults to `<html lang>`. */
  pageLanguage?: string
  /** Only these codes are offered. Empty means "all languages returned by Google". */
  includedLanguages?: string[]
  excludedLanguages?: string[]
  /** Extra or overridden human-readable labels. */
  languages?: LanguageMap
  /** Persisted selection: 'page', 'system' or a language code. */
  default?: string
  system?: boolean
  multilanguagePage?: boolean
  layout?: 'VERTICAL' | 'SIMPLE'
  storageKey?: string
  callbackName?: string
  containerId?: string
  elementId?: string
  scriptUrl?: string
  loadTimeout?: number
  pollInterval?: number
  syncDir?: boolean
  onToast?: (label: string) => void
}

export interface TranslateState {
  code: string | null
  name: string | null
  supported: boolean
  enabled: boolean
}

export interface ChangeDetail {
  oldLanguage: string
  oldCurrent: string
  newLanguage: string
  newCurrent: string
}

export interface TranslateApi {
  languages: LanguageMap
  system: TranslateState
  page: { code: string, name: string | null }
  selected: LanguageMap
  included: string[]
  excluded: string[]
  current: string
  language: string
  select: HTMLSelectElement
  instance: unknown
  update: (code: string) => boolean
  pageLanguage: () => boolean
  systemLanguage: () => boolean
  changeLanguage: (code: string) => boolean
  on: (event: 'change', fn: (detail: ChangeDetail) => void) => TranslateApi
  off: (event: 'change', fn: (detail: ChangeDetail) => void) => TranslateApi
  destroy: () => void
}

interface GoogleTranslateInstance {
  TranslateElement: new (config: Record<string, unknown>, elementId: string) => unknown
}

interface GoogleTranslateWindow extends Window {
  google?: { translate?: { TranslateElement: GoogleTranslateInstance['TranslateElement'] & { InlineLayout: Record<string, string> } } }
  [key: string]: unknown
}

interface LoadedTranslate {
  wrapper: HTMLDivElement
  element: HTMLDivElement
  select: HTMLSelectElement
  instance: unknown
  languages: LanguageMap
}

const DEFAULTS: Required<Omit<GoogleTranslateOptions, 'languages' | 'onToast'>> = {
  pageLanguage: '',
  includedLanguages: [],
  excludedLanguages: [],
  default: 'page',
  system: true,
  multilanguagePage: false,
  layout: 'VERTICAL',
  storageKey: 'NUXT_GOOGLE_TRANSLATE',
  callbackName: '__nuxtGoogleTranslateLoaded__',
  containerId: '__nuxt_google_translator_container',
  elementId: '__nuxt_google_translator_element',
  scriptUrl: 'https://translate.google.com/translate_a/element.js',
  loadTimeout: 30000,
  pollInterval: 50,
  syncDir: true,
}

const isStr = (value: unknown): value is string => typeof value === 'string'

const sorted = (names: LanguageMap): LanguageMap =>
  Object.keys(names)
    .sort((a, b) => String(names[a]).localeCompare(String(names[b])))
    .reduce<LanguageMap>((acc, code) => {
      const name = names[code]
      if (name !== undefined) acc[code] = name
      return acc
    }, {})

const normalizeCode = (value: string, names: LanguageMap): string =>
  value.includes('-') && value in names ? value : value.toLowerCase()

function clearCookie(name: string, doc: Document) {
  const expires = 'path=/;max-age=0'
  doc.cookie = `${name}=;${expires}`
  doc.cookie = `${name}=;${expires};domain=${window.location.hostname}`
}

let loader: Promise<LoadedTranslate> | null = null

function ensureLoader(opts: Required<Omit<GoogleTranslateOptions, 'languages' | 'onToast'>>): Promise<LoadedTranslate> {
  if (loader) return loader

  const rejectAndReset = (reject: (reason?: unknown) => void, error: Error) => {
    resetLoader()
    reject(error)
  }

  loader = new Promise<LoadedTranslate>((resolve, reject) => {
    const win = window as unknown as GoogleTranslateWindow
    const doc = document
    const timer = setTimeout(
      () => rejectAndReset(reject, new Error('Google Translate timed out. Check your network or ad blocker.')),
      opts.loadTimeout,
    )

    win[opts.callbackName] = () => {
      const TranslateElement = win.google?.translate?.TranslateElement
      if (!TranslateElement) {
        clearTimeout(timer)
        rejectAndReset(reject, new Error('Google Translate API was not available.'))
        return
      }

      const wrapper = doc.createElement('div')
      wrapper.id = opts.containerId
      wrapper.className = 'notranslate'
      // Keep Google's widget measurable but offscreen; `display:none` breaks it.
      Object.assign(wrapper.style, {
        position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden',
      })
      doc.body.appendChild(wrapper)

      const element = doc.createElement('div')
      element.id = opts.elementId
      wrapper.appendChild(element)

      const layout = opts.layout === 'SIMPLE' ? TranslateElement.InlineLayout.SIMPLE : TranslateElement.InlineLayout.VERTICAL
      const instance = new TranslateElement({ multilanguagePage: opts.multilanguagePage, layout }, opts.elementId)

      const poll = setInterval(() => {
        const select = element.querySelector('select.goog-te-combo') as HTMLSelectElement | null
        if (!select || !select.options.length) return

        clearInterval(poll)
        clearTimeout(timer)

        const languages: LanguageMap = {}
        for (const option of Array.from(select.options)) {
          const code = option.value.trim()
          const name = (option.textContent || '').trim()
          if (code && name) languages[code] = name
        }
        resolve({ wrapper, element, select, instance, languages })
      }, opts.pollInterval)
    }

    const script = doc.createElement('script')
    script.src = `${opts.scriptUrl}?cb=${opts.callbackName}`
    script.async = true
    script.onerror = () => {
      clearTimeout(timer)
      rejectAndReset(reject, new Error('Failed to load Google Translate script.'))
    }
    doc.head.appendChild(script)
  })

  return loader
}

/** Reset the singleton loader (used by destroy() so a later create() can retry). */
function resetLoader() {
  loader = null
}

/** Create a translator instance. Resolves once Google's real select is ready. */
export async function createGoogleTranslate(options: GoogleTranslateOptions = {}): Promise<TranslateApi> {
  const opts: Required<Omit<GoogleTranslateOptions, 'languages' | 'onToast'>> = {
    ...DEFAULTS,
    ...options,
    includedLanguages: options.includedLanguages || [],
    excludedLanguages: options.excludedLanguages || [],
  }
  const onToast = options.onToast || null

  clearCookie('googtrans', document)

  const names = sorted({ ...LANGUAGES, ...EXTRA_LANGUAGES, ...(options.languages || {}) })
  const requested = isStr(opts.pageLanguage) && names[opts.pageLanguage]
    ? opts.pageLanguage
    : document.documentElement.lang || null
  const pageCode = isStr(requested) && names[requested] ? requested : 'en'

  const nav = navigator as Navigator & { userLanguage?: string }
  const rawSystem = (nav.languages || [nav.language || nav.userLanguage])[0] || ''
  const systemCode = rawSystem ? normalizeCode(rawSystem.trim(), names) : null
  const system: TranslateState = {
    code: systemCode && names[systemCode] ? systemCode : null,
    name: systemCode && names[systemCode] ? names[systemCode] : null,
    supported: !!systemCode && !!names[systemCode],
    enabled: opts.system !== false,
  }
  const page = { code: pageCode, name: names[pageCode] || null }

  const included = Array.isArray(opts.includedLanguages)
    ? opts.includedLanguages.filter(isStr).filter(code => names[code]).sort()
    : []
  const excluded = Array.isArray(opts.excludedLanguages)
    ? opts.excludedLanguages.filter(isStr).filter(code => names[code]).sort()
    : []

  const selected = Object.keys(names)
    .filter((code) => {
      if (excluded.includes(code) || !names[code]) return false
      if (code === pageCode || (system.enabled && system.supported && code === system.code)) return true
      return !included.length || included.includes(code)
    })
    .reduce<LanguageMap>((acc, code) => {
      const name = names[code]
      if (name !== undefined) acc[code] = name
      return acc
    }, {})

  const loaded = await ensureLoader(opts)
  const listeners: Record<string, ((detail: ChangeDetail) => void)[]> = {}
  let current = localStorage.getItem(opts.storageKey) || opts.default
  let language = ''
  let destroyed = false
  let observer: MutationObserver | null = null

  const syncDirection = () => {
    if (!opts.syncDir) return
    const root = document.documentElement
    const original = root.dir || ''
    let dir = original
    if (root.classList.contains('translated-ltr')) dir = 'ltr'
    else if (root.classList.contains('translated-rtl')) dir = 'rtl'
    if (root.dir !== dir) root.dir = dir
  }

  if (opts.syncDir && typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver(syncDirection)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    syncDirection()
  }

  const emit = (detail: ChangeDetail) => {
    (listeners.change || []).forEach(fn => fn(detail))
  }

  const api: TranslateApi = {
    languages: names,
    system,
    page,
    selected,
    included,
    excluded,
    get current() { return current },
    get language() { return language },
    select: loaded.select,
    instance: loaded.instance,

    update(code: string) {
      if (!isStr(code) || destroyed) return false
      const value = normalizeCode(code.trim(), names)
      const oldCurrent = current
      const oldLanguage = language
      const first = oldLanguage === ''

      current = value && (
        (value === 'system' && system.supported && system.enabled)
        || value === 'page'
        || selected[value]
      )
        ? value
        : pageCode
      language = current === 'system'
        ? system.code || pageCode
        : current === 'page'
          ? pageCode
          : current
      localStorage.setItem(opts.storageKey, current)

      const changed = first
        ? language !== pageCode && current !== 'page' && !(current === 'system' && system.code === pageCode)
        : language !== oldLanguage && !(current === 'system' && system.code === oldLanguage)

      if (changed) {
        const fire = () => {
          api.select.value = language
          api.select.dispatchEvent(new Event('change'))
        }
        fire()
        fire() // observed workaround: two events make Google settle on a new pair
        if (onToast) onToast(api.languages[language] || language)
        if (!first) emit({ oldLanguage, oldCurrent, newLanguage: language, newCurrent: current })
      }
      syncDirection()
      return changed
    },

    pageLanguage() { return api.update('page') },
    systemLanguage() { return api.update('system') },
    changeLanguage(code) { return api.update(code) },

    on(event, fn) {
      (listeners[event] ||= []).push(fn)
      return api
    },
    off(event, fn) {
      listeners[event] = (listeners[event] || []).filter(listener => listener !== fn)
      return api
    },

    destroy() {
      if (destroyed) return
      observer?.disconnect()
      api.update('page') // restore original text before removing the container
      destroyed = true
      loaded.wrapper.remove()
      Reflect.deleteProperty(window, opts.callbackName)
      resetLoader()
    },
  }

  api.update(current)
  return api
}
