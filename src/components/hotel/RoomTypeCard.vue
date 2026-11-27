<template>
  <RouterLink
    :to="`/quartos/${rt.slug}`"
    class="group surface-card flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-lg"
  >
    <div class="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
      <img
        :src="photoUrl(rt.slug, 1, 600, 450)"
        :alt="rt.name"
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <span v-if="rt.featured" class="absolute left-3 top-3">
        <Badge color="brand" variant="solid" icon="star">{{ t('rooms.featured') }}</Badge>
      </span>
      <span class="absolute bottom-3 right-3 rounded-lg bg-gray-900/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
        {{ rt.size }} m²
      </span>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-base font-semibold text-heading group-hover:text-brand-600">{{ rt.name }}</h3>
      <p class="mt-1 line-clamp-2 text-sm text-muted">{{ rt.description }}</p>

      <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
        <span class="inline-flex items-center gap-1.5">
          <IconBase name="users" :size="14" /> {{ t('booking.guestCount', { count: rt.capacity }, rt.capacity) }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <IconBase name="bed" :size="14" /> {{ t(`beds.${rt.bed}`) }}
        </span>
      </div>

      <div class="mt-3 flex flex-wrap gap-1.5">
        <span
          v-for="a in rt.amenities.slice(0, 3)"
          :key="a"
          class="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600 dark:bg-gray-800 dark:text-gray-300"
        >
          {{ t(`amenities.${a}`) }}
        </span>
      </div>

      <div class="mt-auto flex items-end justify-between pt-4">
        <div>
          <span class="text-xs text-muted">{{ t('common.from') }}</span>
          <p class="text-lg font-bold text-heading">
            {{ formatCurrency(rt.baseRate, lang) }}
            <span class="text-xs font-normal text-muted"> {{ t('common.perNight') }}</span>
          </p>
        </div>
        <span class="inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-400">
          {{ t('rooms.view') }} <IconBase name="arrow-right" :size="14" />
        </span>
      </div>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { photoUrl } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import type { RoomType } from '@/data/types'

const props = defineProps<{ roomType: RoomType }>()
const rt = computed(() => props.roomType)

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
</script>
