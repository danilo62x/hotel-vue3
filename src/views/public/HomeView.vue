<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0">
        <img :src="photoUrl('master-suite', 2, 1600, 900)" alt="" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-r from-gray-950/85 via-gray-950/60 to-gray-950/30" />
      </div>
      <div class="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div class="max-w-2xl">
          <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            <IconBase name="star" :size="13" /> {{ t('home.heroBadge') }}
          </span>
          <h1 class="mt-5 text-title-md font-bold text-white sm:text-title-lg">{{ t('home.heroTitle') }}</h1>
          <p class="mt-4 max-w-xl text-lg text-gray-200">{{ t('home.heroSubtitle') }}</p>
        </div>

        <div class="mt-10 max-w-4xl rounded-2xl bg-white/95 p-5 shadow-theme-xl backdrop-blur dark:bg-gray-dark/95">
          <BookingWidget variant="row" :submit-label="t('home.checkAvailability')" @submit="router.push('/quartos')" />
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="border-b border-themed surface-card">
      <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div v-for="s in stats" :key="s.key" class="text-center">
          <p class="text-title-sm font-bold text-brand-500">{{ s.value }}</p>
          <p class="mt-1 text-sm text-muted">{{ t(`home.stats.${s.key}`) }}</p>
        </div>
      </div>
    </section>

    <!-- Featured rooms -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-8 text-center">
        <h2 class="text-title-sm font-bold text-heading">{{ t('home.featuredTitle') }}</h2>
        <p class="mt-2 text-muted">{{ t('home.featuredSubtitle') }}</p>
      </div>
      <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <RoomTypeCard v-for="rt in featured" :key="rt.id" :room-type="rt" />
      </div>
      <div class="mt-8 text-center">
        <button
          type="button"
          class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="router.push('/quartos')"
        >
          {{ t('home.viewAllRooms') }} <IconBase name="arrow-right" :size="16" />
        </button>
      </div>
    </section>

    <!-- Amenities -->
    <section class="border-y border-themed surface-card">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mb-8 text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.amenitiesTitle') }}</h2>
          <p class="mt-2 text-muted">{{ t('home.amenitiesSubtitle') }}</p>
        </div>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div
            v-for="a in HOTEL_AMENITIES.slice(0, 12)"
            :key="a.key"
            class="flex flex-col items-center gap-2 rounded-xl border border-themed p-4 text-center"
          >
            <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase :name="a.icon" :size="20" />
            </span>
            <span class="text-xs font-medium text-body">{{ t(`hotelAmenities.${a.key}`) }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Gallery -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-8 text-center">
        <h2 class="text-title-sm font-bold text-heading">{{ t('home.galleryTitle') }}</h2>
        <p class="mt-2 text-muted">{{ t('home.gallerySubtitle') }}</p>
      </div>
      <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div
          v-for="(slug, i) in gallery"
          :key="i"
          class="overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800"
          :class="i % 5 === 0 ? 'col-span-2 row-span-2' : ''"
        >
          <img
            :src="photoUrl(slug, (i % 5) + 1, 500, 500)"
            alt=""
            loading="lazy"
            class="aspect-square h-full w-full object-cover transition hover:scale-105"
          />
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section class="border-y border-themed surface-card">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mb-8 text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.testimonialsTitle') }}</h2>
          <p class="mt-2 text-muted">{{ t('home.testimonialsSubtitle') }}</p>
        </div>
        <div class="grid gap-6 md:grid-cols-3">
          <figure v-for="tm in TESTIMONIALS" :key="tm.key" class="rounded-2xl border border-themed p-6">
            <div class="flex gap-1 text-warning-400">
              <IconBase v-for="i in 5" :key="i" name="star" :size="16" class="fill-current" />
            </div>
            <blockquote class="mt-4 text-sm text-body">“{{ t(`testimonials.${tm.key}`) }}”</blockquote>
            <figcaption class="mt-4 flex items-center gap-3">
              <Avatar :name="t(`testimonials.${tm.key}Name`)" size="sm" />
              <div>
                <p class="text-sm font-semibold text-heading">{{ t(`testimonials.${tm.key}Name`) }}</p>
                <p class="text-xs text-muted">{{ t(`testimonials.${tm.key}Role`) }}</p>
              </div>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- Location -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.locationTitle') }}</h2>
          <p class="mt-3 text-muted">{{ t('home.locationText') }}</p>
          <ul class="mt-5 space-y-3 text-sm">
            <li class="flex items-center gap-3 text-body"><IconBase name="map-pin" :size="18" class="text-brand-500" /> {{ t('contact.addressValue') }}</li>
            <li class="flex items-center gap-3 text-body"><IconBase name="phone" :size="18" class="text-brand-500" /> {{ t('contact.phoneValue') }}</li>
            <li class="flex items-center gap-3 text-body"><IconBase name="mail" :size="18" class="text-brand-500" /> {{ t('contact.emailValue') }}</li>
          </ul>
        </div>
        <div class="relative overflow-hidden rounded-2xl border border-themed">
          <img :src="photoUrl('deluxe-vista-mar', 3, 800, 500)" alt="" class="h-full w-full object-cover" />
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="bg-brand-500">
      <div class="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8">
        <h2 class="text-title-sm font-bold text-white">{{ t('home.ctaTitle') }}</h2>
        <p class="mt-2 text-brand-100">{{ t('home.ctaSubtitle') }}</p>
        <button
          type="button"
          class="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          @click="router.push('/quartos')"
        >
          <IconBase name="concierge-bell" :size="18" /> {{ t('home.ctaButton') }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmsStore } from '@/stores/pms'
import { HOTEL_AMENITIES, TESTIMONIALS, photoUrl } from '@/data/mock'
import BookingWidget from '@/components/hotel/BookingWidget.vue'
import RoomTypeCard from '@/components/hotel/RoomTypeCard.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'

const { t } = useI18n()
usePageTitle()
const router = useRouter()
const pms = usePmsStore()

const featured = computed(() => pms.roomTypes.filter((r) => r.featured).slice(0, 3))

const stats = [
  { value: '120+', key: 'rooms' },
  { value: '4.8', key: 'rating' },
  { value: '60k', key: 'guests' },
  { value: '15', key: 'years' },
]

const gallery = [
  'deluxe-vista-mar', 'family-suite', 'master-suite', 'superior-twin',
  'standard-casal', 'studio-executivo', 'deluxe-vista-mar', 'master-suite',
]
</script>
