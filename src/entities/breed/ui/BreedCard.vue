<script setup lang="ts">
import Card from 'primevue/card'
import type { Breed } from '../model/types'

defineProps<{
  breed: Breed
}>()
</script>

<template>
  <Card class="breed-card">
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
      </div>
    </template>

    <template #title>
      <h3 class="breed-card__title">
        {{ breed.name }}
      </h3>
    </template>

    <template #content>
      <div class="breed-card__content">
        <p class="breed-card__description">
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
