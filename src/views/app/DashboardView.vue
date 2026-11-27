<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: user?.name ?? '' })" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
      <KpiCard :title="t('dashboard.kpis.occupancy')" :value="`${m.occupancy}%`" icon="bed" accent="brand" trend="up" trend-value="4%" />
      <KpiCard :title="t('dashboard.kpis.adr')" :value="formatCurrency(m.adr, lang)" icon="tag" accent="success" trend="up" trend-value="6%" />
      <KpiCard :title="t('dashboard.kpis.revpar')" :value="formatCurrency(m.revpar, lang)" icon="trending-up" accent="info" />
      <KpiCard :title="t('dashboard.kpis.checkinsToday')" :value="`${m.arrivals} / ${m.departures}`" icon="key" accent="warning" :hint="t('dashboard.kpis.checkinsHint')" />
      <KpiCard :title="t('dashboard.kpis.revenue')" :value="formatCurrency(m.revenueToday, lang)" icon="dollar" accent="brand" :hint="t('dashboard.kpis.revenueHint')" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.occupancyTitle') }}</h3>
        <div class="mt-4">
          <ApexChart type="area" :height="300" :series="[{ name: t('dashboard.kpis.occupancy'), data: OCCUPANCY_SERIES.occupancy }]" :options="occupancyArea" />
        </div>
      </div>
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.channelTitle') }}</h3>
        <div class="mt-4">
          <ApexChart type="donut" :height="300" :series="channels.map((c) => channelRev[c])" :options="channelDonut" />
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <!-- Arrivals -->
      <div class="surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.arrivalsToday') }}</h3>
          <RouterLink to="/app/checkin" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
        </div>
        <p v-if="arrivals.length === 0" class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noArrivals') }}</p>
        <ul v-else class="mt-4 divide-y divide-themed">
          <li v-for="r in arrivals.slice(0, 5)" :key="r.id" class="flex items-center gap-3 py-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
              <IconBase name="log-in" :size="16" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{{ guestById(guests, r.guestId)?.name }}</p>
              <p class="truncate text-xs text-muted">{{ roomTypeById(roomTypes, r.roomTypeId)?.name }} · {{ r.code }}</p>
            </div>
            <StatusPill :status="r.status" />
          </li>
        </ul>
      </div>

      <!-- Departures -->
      <div class="surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.departuresToday') }}</h3>
          <RouterLink to="/app/checkin" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
        </div>
        <p v-if="departures.length === 0" class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noDepartures') }}</p>
        <ul v-else class="mt-4 divide-y divide-themed">
          <li v-for="r in departures.slice(0, 5)" :key="r.id" class="flex items-center gap-3 py-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
              <IconBase name="logout" :size="16" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{{ guestById(guests, r.guestId)?.name }}</p>
              <p class="truncate text-xs text-muted">{{ roomTypeById(roomTypes, r.roomTypeId)?.name }} · {{ r.code }}</p>
            </div>
            <StatusPill :status="r.status" />
          </li>
        </ul>
      </div>

      <!-- Hotel status -->
      <div class="surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.hotelStatus') }}</h3>
          <RouterLink to="/app/mapa" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('dashboard.viewMap') }}</RouterLink>
        </div>
        <ul class="mt-4 space-y-3">
          <li v-for="s in hotelStatus" :key="s.key" class="flex items-center gap-3">
            <span class="h-3 w-3 rounded-full" :class="s.color" />
            <span class="flex-1 text-sm text-body">{{ t(`roomStatuses.${s.key}`) }}</span>
            <span class="text-sm font-semibold text-heading">{{ statusCounts[s.key] }}</span>
          </li>
          <li class="flex items-center gap-3 border-t border-themed pt-3">
            <span class="h-3 w-3 rounded-full bg-gray-300" />
            <span class="flex-1 text-sm font-medium text-body">{{ t('dashboard.totalRooms') }}</span>
            <span class="text-sm font-bold text-heading">{{ m.totalRooms }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { usePmsStore } from '@/stores/pms'
import { OCCUPANCY_SERIES, TODAY } from '@/data/mock'
import {
  computeMetrics,
  countRoomsByStatus,
  arrivalsToday,
  departuresToday,
  revenueByChannel,
  channelOrder,
  guestById,
  roomTypeById,
} from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/hotel/KpiCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import IconBase from '@/components/ui/IconBase.vue'
import StatusPill from '@/components/hotel/StatusPill.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('dashboard.title')))
const lang = computed(() => locale.value)
const auth = useAuthStore()
const pms = usePmsStore()

const user = computed(() => auth.user)
const rooms = computed(() => pms.rooms)
const reservations = computed(() => pms.reservations)
const roomTypes = computed(() => pms.roomTypes)
const guests = computed(() => pms.guests)

const m = computed(() => computeMetrics(rooms.value, reservations.value, roomTypes.value, TODAY))
const statusCounts = computed(() => countRoomsByStatus(rooms.value))
const arrivals = computed(() => arrivalsToday(reservations.value, TODAY))
const departures = computed(() => departuresToday(reservations.value, TODAY))
const channels = channelOrder()
const channelRev = computed(() => revenueByChannel(reservations.value))

const occupancyArea = computed<ApexOptions>(() => ({
  chart: { type: 'area' },
  xaxis: { categories: OCCUPANCY_SERIES.categories },
  yaxis: { max: 100, labels: { formatter: (v: number) => `${Math.round(v)}%` } },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
  colors: ['#465fff'],
  legend: { show: false },
}))

const channelDonut = computed<ApexOptions>(() => ({
  labels: channels.map((c) => t(`channels.${c}`)),
  legend: { position: 'bottom' },
  colors: ['#465fff', '#12b76a', '#f79009', '#0ba5ec'],
  dataLabels: { enabled: true },
  plotOptions: { pie: { donut: { size: '62%' } } },
}))

const hotelStatus: { key: 'livre' | 'ocupado' | 'reservado' | 'limpeza' | 'manutencao'; color: string }[] = [
  { key: 'livre', color: 'bg-success-500' },
  { key: 'ocupado', color: 'bg-brand-500' },
  { key: 'reservado', color: 'bg-gray-400' },
  { key: 'limpeza', color: 'bg-warning-500' },
  { key: 'manutencao', color: 'bg-error-500' },
]
</script>
