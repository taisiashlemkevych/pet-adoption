<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import {
  BreedCard,
  getBreeds,
  type Breed,
  type BreedPagination,
} from '../../../entities/breed'

const breeds = ref<Breed[]>([])
const allBreeds = ref<Breed[]>([])
const loading = ref(true)
const searchLoading = ref(false)
const error = ref('')
const currentPage = ref(1)
const pagination = ref<BreedPagination | null>(null)
const searchQuery = ref('')
const debouncedSearchQuery = ref('')
const searchPage = ref(1)
const allBreedsLoaded = ref(false)

const pageSize = 12

const filteredBreeds = computed(() => {
  const query = debouncedSearchQuery.value.trim().toLowerCase()

  if (!query) return breeds.value

  return allBreeds.value.filter((breed) =>
    breed.name.toLowerCase().includes(query),
  )
})

const visibleBreeds = computed(() => {
  if (!debouncedSearchQuery.value.trim()) {
    return breeds.value
  }

  const start = (searchPage.value - 1) * pageSize
  return filteredBreeds.value.slice(start, start + pageSize)
})

const searchLastPage = computed(() =>
  Math.max(1, Math.ceil(filteredBreeds.value.length / pageSize)),
)

const loadBreeds = async (page = currentPage.value) => {
  loading.value = true
  error.value = ''
  currentPage.value = page

  try {
    const result = await getBreeds({ page, pageSize })

    breeds.value = result.data
    pagination.value = result.pagination
  } catch {
    error.value = 'Failed to load breeds. Please try again.'
  } finally {
    loading.value = false
  }
}

const loadAllBreeds = async () => {
  if (allBreedsLoaded.value) return

  searchLoading.value = true

  try {
    const firstPage = await getBreeds({ page: 1, pageSize })
    const result = [...firstPage.data]

    for (let page = 2; page <= firstPage.pagination.last; page++) {
      const pageResult = await getBreeds({ page, pageSize })
      result.push(...pageResult.data)
    }

    allBreeds.value = result
    allBreedsLoaded.value = true
  } catch {
    error.value = 'Failed to load breeds for search. Please try again.'
  } finally {
    searchLoading.value = false
  }
}

watch(searchQuery, (value, _, onCleanup) => {
  const timeout = setTimeout(async () => {
    debouncedSearchQuery.value = value
    searchPage.value = 1

    if (value.trim()) {
      await loadAllBreeds()
    }
  }, 300)

  onCleanup(() => clearTimeout(timeout))
})

const nextPage = () => {
  if (debouncedSearchQuery.value.trim()) {
    if (searchPage.value < searchLastPage.value) {
      searchPage.value++
    }
    return
  }

  if (pagination.value?.next != null) {
    loadBreeds(pagination.value.next)
  }
}

const previousPage = () => {
  if (debouncedSearchQuery.value.trim()) {
    if (searchPage.value > 1) {
      searchPage.value--
    }
    return
  }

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
          v-if="!loading && !error && !searchQuery.trim() && pagination"
          class="catalog__count"
        >
          {{ pagination.records }} breeds
        </span>

        <span
          v-else-if="debouncedSearchQuery.trim() && !searchLoading"
          class="catalog__count"
        >
          {{ filteredBreeds.length }} breeds found
        </span>
      </div>

      <div class="catalog__search">
        <InputText
          v-model="searchQuery"
          placeholder="Search breeds by name..."
          class="catalog__search-input"
        />
      </div>

      <div
        v-if="loading || searchLoading"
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
        v-else-if="visibleBreeds.length === 0"
        class="catalog__message"
      >
        No breeds found.
      </div>

      <template v-else>
        <div class="catalog__grid">
          <BreedCard
            v-for="breed in visibleBreeds"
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
            :disabled="
              debouncedSearchQuery.trim()
                ? searchPage <= 1
                : currentPage <= 1
            "
            @click="previousPage"
          />

          <span class="catalog__page-info">
            <template v-if="debouncedSearchQuery.trim()">
              Page {{ searchPage }} of {{ searchLastPage }}
            </template>
            <template v-else>
              Page {{ pagination?.current }} of {{ pagination?.last }}
            </template>
          </span>

          <Button
            label="Next"
            icon="pi pi-chevron-right"
            icon-pos="right"
            severity="secondary"
            outlined
            :disabled="
              debouncedSearchQuery.trim()
                ? searchPage >= searchLastPage
                : !pagination?.next
            "
            @click="nextPage"
          />
        </div>
      </template>
    </section>
  </main>
</template>

<style lang="scss" scoped src="./CatalogPage.scss"></style>
