<script setup lang="ts">
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import type { Breed } from '../model/types'
import { prefetchBreed } from '../model/breedCache'

const props = withDefaults(
  defineProps<{
    breed: Breed
    compact?: boolean
  }>(),
  {
    compact: false,
  },
)

const router = useRouter()

function handlePrefetch(): void {
  prefetchBreed(props.breed.id)
}

function handleOpenDetails(): void {
  void router.push({
    name: 'breed-details',
    params: { id: props.breed.id },
  })
}
</script>

<template>
  <Card
    class="breed-card"
    :class="{ 'breed-card--compact': compact }"
    role="link"
    tabindex="0"
    :aria-label="`View details for ${breed.name}`"
    @mouseenter="handlePrefetch"
    @focusin="handlePrefetch"
    @click="handleOpenDetails"
    @keydown.enter.prevent="handleOpenDetails"
    @keydown.space.prevent="handleOpenDetails"
  >
    <template #header>
      <div class="breed-card__image-wrapper">
        <img
          v-if="breed.images?.[0]?.url"
          :src="breed.images[0].url"
          :alt="breed.name"
          class="breed-card__image"
        >
        <div
          v-else
          class="breed-card__image-placeholder"
        >
          No image available
        </div>

        <div
          v-if="$slots.action"
          class="breed-card__action"
        >
          <slot name="action" />
        </div>
      </div>
    </template>

    <template #title>
      <h3 class="breed-card__title">
        {{ breed.name }}
      </h3>
    </template>

    <template #content>
      <div class="breed-card__content">
        <p
          v-if="!compact"
          class="breed-card__description"
        >
          {{ breed.description || 'No description available.' }}
        </p>

        <div class="breed-card__details">
          <p class="breed-card__detail">
            <span class="breed-card__label">Life expectancy:</span>
            {{ breed.life.min }}–{{ breed.life.max }} years
          </p>

          <p class="breed-card__detail">
            <span class="breed-card__label">Weight:</span>
            {{ breed.maleWeight.min }}–{{ breed.maleWeight.max }} kg
          </p>

          <p class="breed-card__detail">
            <span class="breed-card__label">Hypoallergenic:</span>
            {{ breed.hypoallergenic ? 'Yes' : 'No' }}
          </p>
        </div>
      </div>
    </template>
  </Card>
</template>

<style lang="scss" scoped src="./BreedCard.scss"></style>