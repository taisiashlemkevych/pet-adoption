<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Button from 'primevue/button'
import {
  BreedCard,
  getBreeds,
  type Breed,
  type BreedPagination,
} from '../../../entities/breed'

const breeds = ref<Breed[]>([])
const loading = ref(true)
const error = ref('')
const currentPage = ref(1)
const pagination = ref<BreedPagination | null>(null)

const pageSize = 12

const loadBreeds = async (page = currentPage.value) => {
  loading.value = true
  error.value = ''
  currentPage.value = page

  try {
    const result = await getBreeds({
      page,
      pageSize,
    })

    breeds.value = result.data
    pagination.value = result.pagination
  } catch {
    error.value = 'Failed to load breeds. Please try again.'
  } finally {
    loading.value = false
  }
}

const nextPage = () => {
  if (pagination.value?.next !== null && pagination.value?.next !== undefined) {
    loadBreeds(pagination.value.next)
  }
}

const previousPage = () => {
  if (currentPage.value > 1) {
    loadBreeds(currentPage.value - 1)
  }
}

onMounted(() => loadBreeds(1))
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
          v-if="!loading && !error && pagination"
          class="catalog__count"
        >
          {{ pagination.records }} breeds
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
          @click="loadBreeds()"
        />
      </div>

      <div
        v-else-if="breeds.length === 0"
        class="catalog__message"
      >
        No breeds found.
      </div>

      <template v-else>
        <div class="catalog__grid">
          <BreedCard
            v-for="breed in breeds"
            :key="breed.id"
            :breed="breed"
          />
        </div>

        <div class="catalog__pagination">
          <Button
            label="Previous"
            icon="pi pi-chevron-left"
            severity="secondary"
            outlined
            :disabled="currentPage <= 1 || loading"
            @click="previousPage"
          />

          <span class="catalog__page-info">
            Page {{ pagination?.current }} of {{ pagination?.last }}
          </span>

          <Button
            label="Next"
            icon="pi pi-chevron-right"
            icon-pos="right"
            severity="secondary"
            outlined
            :disabled="!pagination?.next || loading"
            @click="nextPage"
          />
        </div>
      </template>
    </section>
  </main>
</template>

<style lang="scss" scoped src="./CatalogPage.scss"></style>
