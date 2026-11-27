<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="mb-10 text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-2 text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
      <form class="rounded-2xl border border-themed surface-card p-6" @submit.prevent="handleSubmit">
        <h2 class="text-lg font-semibold text-heading">{{ t('contact.formTitle') }}</h2>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <input required :class="inputCls" :placeholder="t('contactForm.name')" />
          <input required type="email" :class="inputCls" :placeholder="t('contactForm.email')" />
        </div>
        <input :class="`${inputCls} mt-4`" :placeholder="t('contactForm.phone')" />
        <textarea :rows="5" :class="`${inputCls} mt-4`" :placeholder="t('contactForm.message')" />
        <button type="submit" class="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
          <IconBase name="mail" :size="16" /> {{ t('contactForm.send') }}
        </button>
      </form>

      <aside class="space-y-4">
        <div class="rounded-2xl border border-themed surface-card p-6">
          <h2 class="mb-4 text-lg font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
          <ul class="space-y-4">
            <li v-for="i in info" :key="i.label" class="flex items-start gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase :name="i.icon" :size="18" />
              </span>
              <div>
                <p class="text-xs text-muted">{{ i.label }}</p>
                <p class="text-sm font-medium text-heading">{{ i.value }}</p>
              </div>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('nav.contact')))
const ui = useUiStore()

function handleSubmit(e: Event) {
  ui.notifySuccess(t('contactForm.success'))
  ;(e.target as HTMLFormElement).reset()
}

const info = computed(() => [
  { icon: 'map-pin', label: t('contact.address'), value: t('contact.addressValue') },
  { icon: 'phone', label: t('contact.phone'), value: t('contact.phoneValue') },
  { icon: 'mail', label: t('contact.email'), value: t('contact.emailValue') },
  { icon: 'clock', label: t('contact.hours'), value: t('contact.hoursValue') },
])
const inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body'
</script>
