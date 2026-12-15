<script setup lang="ts">
import Button from 'primevue/button'

withDefaults(
  defineProps<{
    title: string
    description?: string
    icon?: string
    actionLabel?: string
    actionIcon?: string
  }>(),
  {
    description: '',
    icon: 'pi-inbox',
    actionLabel: '',
    actionIcon: '',
  },
)

const emit = defineEmits<{
  action: []
}>()

function handleAction(): void {
  emit('action')
}
</script>

<template>
  <div
    class="empty-state"
    role="status"
    aria-live="polite"
  >
    <div class="empty-state__icon">
      <slot name="icon">
        <i
          class="pi"
          :class="icon"
          aria-hidden="true"
        />
      </slot>
    </div>

    <h2 class="empty-state__title">
      {{ title }}
    </h2>

    <p
      v-if="description"
      class="empty-state__description"
    >
      {{ description }}
    </p>

    <div
      v-if="$slots.default || actionLabel"
      class="empty-state__actions"
    >
      <slot>
        <Button
          :label="actionLabel"
          :icon="actionIcon || undefined"
          class="empty-state__button"
          @click="handleAction"
        />
      </slot>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./EmptyState.scss"></style>