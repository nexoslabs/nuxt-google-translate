<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { CheckCircleIcon, GlobeIcon, RefreshCwIcon, XCircleIcon } from 'lucide-vue-next'
import { useGoogleTranslate } from '#imports'

const {
  activeLanguage, current, supportedLanguages, isLoaded, error,
  languageNames, on, retry,
} = useGoogleTranslate()

const languageCount = computed(() => supportedLanguages.value.length)
const activeName = computed(() => languageNames.value[activeLanguage.value] || activeLanguage.value)
const lastChange = ref<string | null>(null)

let unsubscribe = () => {}

onMounted(() => {
  unsubscribe = on((detail) => {
    lastChange.value = `${detail.oldLanguage} → ${detail.newLanguage}`
  })
})

onUnmounted(() => {
  unsubscribe()
})
</script>

<template>
  <section
    class="status-section"
    :class="{ 'status-section--loaded': isLoaded, 'status-section--error': !!error }"
  >
    <div
      v-if="isLoaded"
      class="notranslate"
    >
      <div class="status-card">
        <div class="status-item">
          <h3>
            <GlobeIcon class="icon" />
            Current Language
          </h3>
          <p>{{ activeName }} ({{ activeLanguage }})</p>
        </div>
        <div class="status-item">
          <h3>
            <CheckCircleIcon class="icon" />
            Supported Languages
          </h3>
          <p>{{ languageCount }}</p>
        </div>
        <div class="status-item">
          <h3>Selection Mode</h3>
          <p>{{ current }}</p>
        </div>
        <div class="status-item">
          <h3>Select Language</h3>
          <LanguageSelector />
        </div>
      </div>
      <p
        v-if="lastChange"
        class="last-change"
      >
        Last change: {{ lastChange }}
      </p>
    </div>
    <div
      v-else-if="error"
      class="error-message"
      role="alert"
    >
      <XCircleIcon class="icon icon--large" />
      <p>{{ error }}</p>
      <button
        type="button"
        class="retry-button"
        @click="retry()"
      >
        <RefreshCwIcon class="icon" />
        Retry loading translator
      </button>
    </div>
    <div
      v-else
      class="loading"
      role="status"
    >
      <div
        class="spinner"
        aria-hidden="true"
      />
      <p>Initializing translator...</p>
    </div>
  </section>
</template>

<style scoped>
.status-section {
  margin-bottom: 4rem;
  transition: all 0.3s ease;
}

.status-card {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 2rem;
  margin: 2rem 0;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.status-item {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.3s ease;
}

.status-item:hover {
  background: rgba(255, 255, 255, 0.05);
  transform: translateY(-2px);
}

.status-item h3 {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
}

.status-item p {
  font-size: 1.25rem;
  color: #fff;
  margin: 0;
  font-weight: 600;
}

.last-change {
  color: rgba(255, 255, 255, 0.65);
  font-size: 0.85rem;
  margin: 0 0.5rem;
}

.loading,
.error-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 3rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  text-align: center;
  margin: 2rem 0;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(0, 220, 130, 0.1);
  border-top-color: #00DC82;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.error-message {
  color: #ff8b96;
  background: rgba(255, 71, 87, 0.1);
}

.retry-button {
  display: inline-flex;
  align-items: center;
  background: hsla(0, 0%, 100%, 0.08);
  border: 1px solid rgba(255, 139, 150, 0.5);
  border-radius: 6px;
  color: inherit;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0.5rem 1rem;
}

.icon {
  width: 24px;
  height: 24px;
  margin-right: 0.75rem;
}

.icon--large {
  width: 64px;
  height: 64px;
  margin-bottom: 1rem;
}

.retry-button .icon {
  width: 16px;
  height: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .status-card {
    grid-template-columns: 1fr;
  }

  .status-item p {
    font-size: 1.1rem;
  }
}
</style>
