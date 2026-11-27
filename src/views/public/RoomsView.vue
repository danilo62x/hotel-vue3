<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-6">
      <h1 class="text-title-sm font-bold text-heading">{{ t('rooms.title') }}</h1>
      <p class="mt-1 text-muted">{{ t('rooms.subtitle') }}</p>
    </div>

    <div class="mb-8 rounded-2xl border border-themed surface-card p-5">
      <BookingWidget variant="row" :submit-label="t('booking.search')" />
    </div>

    <div class="grid gap-8 lg:grid-cols-[260px_1fr]">
      <!-- Filters -->
      <aside class="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <div class="flex items-center justify-between">
          <h2 class="flex items-center gap-2 font-semibold text-heading">
            <IconBase name="sliders" :size="18" /> {{ t('rooms.filters') }}
          </h2>
          <button type="button" class="text-xs font-medium text-brand-600 hover:text-brand-700" @click="clear">
            {{ t('common.clearFilters') }}
          </button>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('rooms.capacity') }}</label>
          <select
            v-model.number="capacity"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
          >
            <option :value="0" class="bg-white dark:bg-gray-dark">{{ t('common.all') }}</option>
            <option v-for="c in [1, 2, 3, 4]" :key="c" :value="c" class="bg-white dark:bg-gray-dark">
              {{ t('booking.guestCount', { count: c }, c) }}+
            </option>
          </select>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('rooms.maxRate') }}: R$ {{ maxRate }}</label>
          <input v-model.number="maxRate" type="range" :min="300" :max="1000" :step="20" class="w-full" />
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('rooms.amenities') }}</label>
          <div class="space-y-2">
            <label v-for="a in AMENITY_FILTERS" :key="a" class="flex cursor-pointer items-center gap-2 text-sm text-body">
              <input
                type="checkbox"
                :checked="amenities.includes(a)"
                class="h-4 w-4 rounded border-themed accent-brand-500"
                @change="toggleAmenity(a)"
              />
              {{ t(`amenities.${a}`) }}
            </label>
          </div>
        </div>
      </aside>

      <!-- Results -->
      <div>
        <p class="mb-4 text-sm text-muted">{{ t('rooms.resultsCount', { count: filtered.length }, filtered.length) }}</p>
        <EmptyState
          v-if="filtered.length === 0"
          icon="bed"
          :title="t('rooms.emptyTitle')"
          :description="t('rooms.emptyDesc')"
        />
        <div v-else class="grid gap-6 sm:grid-cols-2">
          <RoomTypeCard v-for="rt in filtered" :key="rt.id" :room-type="rt" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { filterRoomTypes } from '@/data/query'
import RoomTypeCard from '@/components/hotel/RoomTypeCard.vue'
import BookingWidget from '@/components/hotel/BookingWidget.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const AMENITY_FILTERS = ['wifi', 'balcony', 'seaView', 'bathtub', 'workspace', 'jacuzzi']

const { t } = useI18n()
usePageTitle(computed(() => t('rooms.title')))
const pms = usePmsStore()

const capacity = ref(0)
const maxRate = ref(1000)
const amenities = ref<string[]>([])

const filtered = computed(() =>
  filterRoomTypes(pms.roomTypes, {
    capacity: capacity.value || undefined,
    maxRate: maxRate.value,
    amenities: amenities.value,
  })
)

function toggleAmenity(a: string) {
  amenities.value = amenities.value.includes(a)
    ? amenities.value.filter((x) => x !== a)
    : [...amenities.value, a]
}

function clear() {
  capacity.value = 0
  maxRate.value = 1000
  amenities.value = []
}
</script>
