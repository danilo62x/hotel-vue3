<template>
  <Teleport to="body">
    <div
      v-if="reservation"
      class="fixed inset-0 z-[80] flex justify-end bg-gray-900/50"
      @click.self="emit('close')"
    >
      <aside class="surface-card flex h-full w-full max-w-md flex-col border-l shadow-theme-xl">
        <header class="flex items-center justify-between border-b border-themed px-5 py-4">
          <div>
            <h3 class="text-base font-semibold text-heading">{{ reservation.code }}</h3>
            <div class="mt-1"><StatusPill :status="reservation.status" /></div>
          </div>
          <button
            type="button"
            class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <IconBase name="x" :size="20" />
          </button>
        </header>

        <div class="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <div class="flex items-center gap-3">
            <Avatar :name="guest?.name" size="lg" />
            <div>
              <p class="text-lg font-semibold text-heading">{{ guest?.name }}</p>
              <p class="text-sm text-muted">{{ guest?.email }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <DrawerField icon="calendar" :label="t('booking.checkIn')" :value="formatDate(reservation.checkIn, lang)" />
            <DrawerField icon="calendar" :label="t('booking.checkOut')" :value="formatDate(reservation.checkOut, lang)" />
            <DrawerField icon="bed" :label="t('reservations.roomType')" :value="rt?.name ?? '—'" />
            <DrawerField icon="door" :label="t('reservations.room')" :value="room ? room.number : t('reservations.unassigned')" />
            <DrawerField icon="users" :label="t('booking.guests')" :value="t('booking.guestCount', { count: reservation.guests }, reservation.guests)" />
            <DrawerField icon="globe" :label="t('reservations.channel')" :value="t(`channels.${reservation.channel}`)" />
          </div>

          <div class="rounded-xl border border-themed p-4">
            <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ t('reservations.billing') }}</p>
            <div class="space-y-1.5 text-sm">
              <div class="flex justify-between">
                <span class="text-muted">{{ t('reservations.nights', { count: n }, n) }}</span>
                <span class="text-heading">{{ formatCurrency(reservation.total, lang) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted">{{ t('reservations.paid') }}</span>
                <span class="text-success-600">{{ formatCurrency(reservation.paid, lang) }}</span>
              </div>
              <div class="flex justify-between border-t border-themed pt-1.5 font-semibold">
                <span class="text-heading">{{ t('reservations.balance') }}</span>
                <span :class="balance > 0 ? 'text-error-600' : 'text-success-600'">{{ formatCurrency(balance, lang) }}</span>
              </div>
            </div>
          </div>

          <div v-if="reservation.notes">
            <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ t('reservations.notes') }}</p>
            <p class="rounded-lg bg-gray-50 p-3 text-sm text-body dark:bg-gray-900">{{ reservation.notes }}</p>
          </div>

          <div>
            <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{{ t('reservations.changeStatus') }}</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="s in STATUSES"
                :key="s"
                type="button"
                class="rounded-lg border px-3 py-1.5 text-sm font-medium transition"
                :class="reservation.status === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'"
                @click="changeStatus(s)"
              >
                {{ t(`reservationStatuses.${s}`) }}
              </button>
            </div>
          </div>

          <Badge v-if="guest && guest.tier === 'ouro'" color="warning" icon="star">{{ t('reservations.vipGuest') }}</Badge>
        </div>
      </aside>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, watch, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { guestById, roomById, roomTypeById } from '@/data/query'
import { formatCurrency, formatDate, nights } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import StatusPill from './StatusPill.vue'
import DrawerField from './DrawerField.vue'
import type { Reservation, ReservationStatus } from '@/data/types'

const props = defineProps<{ reservation: Reservation | null }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
const pms = usePmsStore()
const ui = useUiStore()

const STATUSES: ReservationStatus[] = ['confirmada', 'checkin', 'checkout', 'cancelada', 'noshow']

const guest = computed(() => (props.reservation ? guestById(pms.guests, props.reservation.guestId) : undefined))
const rt = computed(() => (props.reservation ? roomTypeById(pms.roomTypes, props.reservation.roomTypeId) : undefined))
const room = computed(() => (props.reservation ? roomById(pms.rooms, props.reservation.roomId) : undefined))
const n = computed(() => (props.reservation ? nights(props.reservation.checkIn, props.reservation.checkOut) : 0))
const balance = computed(() => (props.reservation ? props.reservation.total - props.reservation.paid : 0))

function changeStatus(s: ReservationStatus) {
  if (!props.reservation) return
  pms.setReservationStatus(props.reservation.id, s)
  ui.notifySuccess(t('reservations.statusUpdated'))
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.reservation) emit('close')
}

watch(
  () => props.reservation,
  (r) => {
    document.body.style.overflow = r ? 'hidden' : ''
  }
)

document.addEventListener('keydown', onKey)
onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>
