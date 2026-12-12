<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Button from 'primevue/button'
import { BreedCard, getBreeds, type Breed } from '../../../entities/breed'

const breeds = ref<Breed[]>([])
const loading = ref(true)
const error = ref('')

const loadBreeds = async () => {
  loading.value = true
  error.value = ''

  try {
    const result = await getBreeds({
      page: 1,
      pageSize: 12,
    })

    breeds.value = result.data
  } catch {
    error.value = 'Failed to load breeds. Please try again.'
  } finally {
    loading.value = false
  }
}

onMounted(loadBreeds)
</script>

<template>
  <main class="catalog">
    <section class="catalog__intro">
      <div class="catalog__intro-content">
        <span class="catalog__eyebrow">Find your companion</span>
        <h1 class="catalog__title">
          Pet Adoption
        </h1>
        <p class="catalog__subtitle">
          Find your new best friend. Every pet deserves a loving home.
        </p>
        <Button
          label="Explore breeds"
          icon="pi pi-arrow-down"
          icon-pos="right"
          class="catalog__button"
        />
      </div>
    </section>

    <section class="catalog__breeds">
      <div class="catalog__section-heading">
        <div>
          <span class="catalog__eyebrow">Discover your favorite</span>
          <h2 class="catalog__section-title">
            Popular breeds
          </h2>
        </div>

        <span
          v-if="!loading && !error"
          class="catalog__count"
        >
          {{ breeds.length }} breeds
        </span>
      </div>

      <div
        v-if="loading"
        class="catalog__message"
      >
        Loading breeds...
      </div>

      <div
        v-else-if="error"
        class="catalog__message catalog__message--error"
      >
        <p>{{ error }}</p>
        <Button
          label="Try again"
          icon="pi pi-refresh"
          class="catalog__button"
          @click="loadBreeds"
        />
      </div>

      <div
        v-else-if="breeds.length === 0"
        class="catalog__message"
      >
        No breeds found.
      </div>

      <div
        v-else
        class="catalog__grid"
      >
        <BreedCard
          v-for="breed in breeds"
          :key="breed.id"
          :breed="breed"
        />
      </div>
    </section>
  </main>
</template>

<style lang="scss" scoped src="./CatalogPage.scss"></style>
