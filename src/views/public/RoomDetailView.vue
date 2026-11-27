<template>
  <div v-if="!rt" class="mx-auto max-w-3xl px-4 py-20">
    <EmptyState icon="bed" :title="t('detail.notFound')" :description="t('detail.notFoundDesc')">
      <template #action>
        <RouterLink to="/quartos" class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white">
          <IconBase name="arrow-left" :size="16" /> {{ t('detail.backToRooms') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <div class="mb-5">
      <Breadcrumb
        :items="[
          { label: t('nav.home'), href: '/', icon: 'home' },
          { label: t('nav.rooms'), href: '/quartos' },
          { label: rt.name },
        ]"
      />
    </div>

    <RoomGallery :slug="rt.slug" :count="rt.photos" :alt="rt.name" />

    <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <!-- Main -->
      <div>
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="text-2xl font-bold text-heading">{{ rt.name }}</h1>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          <span class="inline-flex items-center gap-1.5"><IconBase name="users" :size="16" /> {{ t('booking.guestCount', { count: rt.capacity }, rt.capacity) }}</span>
          <span class="inline-flex items-center gap-1.5"><IconBase name="bed" :size="16" /> {{ t(`beds.${rt.bed}`) }}</span>
          <span class="inline-flex items-center gap-1.5"><IconBase name="maximize" :size="16" /> {{ rt.size }} m²</span>
        </div>

        <div class="mt-6">
          <h2 class="text-lg font-semibold text-heading">{{ t('detail.description') }}</h2>
          <p class="mt-2 text-body">{{ rt.description }}</p>
        </div>

        <div class="mt-8">
          <h2 class="text-lg font-semibold text-heading">{{ t('detail.amenities') }}</h2>
          <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div
              v-for="a in rt.amenities"
              :key="a"
              class="flex items-center gap-2.5 rounded-lg border border-themed p-3 text-sm text-body"
            >
              <IconBase :name="AMENITY_ICON[a] ?? 'check'" :size="18" class="text-brand-500" />
              {{ t(`amenities.${a}`) }}
            </div>
          </div>
        </div>

        <div class="mt-8">
          <h2 class="text-lg font-semibold text-heading">{{ t('detail.availability') }}</h2>
          <p class="mt-1 text-sm text-muted">{{ t('detail.availabilityHint') }}</p>
          <div class="mt-4 rounded-2xl border border-themed surface-card p-5">
            <AvailabilityCalendar
              :entries="span"
              :lang="lang"
              :selected-check-in="booking.checkIn"
              :selected-check-out="booking.checkOut"
              @pick="(date) => booking.setDates(date, addDays(date, Math.max(1, n)))"
            />
          </div>
        </div>
      </div>

      <!-- Booking sidebar -->
      <aside class="lg:sticky lg:top-24 lg:self-start">
        <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm">
          <div class="flex items-baseline justify-between">
            <p class="text-2xl font-bold text-heading">
              {{ formatCurrency(rt.baseRate, lang) }}
              <span class="text-sm font-normal text-muted"> {{ t('common.perNight') }}</span>
            </p>
          </div>

          <div v-if="step === 'dates'" class="mt-4 space-y-4">
            <BookingWidget variant="stacked" />
            <div class="rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-900">
              <div class="flex justify-between text-muted">
                <span>{{ formatCurrency(rt.baseRate, lang) }} × {{ t('booking.nights', { count: n }, n) }}</span>
                <span class="text-heading">{{ formatCurrency(total, lang) }}</span>
              </div>
              <div class="mt-2 flex justify-between border-t border-themed pt-2 font-semibold">
                <span class="text-heading">{{ t('detail.total') }}</span>
                <span class="text-heading">{{ formatCurrency(total, lang) }}</span>
              </div>
            </div>
            <p
              v-if="!available"
              class="rounded-lg bg-warning-50 px-3 py-2 text-xs text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
            >
              {{ t('detail.notAvailable') }}
            </p>
            <button
              type="button"
              :disabled="!available || n < 1"
              class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
              @click="step = 'details'"
            >
              {{ t('detail.book') }}
            </button>
          </div>

          <div v-else-if="step === 'details'" class="mt-4 space-y-3">
            <p class="text-sm font-medium text-heading">{{ t('detail.guestDetails') }}</p>
            <input v-model="form.name" :class="inputCls" :placeholder="t('detail.fullName')" />
            <input v-model="form.email" :class="inputCls" type="email" :placeholder="t('detail.email')" />
            <input v-model="form.phone" :class="inputCls" :placeholder="t('detail.phone')" />
            <input v-model="form.document" :class="inputCls" :placeholder="t('detail.document')" />
            <div class="rounded-xl bg-gray-50 p-3 text-sm dark:bg-gray-900">
              <div class="flex justify-between font-semibold">
                <span class="text-heading">{{ t('detail.total') }}</span>
                <span class="text-heading">{{ formatCurrency(total, lang) }}</span>
              </div>
            </div>
            <div class="flex gap-2">
              <button type="button" class="flex h-11 flex-1 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body" @click="step = 'dates'">
                {{ t('common.back') }}
              </button>
              <button
                type="button"
                :disabled="!form.name || !form.email"
                class="flex h-11 flex-1 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white disabled:opacity-50"
                @click="handleConfirm"
              >
                {{ t('detail.confirm') }}
              </button>
            </div>
          </div>

          <div v-else-if="step === 'done' && confirmation" class="mt-4 flex flex-col items-center py-4 text-center">
            <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
              <IconBase name="check-circle" :size="28" />
            </span>
            <p class="mt-4 font-semibold text-heading">{{ t('detail.confirmed') }}</p>
            <p class="mt-1 text-sm text-muted">{{ t('detail.confirmedDesc') }}</p>
            <p class="mt-3 rounded-lg bg-gray-50 px-4 py-2 text-sm font-bold text-brand-600 dark:bg-gray-900">{{ confirmation.code }}</p>
            <div class="mt-4 w-full space-y-1.5 rounded-xl border border-themed p-3 text-left text-sm">
              <div class="flex justify-between"><span class="text-muted">{{ rt.name }}</span></div>
              <div class="flex justify-between"><span class="text-muted">{{ t('booking.checkIn') }}</span><span class="text-heading">{{ booking.checkIn }}</span></div>
              <div class="flex justify-between"><span class="text-muted">{{ t('booking.checkOut') }}</span><span class="text-heading">{{ booking.checkOut }}</span></div>
              <div class="flex justify-between border-t border-themed pt-1.5 font-semibold"><span class="text-heading">{{ t('detail.total') }}</span><span class="text-heading">{{ formatCurrency(total, lang) }}</span></div>
            </div>
            <RouterLink to="/quartos" class="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700">
              {{ t('detail.backToRooms') }}
            </RouterLink>
          </div>
        </div>
      </aside>
    </div>

    <!-- Similar -->
    <div class="mt-14">
      <h2 class="mb-6 text-lg font-semibold text-heading">{{ t('detail.similar') }}</h2>
      <div class="grid gap-6 md:grid-cols-3">
        <RoomTypeCard v-for="r in similar" :key="r.id" :room-type="r" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { useBookingStore } from '@/stores/booking'
import { roomTypeBySlug, ratesForType, quoteStay, isAvailable } from '@/data/query'
import { formatCurrency, nights, addDays } from '@/lib/format'
import RoomGallery from '@/components/hotel/RoomGallery.vue'
import BookingWidget from '@/components/hotel/BookingWidget.vue'
import AvailabilityCalendar from '@/components/hotel/AvailabilityCalendar.vue'
import RoomTypeCard from '@/components/hotel/RoomTypeCard.vue'
import Breadcrumb from '@/components/ui/Breadcrumb.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

type Step = 'dates' | 'details' | 'done'

const AMENITY_ICON: Record<string, string> = {
  wifi: 'wifi', ac: 'snowflake', tv: 'tv', minibar: 'coffee', safe: 'lock', balcony: 'maximize',
  bathtub: 'wave', seaView: 'wave', cityView: 'building', workspace: 'briefcase', coffee: 'coffee',
  jacuzzi: 'wave', livingRoom: 'home', kitchenette: 'coffee', sofaBed: 'bed',
}

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
const route = useRoute()
const pms = usePmsStore()
const booking = useBookingStore()

const rt = computed(() => roomTypeBySlug(pms.roomTypes, String(route.params.slug)))
usePageTitle(computed(() => rt.value?.name))

const step = ref<Step>('dates')
const form = ref({ name: '', email: '', phone: '', document: '' })
const confirmation = ref<{ code: string } | null>(null)

const span = computed(() => (rt.value ? ratesForType(pms.rates, rt.value.id, undefined, undefined).slice(0, 14) : []))
const n = computed(() => nights(booking.checkIn, booking.checkOut))
const total = computed(() => (rt.value ? quoteStay(pms.rates, rt.value.id, booking.checkIn, booking.checkOut, rt.value.baseRate) : 0))
const available = computed(() => (rt.value ? isAvailable(pms.rates, rt.value.id, booking.checkIn, booking.checkOut) : false))
const similar = computed(() => (rt.value ? pms.roomTypes.filter((r) => r.id !== rt.value!.id).slice(0, 3) : []))

const inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body'

function handleConfirm() {
  if (!rt.value) return
  const guest = pms.addGuest({
    name: form.value.name,
    email: form.value.email,
    phone: form.value.phone,
    document: form.value.document,
    country: 'BR',
    tier: 'bronze',
    notes: '',
  })
  const res = pms.createReservation({
    guestId: guest.id,
    roomTypeId: rt.value.id,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    guests: booking.guests,
    channel: 'direto',
    notes: t('detail.bookedOnline'),
  })
  confirmation.value = { code: res.code }
  step.value = 'done'
}
</script>
