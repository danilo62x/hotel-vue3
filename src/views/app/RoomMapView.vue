<template>
  <div>
    <PageHeader :title="t('roomMap.title')" :subtitle="t('roomMap.subtitle')" />

    <div class="surface-card mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4">
      <StatusLegend />
      <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span>{{ t('roomStatuses.livre') }}: <b class="text-heading">{{ counts.livre }}</b></span>
        <span>{{ t('roomStatuses.ocupado') }}: <b class="text-heading">{{ counts.ocupado }}</b></span>
        <span>{{ t('roomStatuses.limpeza') }}: <b class="text-heading">{{ counts.limpeza }}</b></span>
        <span>{{ t('roomStatuses.manutencao') }}: <b class="text-heading">{{ counts.manutencao }}</b></span>
      </div>
    </div>

    <div class="space-y-6">
      <div v-for="fg in floors" :key="fg.floor" class="surface-card rounded-2xl border p-5">
        <h3 class="mb-4 flex items-center gap-2 text-sm font-semibold text-heading">
          <IconBase name="layers" :size="16" class="text-brand-500" />
          {{ t('roomMap.floor', { floor: fg.floor }) }}
        </h3>
        <div class="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          <RoomStatusTile
            v-for="room in fg.rooms"
            :key="room.id"
            :room="room"
            :type-name="roomTypeById(roomTypes, room.roomTypeId)?.name ?? ''"
            @select="active = room"
          />
        </div>
      </div>
    </div>

    <ModalBase
      v-model="modalOpen"
      :title="active ? t('roomMap.roomTitle', { number: active.number }) : ''"
      :subtitle="activeType?.name"
      size="sm"
    >
      <div v-if="active" class="space-y-4">
        <div class="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2.5 dark:bg-gray-900">
          <span class="text-sm text-muted">{{ t('roomMap.currentStatus') }}</span>
          <StatusPill kind="room" :status="active.status" />
        </div>
        <p class="text-sm font-medium text-heading">{{ t('roomMap.changeStatus') }}</p>
        <div class="grid grid-cols-1 gap-2">
          <button
            v-for="a in ACTIONS"
            :key="a.status"
            type="button"
            :disabled="a.status === active.status"
            class="flex items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium transition disabled:opacity-40"
            :class="a.status === active.status ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed text-body hover:border-brand-300'"
            @click="apply(a.status)"
          >
            <IconBase :name="a.icon" :size="16" :class="a.color" />
            {{ t('roomMap.setTo', { status: t(`roomStatuses.${a.status}`) }) }}
          </button>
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
import { useUiStore } from '@/stores/ui'
import { roomsByFloor, countRoomsByStatus, roomTypeById } from '@/data/query'
import PageHeader from '@/components/app/PageHeader.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import RoomStatusTile from '@/components/hotel/RoomStatusTile.vue'
import StatusLegend from '@/components/hotel/StatusLegend.vue'
import StatusPill from '@/components/hotel/StatusPill.vue'
import type { Room, RoomStatus } from '@/data/types'

const ACTIONS: { status: RoomStatus; icon: string; color: string }[] = [
  { status: 'livre', icon: 'check', color: 'text-success-500' },
  { status: 'ocupado', icon: 'log-in', color: 'text-brand-500' },
  { status: 'limpeza', icon: 'sparkles', color: 'text-warning-500' },
  { status: 'manutencao', icon: 'wrench', color: 'text-error-500' },
  { status: 'reservado', icon: 'calendar', color: 'text-gray-400' },
]

const { t } = useI18n()
usePageTitle(computed(() => t('roomMap.title')))
const pms = usePmsStore()
const ui = useUiStore()

const active = ref<Room | null>(null)
const roomTypes = computed(() => pms.roomTypes)
const floors = computed(() => roomsByFloor(pms.rooms))
const counts = computed(() => countRoomsByStatus(pms.rooms))
const activeType = computed(() => (active.value ? roomTypeById(pms.roomTypes, active.value.roomTypeId) : undefined))

const modalOpen = computed({
  get: () => active.value !== null,
  set: (v: boolean) => {
    if (!v) active.value = null
  },
})

function apply(status: RoomStatus) {
  if (!active.value) return
  pms.setRoomStatus(active.value.id, status)
  ui.notifySuccess(t('roomMap.statusUpdated', { number: active.value.number }))
  active.value = null
}
</script>
