<template>
  <div>
    <PageHeader :title="t('guests.title')" :subtitle="t('guests.subtitle')" />

    <div class="mb-4">
      <FilterBar
        :search="{ value: query, onChange: (v) => { query = v; page = 1 }, placeholder: t('guests.searchPlaceholder') }"
        :selects="[
          {
            value: tier,
            onChange: (v) => { tier = v; page = 1 },
            options: [
              { value: '', label: t('guests.allTiers') },
              { value: 'ouro', label: t('tiers.ouro') },
              { value: 'prata', label: t('tiers.prata') },
              { value: 'bronze', label: t('tiers.bronze') },
            ],
          },
        ]"
        :on-clear="() => { query = ''; tier = ''; page = 1 }"
      />
    </div>

    <p class="mb-4 text-sm text-muted">{{ t('guests.resultsCount', { count: filtered.length }, filtered.length) }}</p>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <GuestCard v-for="g in pageItems" :key="g.id" :guest="g" @select="selected = $event" />
    </div>

    <div class="mt-6">
      <Pagination :page="safePage" :page-count="pageCount" @page="page = $event" />
    </div>

    <ModalBase v-model="modalOpen" :title="t('guests.profile')" size="lg">
      <div v-if="selected" class="space-y-6">
        <div class="flex items-center gap-4">
          <Avatar :name="selected.name" size="xl" />
          <div>
            <div class="flex items-center gap-2">
              <p class="text-lg font-semibold text-heading">{{ selected.name }}</p>
              <Badge :color="TIER_COLOR[selected.tier]">{{ t(`tiers.${selected.tier}`) }}</Badge>
            </div>
            <p class="text-sm text-muted">{{ selected.country }} · {{ t('guests.staysCount', { count: selected.stays }, selected.stays) }}</p>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="flex items-center gap-3"><IconBase name="mail" :size="16" class="text-muted" /> <span class="text-sm text-body">{{ selected.email }}</span></div>
          <div class="flex items-center gap-3"><IconBase name="phone" :size="16" class="text-muted" /> <span class="text-sm text-body">{{ selected.phone }}</span></div>
          <div class="flex items-center gap-3"><IconBase name="file-text" :size="16" class="text-muted" /> <span class="text-sm text-body">{{ selected.document }}</span></div>
        </div>

        <div v-if="selected.notes" class="rounded-lg bg-gray-50 p-3 text-sm text-body dark:bg-gray-900">{{ selected.notes }}</div>

        <div>
          <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ t('guests.history') }}</p>
          <p v-if="history.length === 0" class="text-sm text-muted">{{ t('guests.noHistory') }}</p>
          <ul v-else class="divide-y divide-themed">
            <li v-for="r in history" :key="r.id" class="flex items-center gap-3 py-2.5">
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-heading">{{ r.code }} · {{ roomTypeById(roomTypes, r.roomTypeId)?.name }}</p>
                <p class="text-xs text-muted">{{ formatDate(r.checkIn, lang) }} → {{ formatDate(r.checkOut, lang) }}</p>
              </div>
              <span class="text-sm font-medium text-heading">{{ formatCurrency(r.total, lang) }}</span>
              <StatusPill :status="r.status" />
            </li>
          </ul>
        </div>
      </div>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { roomTypeById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import GuestCard from '@/components/hotel/GuestCard.vue'
import FilterBar from '@/components/hotel/FilterBar.vue'
import Pagination from '@/components/ui/Pagination.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import StatusPill from '@/components/hotel/StatusPill.vue'
import type { Guest } from '@/data/types'

const TIER_COLOR = { ouro: 'warning', prata: 'gray', bronze: 'brand' } as const
const PAGE_SIZE = 9

const { t, locale } = useI18n()
usePageTitle(computed(() => t('guests.title')))
const lang = computed(() => locale.value)
const pms = usePmsStore()

const query = ref('')
const tier = ref('')
const page = ref(1)
const selected = ref<Guest | null>(null)

const roomTypes = computed(() => pms.roomTypes)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return pms.guests.filter((g) => {
    if (tier.value && g.tier !== tier.value) return false
    if (!q) return true
    return g.name.toLowerCase().includes(q) || g.email.toLowerCase().includes(q) || g.document.toLowerCase().includes(q)
  })
})

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const safePage = computed(() => Math.min(page.value, pageCount.value))
const pageItems = computed(() => filtered.value.slice((safePage.value - 1) * PAGE_SIZE, safePage.value * PAGE_SIZE))

const history = computed(() => (selected.value ? pms.reservations.filter((r) => r.guestId === selected.value!.id) : []))

const modalOpen = computed({
  get: () => selected.value !== null,
  set: (v: boolean) => { if (!v) selected.value = null },
})
</script>
