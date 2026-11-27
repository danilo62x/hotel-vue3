<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />
    <div class="surface-card rounded-2xl border p-6">
      <Tabs v-model="tab" :tabs="tabItems">
        <!-- Profile -->
        <template #tab-0>
          <Form :initial-values="profileValues" class="max-w-xl space-y-4" @submit="onProfileSubmit">
            <div class="flex items-center gap-4">
              <Avatar :name="user?.name" size="lg" />
              <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ t('settings.profile.changePhoto') }}
              </button>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <FormField name="name" :label="t('settings.profile.name')" />
              <FormField name="email" :label="t('settings.profile.email')" type="email" />
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <FormField name="role" :label="t('settings.profile.role')" />
              <FormField name="phone" :label="t('settings.profile.phone')" />
            </div>
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('settings.profile.save') }}
            </button>
          </Form>
        </template>

        <!-- Hotel -->
        <template #tab-1>
          <div class="space-y-6">
            <Form :initial-values="hotelValues" class="max-w-xl space-y-4" @submit="onHotelSubmit">
              <FormField name="hotelName" :label="t('settings.hotel.hotelName')" />
              <div class="grid gap-4 sm:grid-cols-2">
                <FormField name="checkInTime" :label="t('settings.hotel.checkInTime')" type="time" />
                <FormField name="checkOutTime" :label="t('settings.hotel.checkOutTime')" type="time" />
              </div>
              <FormField name="address" :label="t('settings.hotel.address')" />
              <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                {{ t('common.save') }}
              </button>
            </Form>

            <div>
              <p class="mb-3 text-sm font-semibold text-heading">{{ t('settings.hotel.roomTypes') }}</p>
              <ul class="divide-y divide-themed rounded-xl border border-themed">
                <li v-for="rt in roomTypes" :key="rt.id" class="flex items-center gap-3 px-4 py-3">
                  <div class="flex-1">
                    <p class="text-sm font-medium text-heading">{{ rt.name }}</p>
                    <p class="text-xs text-muted">{{ t('settings.hotel.roomCount', { count: roomCount(rt.id) }, roomCount(rt.id)) }} · {{ rt.size }} m²</p>
                  </div>
                  <span class="text-sm font-semibold text-heading">{{ formatCurrency(rt.baseRate, lang) }}</span>
                  <Badge :color="rt.featured ? 'brand' : 'gray'">{{ rt.featured ? t('rooms.featured') : t(`beds.${rt.bed}`) }}</Badge>
                </li>
              </ul>
            </div>
          </div>
        </template>

        <!-- Notifications -->
        <template #tab-2>
          <div class="max-w-xl">
            <div
              v-for="row in notifRows"
              :key="row.key"
              class="flex items-center justify-between border-b border-themed py-4 last:border-0"
            >
              <div>
                <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${row.key}`) }}</p>
                <p class="text-xs text-muted">{{ t(`settings.notifications.${row.key}Desc`) }}</p>
              </div>
              <SwitchToggle :model-value="notif[row.key]" @update:model-value="(v) => (notif[row.key] = v)" />
            </div>
            <button
              type="button"
              class="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
              @click="ui.notifySuccess(t('settings.notifications.saved'))"
            >
              {{ t('common.save') }}
            </button>
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Form } from 'vee-validate'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { usePmsStore } from '@/stores/pms'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import FormField from '@/components/ui/FormField.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('settings.title')))
const lang = computed(() => locale.value)
const auth = useAuthStore()
const pms = usePmsStore()
const ui = useUiStore()

const tab = ref(0)
const user = computed(() => auth.user)
const roomTypes = computed(() => pms.roomTypes)

type NotifKey = 'newReservation' | 'checkinReminder' | 'lowAvailability' | 'dailyReport'
const notif = reactive<Record<NotifKey, boolean>>({
  newReservation: true,
  checkinReminder: true,
  lowAvailability: false,
  dailyReport: true,
})
const notifRows: { key: NotifKey }[] = [
  { key: 'newReservation' },
  { key: 'checkinReminder' },
  { key: 'lowAvailability' },
  { key: 'dailyReport' },
]

const tabItems = computed<TabItem[]>(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.hotel'), icon: 'building' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
])

const profileValues = computed(() => ({
  name: user.value?.name ?? '',
  email: user.value?.email ?? '',
  role: user.value?.role ?? '',
  phone: user.value?.phone ?? '',
}))

const hotelValues = computed(() => ({
  hotelName: 'Hotel Vista Mar',
  checkInTime: '14:00',
  checkOutTime: '12:00',
  address: t('contact.addressValue'),
}))

function roomCount(id: number) {
  return pms.rooms.filter((r) => r.roomTypeId === id).length
}

function onProfileSubmit(values: Record<string, any>) {
  auth.updateProfile(values)
  ui.notifySuccess(t('settings.profile.saved'))
}

function onHotelSubmit() {
  ui.notifySuccess(t('settings.hotel.saved'))
}
</script>
