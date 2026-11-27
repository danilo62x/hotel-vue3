<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="mb-10 text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('amenitiesPage.title') }}</h1>
      <p class="mx-auto mt-2 max-w-2xl text-muted">{{ t('amenitiesPage.subtitle') }}</p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="a in HOTEL_AMENITIES" :key="a.key" class="flex items-start gap-4 rounded-2xl border border-themed surface-card p-5">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="a.icon" :size="22" />
        </span>
        <div>
          <h3 class="font-semibold text-heading">{{ t(`hotelAmenities.${a.key}`) }}</h3>
          <p class="mt-1 text-sm text-muted">{{ t(`hotelAmenities.${a.key}Desc`) }}</p>
        </div>
      </div>
    </div>

    <div class="mt-12 overflow-hidden rounded-2xl border border-themed">
      <img :src="photoUrl('master-suite', 4, 1400, 500)" alt="" class="h-64 w-full object-cover sm:h-80" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { HOTEL_AMENITIES, photoUrl } from '@/data/mock'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('nav.amenities')))
</script>
