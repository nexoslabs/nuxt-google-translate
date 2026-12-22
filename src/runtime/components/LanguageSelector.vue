<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useGoogleTranslate } from '../composables/useGoogleTranslate'
import { LANGUAGES } from '../core/google-translate'

// Get Google Translate state
const {
  activeLanguage, supportedLanguages, setLanguage, isLoaded,
  error, current, languageNames, retry, systemSupported,
} = useGoogleTranslate()
// Dropdown visibility state
const isOpen = ref(false)
// Selected language state (reactive)
const selectedLanguage = computed(() => activeLanguage.value)
const labels = computed<Record<string, string>>(() => ({ ...LANGUAGES, ...languageNames.value }))

const options = computed(() => {
  const items: { code: string, name: string }[] = [
    { code: 'page', name: labels.value.page || 'Original page' },
  ]
  const sysName = labels.value.system || 'My language'
  if (systemSupported.value || supportedLanguages.value.includes('system') || current.value === 'system') {
    items.push({ code: 'system', name: sysName })
  }
  supportedLanguages.value.forEach((code) => {
    items.push({ code, name: labels.value[code] || code })
  })
  return items
})

const currentLanguageName = computed(() =>
  options.value.find(item => item.code === current.value)?.name
  || labels.value[selectedLanguage.value]
  || selectedLanguage.value,
)

const changeLanguage = (code: string) => {
  setLanguage(code)
  isOpen.value = false
}
// Toggle dropdown visibility
const toggleDropdown = () => {
  if (isLoaded.value) isOpen.value = !isOpen.value
}
// Close dropdown when clicking outside
const closeDropdown = (event: Event) => {
  if (isOpen.value && !(event.target as HTMLElement).closest('.language-selector')) {
    isOpen.value = false
  }
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') isOpen.value = false
}

