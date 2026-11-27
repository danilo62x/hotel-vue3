<template>
  <div>
    <section class="relative overflow-hidden">
      <img :src="photoUrl('deluxe-vista-mar', 5, 1600, 600)" alt="" class="h-72 w-full object-cover sm:h-96" />
      <div class="absolute inset-0 flex items-center bg-gray-950/55">
        <div class="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 class="max-w-2xl text-title-md font-bold text-white">{{ t('about.title') }}</h1>
          <p class="mt-3 max-w-xl text-gray-200">{{ t('about.subtitle') }}</p>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
      <h2 class="text-title-sm font-bold text-heading">{{ t('about.missionTitle') }}</h2>
      <p class="mt-4 text-lg text-muted">{{ t('about.missionText') }}</p>
    </section>

    <section class="border-y border-themed surface-card">
      <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div v-for="s in stats" :key="s.key" class="text-center">
          <p class="text-title-sm font-bold text-brand-500">{{ s.value }}</p>
          <p class="mt-1 text-sm text-muted">{{ t(`about.stats.${s.key}`) }}</p>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 class="mb-8 text-center text-title-sm font-bold text-heading">{{ t('about.valuesTitle') }}</h2>
      <div class="grid gap-6 md:grid-cols-3">
        <div v-for="v in values" :key="v.key" class="rounded-2xl border border-themed p-6 text-center">
          <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="v.icon" :size="22" />
          </span>
          <h3 class="mt-4 font-semibold text-heading">{{ t(`about.${v.key}Title`) }}</h3>
          <p class="mt-2 text-sm text-muted">{{ t(`about.${v.key}Text`) }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { photoUrl } from '@/data/mock'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('nav.about')))

const values = [
  { key: 'value1', icon: 'concierge-bell' },
  { key: 'value2', icon: 'sparkles' },
  { key: 'value3', icon: 'shield-check' },
]
const stats = [
  { value: '15', key: 'years' },
  { value: '120+', key: 'rooms' },
  { value: '60k', key: 'guests' },
  { value: '4.8', key: 'rating' },
]
</script>
