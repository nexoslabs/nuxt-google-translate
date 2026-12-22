<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { CheckIcon, GlobeIcon, RefreshCwIcon, XCircleIcon } from 'lucide-vue-next'
import { useGoogleTranslate } from '#imports'

interface ChangeEvent {
  oldLanguage: string
  oldCurrent: string
  newLanguage: string
  newCurrent: string
}

const {
  activeLanguage, current, isLoaded, error, languageNames, systemSupported,
  pageLanguage, systemLanguage, setLanguage, on, retry,
} = useGoogleTranslate()

// Quick picks are a subset of the playground's configured supportedLanguages.
const quickCodes = ['es', 'fr', 'hi', 'ja']
const events = ref<ChangeEvent[]>([])

const activeName = computed(() => languageNames.value[activeLanguage.value] || activeLanguage.value)
const modeLabel = computed(() => {
  if (current.value === 'page')
    return 'Original page'
  if (current.value === 'system')
    return 'My language'
  return languageNames.value[current.value] || current.value
})

let unsubscribe = () => {}

onMounted(() => {
  unsubscribe = on((event) => {
    events.value = [event, ...events.value].slice(0, 5)
  })
})

onUnmounted(() => {
  unsubscribe()
})
</script>

<template>
  <div class="installation-demo">
    <div class="demo-card">
      <div class="controls notranslate">
        <div class="control-row">
          <LanguageSelector />
          <button
            type="button"
            class="quick-button"
            :class="{ active: current === 'page' }"
            @click="pageLanguage()"
          >
            Original page
          </button>
          <button
            v-if="systemSupported"
            type="button"
            class="quick-button"
            :class="{ active: current === 'system' }"
            @click="systemLanguage()"
          >
            My language
          </button>
          <button
            v-for="code in quickCodes"
            :key="code"
            type="button"
            class="quick-button"
            :class="{ active: current === code }"
            @click="setLanguage(code)"
          >
            {{ languageNames[code] || code }}
          </button>
        </div>

        <div class="status-row">
          <span class="badge">
            <CheckIcon
              v-if="isLoaded"
              class="icon"
            />
            <XCircleIcon
              v-else
              class="icon"
            />
            {{ isLoaded ? 'Translator ready' : (error ? 'Translator unavailable' : 'Loading translator…') }}
          </span>
          <span class="badge">
            <GlobeIcon class="icon" />
            {{ activeName }} ({{ activeLanguage }})
          </span>
          <span class="badge">Mode: {{ modeLabel }}</span>
        </div>

        <div
          v-if="error"
          class="error-banner"
          role="alert"
        >
          <span>{{ error }}</span>
          <button
            type="button"
            class="retry-button"
            @click="retry()"
          >
            <RefreshCwIcon class="icon" />
            Retry
          </button>
        </div>
      </div>

      <!-- This text is intentionally translatable (no `notranslate` class) -->
      <div class="sample-content">
        <h3>See live translation in action</h3>
        <p>
          Welcome to Nuxt Google Translate. Choose a language above and watch this paragraph translate in place,
          without reloading the page or losing your application state.
        </p>
        <ul>
          <li>Original page mode restores the source text immediately.</li>
          <li>My language mode follows your browser's preferred language.</li>
          <li>Right-to-left languages automatically update the page direction.</li>
        </ul>
      </div>

      <div
        v-if="events.length"
        class="event-log notranslate"
      >
        <h4>Recent change events</h4>
        <ul>
          <li
            v-for="(event, index) in events"
            :key="index"
          >
            {{ event.oldLanguage }} → {{ event.newLanguage }}
            <span>({{ event.oldCurrent }} → {{ event.newCurrent }})</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.installation-demo {
  margin-bottom: 2rem;
}

.demo-card {
  background: hsla(0, 0%, 0%, 0.25);
  border: 1px solid hsla(0, 0%, 100%, 0.12);
  border-radius: 12px;
  padding: 1.5rem;
}

.control-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.quick-button,
.retry-button {
  background: hsla(0, 0%, 100%, 0.06);
  border: 1px solid hsla(0, 0%, 100%, 0.2);
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  font-size: 0.85rem;
  padding: 0.45rem 0.75rem;
  transition: all 0.2s ease;
}

.quick-button:hover,
.retry-button:hover {
  border-color: #00DC82;
  color: #00DC82;
}

.quick-button.active {
  background: hsla(155, 100%, 43%, 0.2);
  border-color: #00DC82;
  color: #00DC82;
}

.status-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  background: hsla(0, 0%, 100%, 0.05);
  border-radius: 999px;
  font-size: 0.8rem;
  padding: 0.3rem 0.7rem;
}

.icon {
  width: 14px;
  height: 14px;
  margin-right: 0.35rem;
}

.error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  background: rgba(255, 71, 87, 0.12);
  border: 1px solid rgba(255, 71, 87, 0.4);
  border-radius: 8px;
  color: #ff8b96;
  font-size: 0.85rem;
  margin-top: 0.75rem;
  padding: 0.75rem 1rem;
}

.sample-content {
  border-top: 1px solid hsla(0, 0%, 100%, 0.1);
  margin-top: 1rem;
  padding-top: 1rem;
}

.sample-content h3 {
  color: #00DC82;
  font-size: 1.15rem;
  margin: 0 0 0.5rem;
}

.sample-content p,
.sample-content li {
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.6;
}

.sample-content ul {
  padding-inline-start: 1.25rem;
}

.event-log {
  border-top: 1px solid hsla(0, 0%, 100%, 0.1);
  font-size: 0.8rem;
  margin-top: 1rem;
  padding-top: 0.75rem;
}

.event-log h4 {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
  margin: 0 0 0.35rem;
}

.event-log ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.event-log li {
  color: #00DC82;
  padding: 0.15rem 0;
}

.event-log li span {
  color: rgba(255, 255, 255, 0.55);
}
</style>
