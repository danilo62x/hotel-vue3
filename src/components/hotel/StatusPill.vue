<template>
  <Badge :color="color" dot>{{ label }}</Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { ReservationStatus, RoomStatus } from '@/data/types'

type BadgeColor = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const props = withDefaults(
  defineProps<{
    kind?: 'reservation' | 'room'
    status: ReservationStatus | RoomStatus
  }>(),
  { kind: 'reservation' }
)

const { t } = useI18n()

const RESERVATION_COLOR: Record<ReservationStatus, BadgeColor> = {
  confirmada: 'brand',
  checkin: 'success',
  checkout: 'gray',
  cancelada: 'error',
  noshow: 'warning',
}

const ROOM_COLOR: Record<RoomStatus, BadgeColor> = {
  livre: 'success',
  ocupado: 'brand',
  limpeza: 'warning',
  manutencao: 'error',
  reservado: 'gray',
}

const color = computed<BadgeColor>(() =>
  props.kind === 'room'
    ? ROOM_COLOR[props.status as RoomStatus]
    : RESERVATION_COLOR[props.status as ReservationStatus]
)

const label = computed(() =>
  props.kind === 'room' ? t(`roomStatuses.${props.status}`) : t(`reservationStatuses.${props.status}`)
)
</script>
