<template>
  <div>
    <PageHeader :title="t('reservations.title')" :subtitle="t('reservations.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="createOpen = true"
        >
          <IconBase name="plus" :size="16" /> {{ t('reservations.new') }}
        </button>
      </template>
    </PageHeader>

    <div class="mb-4">
      <FilterBar
        :search="{ value: pms.filters.query ?? '', onChange: (v) => pms.setFilters({ query: v }), placeholder: t('reservations.searchPlaceholder') }"
        :selects="[
          {
            value: pms.filters.status ?? '',
            onChange: (v) => pms.setFilters({ status: v as ReservationStatus | '' }),
            options: [{ value: '', label: t('reservations.allStatuses') }, ...STATUSES.map((s) => ({ value: s, label: t(`reservationStatuses.${s}`) }))],
          },
          {
            value: pms.filters.channel ?? '',
            onChange: (v) => pms.setFilters({ channel: v as Channel | '' }),
            options: [{ value: '', label: t('reservations.allChannels') }, ...CHANNELS.map((c) => ({ value: c, label: t(`channels.${c}`) }))],
          },
        ]"
        :on-clear="pms.resetFilters"
      />
    </div>

    <DataTable :columns="columns" :data="filtered" :searchable="false" :page-size="8" />

    <ReservationDrawer :reservation="selected" @close="selected = null" />

    <ModalBase v-model="createOpen" :title="t('reservations.newTitle')" size="md">
      <div class="space-y-4">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('reservations.guest') }}</label>
          <select v-model.number="draft.guestId" :class="selectCls">
            <option v-for="g in pms.guests" :key="g.id" :value="g.id" class="bg-white dark:bg-gray-dark">{{ g.name }}</option>
          </select>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('reservations.roomType') }}</label>
          <select v-model.number="draft.roomTypeId" :class="selectCls">
            <option v-for="rt in pms.roomTypes" :key="rt.id" :value="rt.id" class="bg-white dark:bg-gray-dark">{{ rt.name }}</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('booking.checkIn') }}</label>
            <input v-model="draft.checkIn" type="date" :class="selectCls" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('booking.checkOut') }}</label>
            <input v-model="draft.checkOut" type="date" :class="selectCls" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('booking.guests') }}</label>
            <input v-model.number="draft.guests" type="number" :min="1" :max="6" :class="selectCls" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('reservations.channel') }}</label>
            <select v-model="draft.channel" :class="selectCls">
              <option v-for="c in CHANNELS" :key="c" :value="c" class="bg-white dark:bg-gray-dark">{{ t(`channels.${c}`) }}</option>
            </select>
          </div>
        </div>
      </div>
      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body" @click="close">
          {{ t('common.cancel') }}
        </button>
        <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600" @click="handleCreate">
          {{ t('reservations.create') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { filterReservations, guestById, roomTypeById } from '@/data/query'
import { formatCurrency, formatDate, todayISO, addDays } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import FilterBar from '@/components/hotel/FilterBar.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import ReservationDrawer from '@/components/hotel/ReservationDrawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import StatusPill from '@/components/hotel/StatusPill.vue'
import type { Channel, Reservation, ReservationStatus } from '@/data/types'

const STATUSES: ReservationStatus[] = ['confirmada', 'checkin', 'checkout', 'cancelada', 'noshow']
const CHANNELS: Channel[] = ['direto', 'booking', 'expedia', 'airbnb']

const { t, locale } = useI18n()
usePageTitle(computed(() => t('reservations.title')))
const lang = computed(() => locale.value)
const pms = usePmsStore()
const ui = useUiStore()

const selected = ref<Reservation | null>(null)
const createOpen = ref(false)
const draft = ref({
  guestId: pms.guests[0]?.id ?? 0,
  roomTypeId: pms.roomTypes[0]?.id ?? 0,
  checkIn: todayISO(),
  checkOut: addDays(todayISO(), 2),
  guests: 2,
  channel: 'direto' as Channel,
})

const filtered = computed(() => filterReservations(pms.reservations, pms.guests, pms.filters))

const columns = computed<ColumnDef<Reservation, any>[]>(() => [
  {
    header: t('reservations.columns.code'),
    accessorKey: 'code',
    cell: (c) => h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
  },
  {
    header: t('reservations.columns.guest'),
    id: 'guest',
    accessorFn: (r) => guestById(pms.guests, r.guestId)?.name ?? '',
    cell: (c) => h('span', { class: 'text-body' }, c.getValue() as string),
  },
  {
    header: t('reservations.columns.roomType'),
    id: 'roomType',
    accessorFn: (r) => roomTypeById(pms.roomTypes, r.roomTypeId)?.name ?? '',
    cell: (c) => h('span', { class: 'text-muted' }, c.getValue() as string),
  },
  {
    header: t('reservations.columns.checkIn'),
    accessorKey: 'checkIn',
    cell: (c) => h('span', { class: 'text-muted' }, formatDate(c.getValue() as string, lang.value)),
  },
  {
    header: t('reservations.columns.channel'),
    accessorKey: 'channel',
    cell: (c) => h('span', { class: 'text-muted' }, t(`channels.${c.getValue() as Channel}`)),
  },
  {
    header: t('reservations.columns.total'),
    accessorKey: 'total',
    cell: (c) => h('span', { class: 'font-medium text-heading' }, formatCurrency(c.getValue() as number, lang.value)),
  },
  {
    header: t('reservations.columns.status'),
    accessorKey: 'status',
    cell: (c) => h(StatusPill, { status: c.getValue() as ReservationStatus }),
  },
  {
    header: '',
    id: 'actions',
    cell: (c) =>
      h(
        'button',
        {
          type: 'button',
          class: 'rounded-lg border border-themed px-2.5 py-1.5 text-xs font-medium text-body hover:border-brand-300',
          onClick: () => (selected.value = c.row.original),
        },
        t('common.viewDetails')
      ),
  },
])

function handleCreate() {
  pms.createReservation(draft.value)
  createOpen.value = false
  ui.notifySuccess(t('reservations.created'))
}

const selectCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'
</script>
