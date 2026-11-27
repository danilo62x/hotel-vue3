<template>
  <div>
    <PageHeader :title="t('checkin.title')" :subtitle="t('checkin.subtitle')" />

    <Tabs v-model="tab" :tabs="tabItems">
      <template #tab-0>
        <EmptyState v-if="arrivals.length === 0" icon="log-in" :title="t('checkin.noArrivals')" />
        <div v-else class="space-y-3">
          <CheckinRow v-for="r in arrivals" :key="r.id" :r="r" kind="arrival" @assign="openAssign" @close-account="closing = $event" />
        </div>
      </template>
      <template #tab-1>
        <EmptyState v-if="departures.length === 0" icon="logout" :title="t('checkin.noDepartures')" />
        <div v-else class="space-y-3">
          <CheckinRow v-for="r in departures" :key="r.id" :r="r" kind="departure" @assign="openAssign" @close-account="closing = $event" />
        </div>
      </template>
    </Tabs>

    <!-- Check-in: assign room -->
    <ModalBase
      v-model="assignOpen"
      :title="t('checkin.assignRoom')"
      :subtitle="assigning ? `${assigning.code} · ${assignType?.name}` : ''"
      size="sm"
    >
      <p v-if="freeRooms.length === 0" class="text-sm text-muted">{{ t('checkin.noFreeRooms') }}</p>
      <div v-else>
        <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('checkin.selectRoom') }}</label>
        <select v-model.number="roomChoice" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body">
          <option v-for="rm in freeRooms" :key="rm.id" :value="rm.id" class="bg-white dark:bg-gray-dark">
            {{ t('roomMap.floor', { floor: rm.floor }) }} · {{ rm.number }}
          </option>
        </select>
      </div>
      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body" @click="close">{{ t('common.cancel') }}</button>
        <button type="button" :disabled="!roomChoice" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50" @click="confirmCheckIn">{{ t('checkin.confirm') }}</button>
      </template>
    </ModalBase>

    <!-- Check-out: close account -->
    <ModalBase
      v-model="closingOpen"
      :title="t('checkin.closeAccount')"
      :subtitle="closing ? `${closing.code} · ${closingGuest?.name}` : ''"
      size="sm"
    >
      <div v-if="closing" class="space-y-1.5 text-sm">
        <div class="flex justify-between"><span class="text-muted">{{ t('reservations.columns.total') }}</span><span class="text-heading">{{ formatCurrency(closing.total, lang) }}</span></div>
        <div class="flex justify-between"><span class="text-muted">{{ t('reservations.paid') }}</span><span class="text-success-600">{{ formatCurrency(closing.paid, lang) }}</span></div>
        <div class="flex justify-between border-t border-themed pt-1.5 font-semibold"><span class="text-heading">{{ t('reservations.balance') }}</span><span class="text-heading">{{ formatCurrency(closing.total - closing.paid, lang) }}</span></div>
        <p class="pt-2 text-xs text-muted">{{ t('checkin.closeHint') }}</p>
      </div>
      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body" @click="close">{{ t('common.cancel') }}</button>
        <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600" @click="confirmCheckOut">{{ t('checkin.confirmCheckOut') }}</button>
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
import { TODAY } from '@/data/mock'
import { arrivalsToday, departuresToday, guestById, roomTypeById } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import CheckinRow from '@/components/hotel/CheckinRow.vue'
import type { Reservation } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('checkin.title')))
const lang = computed(() => locale.value)
const pms = usePmsStore()
const ui = useUiStore()

const tab = ref(0)
const assigning = ref<Reservation | null>(null)
const closing = ref<Reservation | null>(null)
const roomChoice = ref(0)

const arrivals = computed(() => arrivalsToday(pms.reservations, TODAY))
const departures = computed(() => departuresToday(pms.reservations, TODAY))

const tabItems = computed(() => [
  { label: `${t('checkin.arrivals')} (${arrivals.value.length})`, icon: 'log-in' },
  { label: `${t('checkin.departures')} (${departures.value.length})`, icon: 'logout' },
])

const freeRooms = computed(() =>
  assigning.value
    ? pms.rooms.filter((rm) => rm.roomTypeId === assigning.value!.roomTypeId && (rm.status === 'livre' || rm.id === assigning.value!.roomId))
    : []
)
const assignType = computed(() => (assigning.value ? roomTypeById(pms.roomTypes, assigning.value.roomTypeId) : undefined))
const closingGuest = computed(() => (closing.value ? guestById(pms.guests, closing.value.guestId) : undefined))

const assignOpen = computed({
  get: () => assigning.value !== null,
  set: (v: boolean) => { if (!v) assigning.value = null },
})
const closingOpen = computed({
  get: () => closing.value !== null,
  set: (v: boolean) => { if (!v) closing.value = null },
})

function openAssign(r: Reservation) {
  const free = pms.rooms.find((rm) => rm.roomTypeId === r.roomTypeId && rm.status === 'livre')
  roomChoice.value = r.roomId ?? free?.id ?? pms.rooms.find((rm) => rm.status === 'livre')?.id ?? pms.rooms[0].id
  assigning.value = r
}

function confirmCheckIn() {
  if (!assigning.value) return
  pms.checkIn(assigning.value.id, roomChoice.value)
  ui.notifySuccess(t('checkin.checkedIn', { code: assigning.value.code }))
  assigning.value = null
}

function confirmCheckOut() {
  if (!closing.value) return
  pms.checkOut(closing.value.id)
  ui.notifySuccess(t('checkin.checkedOut', { code: closing.value.code }))
  closing.value = null
}
</script>
