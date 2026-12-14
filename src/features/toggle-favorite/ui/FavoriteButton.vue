<script setup lang="ts">
import { computed } from 'vue'
import { useFavoritesStore, type Breed } from '../../../entities/breed'

const props = withDefaults(
  defineProps<{
    breed: Breed
    variant?: 'icon' | 'button'
  }>(),
  {
    variant: 'icon',
  },
)

const favoritesStore = useFavoritesStore()

const active = computed(() => favoritesStore.isFavorite(props.breed.id))

const label = computed(() =>
  active.value ? 'Remove from favorites' : 'Add to favorites',
)

const buttonText = computed(() =>
  active.value ? 'In favorites' : 'Add to favorites',
)

const handleClick = () => {
  favoritesStore.toggleFavorite(props.breed)
}
</script>

<template>
  <button
    type="button"
    class="favorite-button"
    :class="[
      `favorite-button--${variant}`,
      { 'favorite-button--active': active },
    ]"
    :aria-pressed="active"
    :aria-label="label"
    :title="label"
    @click.stop="handleClick"
  >
    <i
      class="favorite-button__icon pi"
      :class="active ? 'pi-heart-fill' : 'pi-heart'"
      aria-hidden="true"
    />
    <span
      v-if="variant === 'button'"
      class="favorite-button__label"
    >
      {{ buttonText }}
    </span>
  </button>
</template>

<style lang="scss" scoped src="./FavoriteButton.scss"></style>