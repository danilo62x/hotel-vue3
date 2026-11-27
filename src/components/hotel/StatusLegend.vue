<template>
  <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
    <span v-for="s in statuses" :key="s" class="inline-flex items-center gap-2 text-xs text-body">
      <span class="h-3 w-3 rounded-full" :class="DOT[s]" />
      {{ t(`roomStatuses.${s}`) }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { RoomStatus } from '@/data/types'

const { t } = useI18n()
const statuses: RoomStatus[] = ['livre', 'ocupado', 'reservado', 'limpeza', 'manutencao']

const DOT: Record<RoomStatus, string> = {
  livre: 'bg-success-500',
  ocupado: 'bg-brand-500',
  limpeza: 'bg-warning-500',
  manutencao: 'bg-error-500',
  reservado: 'bg-gray-400',
}
</script>
