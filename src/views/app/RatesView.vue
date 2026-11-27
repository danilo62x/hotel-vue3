<template>
  <div>
    <PageHeader :title="t('rates.title')" :subtitle="t('rates.subtitle')" />

    <div class="space-y-3 overflow-x-auto">
      <!-- Header row -->
      <div
        class="surface-card sticky top-0 z-10 grid items-end gap-2 rounded-xl border p-3"
        :style="{ gridTemplateColumns: `160px repeat(${dates.length}, minmax(72px, 1fr))` }"
      >
        <span class="text-xs font-semibold uppercase tracking-wider text-muted">{{ t('rates.roomType') }}</span>
        <div v-for="d in dates" :key="d" class="text-center">
          <p class="text-[10px] uppercase text-muted">{{ formatWeekday(d, lang) }}</p>
          <p class="text-xs font-semibold text-heading">{{ formatDateShort(d, lang) }}</p>
        </div>
      </div>

      <div
        v-for="rt in roomTypes"
        :key="rt.id"
        class="surface-card grid items-center gap-2 rounded-xl border p-3"
        :style="{ gridTemplateColumns: `160px repeat(${dates.length}, minmax(72px, 1fr))` }"
      >
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-heading">{{ rt.name }}</p>
          <p class="text-xs text-muted">{{ t('common.from') }} {{ formatCurrency(rt.baseRate, lang) }}</p>
        </div>
        <template v-for="d in dates" :key="d">
          <RateCell v-if="rateOn(rates, rt.id, d)" :entry="rateOn(rates, rt.id, d)!" :lang="lang" @select="openEdit" />
          <div v-else />
        </template>
      </div>
    </div>

    <div class="mt-4 flex flex-wrap gap-4 text-xs text-muted">
      <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-warning-500" /> {{ t('rates.soldOut') }}</span>
      <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-error-500" /> {{ t('rates.closed') }}</span>
      <span>{{ t('rates.legendHint') }}</span>
    </div>

    <ModalBase
      v-model="modalOpen"
      :title="t('rates.editTitle')"
      :subtitle="editing ? `${editingType?.name} · ${formatDateShort(editing.date, lang)}` : ''"
      size="sm"
    >
      <div v-if="editing && current" class="space-y-4">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('rates.nightlyRate') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">R$</span>
            <input
              v-model.number="rateValue"
              type="number"
              :min="0"
              :step="10"
              class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2.5 pl-10 pr-3 text-sm text-body"
            />
          </div>
        </div>
        <div class="flex items-center justify-between rounded-lg border border-themed px-3 py-2.5">
          <div>
            <p class="text-sm font-medium text-heading">{{ t('rates.openForSale') }}</p>
            <p class="text-xs text-muted">{{ t('rates.openHint') }}</p>
          </div>
          <SwitchToggle :model-value="!current.closed" @update:model-value="onToggleClosed" />
        </div>
        <p class="text-xs text-muted">{{ t('rates.available', { count: current.available }, current.available) }}</p>
      </div>
      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body" @click="close">{{ t('common.cancel') }}</button>
        <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600" @click="save">{{ t('common.save') }}</button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { rateDates, rateOn } from '@/data/query'
import { formatCurrency, formatDateShort, formatWeekday } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import RateCell from '@/components/hotel/RateCell.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import type { RateEntry } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('rates.title')))
const lang = computed(() => locale.value)
const pms = usePmsStore()
const ui = useUiStore()

const rates = computed(() => pms.rates)
const roomTypes = computed(() => pms.roomTypes)
const dates = computed(() => rateDates(pms.rates).slice(0, 14))

const editing = ref<{ roomTypeId: number; date: string } | null>(null)
const rateValue = ref(0)

const current = computed(() => (editing.value ? rateOn(pms.rates, editing.value.roomTypeId, editing.value.date) : undefined))
const editingType = computed(() => (editing.value ? pms.roomTypes.find((r) => r.id === editing.value!.roomTypeId) : undefined))

const modalOpen = computed({
  get: () => editing.value !== null,
  set: (v: boolean) => { if (!v) editing.value = null },
})

function openEdit(entry: RateEntry) {
  editing.value = { roomTypeId: entry.roomTypeId, date: entry.date }
  rateValue.value = entry.rate
}

function onToggleClosed() {
  if (!editing.value) return
  pms.toggleClosed(editing.value.roomTypeId, editing.value.date)
  ui.notifySuccess(t('rates.availabilityUpdated'))
}

function save() {
  if (!editing.value) return
  pms.setRate(editing.value.roomTypeId, editing.value.date, rateValue.value)
  ui.notifySuccess(t('rates.saved'))
  editing.value = null
}
</script>
