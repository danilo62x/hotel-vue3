<template>
  <div class="surface-card flex flex-wrap items-center gap-3 rounded-xl border p-3">
    <div v-if="search" class="relative min-w-[200px] flex-1">
      <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
        <IconBase name="search" :size="16" />
      </span>
      <input
        :value="search.value"
        :placeholder="search.placeholder ?? t('common.search')"
        class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
        @input="search.onChange(($event.target as HTMLInputElement).value)"
      />
    </div>
    <select
      v-for="(s, i) in selects"
      :key="i"
      :value="s.value"
      class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
      @change="s.onChange(($event.target as HTMLSelectElement).value)"
    >
      <option v-for="o in s.options" :key="o.value" :value="o.value" class="bg-white dark:bg-gray-dark">
        {{ o.label }}
      </option>
    </select>
    <slot />
    <button
      v-if="onClear"
      type="button"
      class="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-brand-600"
      @click="onClear()"
    >
      <IconBase name="x" :size="14" /> {{ t('common.clearFilters') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'

interface SelectFilter {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}

defineProps<{
  search?: { value: string; onChange: (v: string) => void; placeholder?: string }
  selects?: SelectFilter[]
  onClear?: () => void
}>()

const { t } = useI18n()
</script>
