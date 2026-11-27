<template>
  <button
    type="button"
    :title="`${room.number} · ${typeName} · ${t(`roomStatuses.${room.status}`)}`"
    class="flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition hover:shadow-theme-md focus-ring"
    :class="TILE[room.status]"
    @click="emit('select', room)"
  >
    <div class="flex w-full items-center justify-between">
      <span class="text-sm font-bold">{{ room.number }}</span>
      <IconBase :name="ICON[room.status]" :size="15" />
    </div>
    <span class="truncate text-[11px] opacity-80">{{ typeName }}</span>
  </button>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import type { Room, RoomStatus } from '@/data/types'

defineProps<{ room: Room; typeName: string }>()
const emit = defineEmits<{ (e: 'select', room: Room): void }>()

const { t } = useI18n()

const TILE: Record<RoomStatus, string> = {
  livre: 'border-success-200 bg-success-50 text-success-700 dark:border-success-500/30 dark:bg-success-500/10 dark:text-success-400',
  ocupado: 'border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300',
  limpeza: 'border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-400',
  manutencao: 'border-error-200 bg-error-50 text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400',
  reservado: 'border-gray-200 bg-gray-100 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300',
}

const ICON: Record<RoomStatus, string> = {
  livre: 'bed',
  ocupado: 'users',
  limpeza: 'sparkles',
  manutencao: 'wrench',
  reservado: 'calendar',
}
</script>