// Add event listener on mounted & cleanup on unmounted
onMounted(() => {
  document.addEventListener('click', closeDropdown)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', closeDropdown)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div
    class="language-selector notranslate"
    data-nosnippet
  >
    <!-- Loading state: isLoaded is now true only after Google's select is ready -->
    <div
      v-if="!isLoaded"
      class="language-loading"
      role="status"
      aria-live="polite"
    >
      <svg
        class="loading-icon"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <g>
          <path d="M17.201 2H6.8c-1.458 0-2.737.985-2.795 2.404c-.074 1.785 1.182 2.97 2.5 4.083c1.825 1.54 2.737 2.31 2.832 3.284q.023.229 0 .458c-.095.975-1.007 1.744-2.832 3.284c-1.355 1.143-2.578 2.207-2.5 4.083C4.062 21.016 5.34 22 6.799 22H17.2c1.458 0 2.737-.985 2.796-2.404c.046-1.13-.373-2.254-1.262-3.036c-.405-.357-.826-.698-1.24-1.047c-1.824-1.54-2.736-2.31-2.831-3.284a2.3 2.3 0 0 1 0-.458c.095-.975 1.008-1.744 2.832-3.284c1.34-1.131 2.577-2.229 2.5-4.083C19.939 2.984 18.66 2 17.202 2" />
          <path d="M9 21.638c0-.442 0-.663.088-.856a1 1 0 0 1 .046-.09c.107-.183.288-.312.65-.571c1.006-.719 1.51-1.078 2.081-1.116q.135-.009.27 0c.572.038 1.075.397 2.08 1.116c.363.259.544.388.651.571q.026.045.046.09c.088.193.088.414.088.856V22H9z" />
        </g>
      </svg>
      <span>{{ error ? 'Translation unavailable' : 'Loading translator…' }}</span>
      <button
        v-if="error"
        type="button"
        class="retry-button"
        @click="retry()"
      >
        Retry
      </button>
    </div>

    <!-- Language dropdown -->
    <div
      v-else
      class="language-dropdown"
    >
      <button
        type="button"
        class="selected-language"
        :aria-expanded="isOpen"
        aria-haspopup="listbox"
        @click="toggleDropdown"
      >
        <svg
          class="globe-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <g>
            <path d="M5 5.828h2.7m3.3 0H9.5m-1.8 0h1.8m-1.8 0V5m1.8.828c-.316 1.131-.98 2.201-1.736 3.141M5.836 11a19 19 0 0 0 1.928-2.03m0 0c-.385-.453-.925-1.184-1.08-1.515m1.08 1.514l1.157 1.203M13.5 19l.833-2m4.167 2l-.833-2m-3.334 0L16 13l1.667 4m-3.334 0h3.334" />
            <path d="M14 10V8c0-2.828 0-4.243-.879-5.121C12.243 2 10.828 2 8 2s-4.243 0-5.121.879C2 3.757 2 5.172 2 8s0 4.243.879 5.121C3.757 14 5.172 14 8 14h2" />
            <path d="M10 16c0-2.828 0-4.243.879-5.121C11.757 10 13.172 10 16 10s4.243 0 5.121.879C22 11.757 22 13.172 22 16s0 4.243-.879 5.121C20.243 22 18.828 22 16 22s-4.243 0-5.121-.879C10 20.243 10 18.828 10 16m-6 .5c0 1.404 0 2.107.337 2.611a2 2 0 0 0 .552.552C5.393 20 6.096 20 7.5 20M20 7.5c0-1.404 0-2.107-.337-2.611a2 2 0 0 0-.552-.552C18.607 4 17.904 4 16.5 4" />
          </g>
        </svg>
        <span>{{ currentLanguageName }}</span>
        <svg
          class="chevron-icon"
          :class="{ 'chevron-up': isOpen }"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M18 9s-4.419 6-6 6s-6-6-6-6" />
        </svg>
      </button>

      <ul
        v-if="isOpen"
        class="language-options"
        role="listbox"
      >
        <li
          v-for="item in options"
          :key="item.code"
          role="option"
          :aria-selected="item.code === current"
          :class="{ active: item.code === current }"
          @click="changeLanguage(item.code)"
        >
          {{ item.name }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.language-selector {
  position: relative;
  font-family: 'Nunito', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: hsl(155, 0%, 96%);
  min-width: 120px;
}

.language-selector svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.5;
  color: currentColor;
}

.language-loading {
  display: flex;
  align-items: center;
  background-color: hsla(0, 0%, 12%, 0.95);
  border: 1px solid hsla(0, 0%, 50%, 0.7);
  padding: 0.5rem 1rem;
  border-radius: 2px;
}

.loading-icon {
  animation: spin 1s linear infinite;
  margin-right: 0.75rem;
}

.retry-button {
  margin-inline-start: 0.5rem;
  background: transparent;
  border: 1px solid currentColor;
  border-radius: 2px;
  color: inherit;
  cursor: pointer;
}

.language-dropdown {
  cursor: pointer;
  background-color: hsla(0, 0%, 12%, 0.95);
  border: 1px solid hsla(0, 0%, 50%, 0.7);
  border-radius: 2px;
  padding: 0.5rem 0.75rem;
  transition: all 0.3s ease;
}

.language-dropdown:hover {
  box-shadow: 0 2px 8px hsla(0, 0%, 0%, 0.1);
}

.selected-language {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  background: transparent;
  border: 0;
  color: inherit;
  cursor: pointer;
  font: inherit;
}

.globe-icon {
  margin-right: 0.75rem;
}

.chevron-icon {
  margin-left: 0.75rem;
  transition: transform 0.3s ease;
}

.chevron-up {
  transform: rotate(180deg);
}

.language-options {
  position: absolute;
  top: 42px;
  left: 0;
  width: 100%;
  background-color: hsla(155, 12%, 12%, 0.98);
  border: 1px solid hsla(155, 50%, 50%, 0.7);
  border-radius: 2px;
  box-shadow: 0 4px 12px hsla(0, 0%, 0%, 0.1);
  z-index: 100;
  max-height: 275px;
  overflow-y: auto;
  list-style-type: none;
  padding: 0;
  margin: 0;
}

.language-options li {
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid hsla(155, 50%, 50%, 0.7);
  transition: background-color 0.2s ease;
  cursor: pointer;
}

.language-options li:hover,
.language-options li.active {
  background-color: hsl(155, 24%, 24%);
  color: hsl(155, 92%, 92%);
  font-weight: 500;
}

.language-options::-webkit-scrollbar {
  width: 6px;
  -ms-overflow-style: none;
}

.language-options::-webkit-scrollbar-track {
  background: hsl(155, 12%, 12%);
  border-left: 1px solid hsla(155, 50%, 50%, 0.7);
  border-radius: 0 2px 2px 0;
}

.language-options::-webkit-scrollbar-thumb {
  background: hsl(155, 48%, 48%);
  border-left: 1px solid hsla(155, 50%, 50%, 0.7);
  border-radius: 0;
}

.language-options::-webkit-scrollbar-thumb:hover {
  background: hsl(155, 36%, 36%);
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  50% { transform: rotate(90deg); }
  100% { transform: rotate(180deg); }
}
</style>
