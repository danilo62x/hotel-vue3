<template>
  <button
    type="button"
    class="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:shadow-theme-md"
    @click="emit('select', guest)"
  >
    <Avatar :name="guest.name" size="lg" />
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2">
        <p class="truncate font-semibold text-heading">{{ guest.name }}</p>
        <Badge :color="TIER_COLOR[guest.tier]">{{ t(`tiers.${guest.tier}`) }}</Badge>
      </div>
      <p class="truncate text-sm text-muted">{{ guest.email }}</p>
      <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <IconBase name="phone" :size="13" /> {{ guest.phone }}
        </span>
        <span class="inline-flex items-center gap-1">
          <IconBase name="bed" :size="13" /> {{ t('guests.staysCount', { count: guest.stays }, guest.stays) }}
        </span>
      </div>
    </div>
    <IconBase name="chevron-right" :size="18" class="text-gray-400" />
  </button>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Guest } from '@/data/types'

defineProps<{ guest: Guest }>()
const emit = defineEmits<{ (e: 'select', guest: Guest): void }>()

const { t } = useI18n()

const TIER_COLOR = { ouro: 'warning', prata: 'gray', bronze: 'brand' } as const
</script>
