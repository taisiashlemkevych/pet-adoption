<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import {
  BreedCard,
  getBreeds,
  getGroups,
  type Breed,
  type BreedGroup,
  type BreedPagination,
} from '../../../entities/breed'

const breeds = ref<Breed[]>([])
const allBreeds = ref<Breed[]>([])
const groups = ref<BreedGroup[]>([])
const loading = ref(true)
const searchLoading = ref(false)
const error = ref('')
const groupsError = ref('')
const currentPage = ref(1)
const pagination = ref<BreedPagination | null>(null)
const searchQuery = ref('')
const debouncedSearchQuery = ref('')
const searchPage = ref(1)
const allBreedsLoaded = ref(false)
const selectedGroupId = ref('')

const pageSize = 12

const hasActiveFilters = computed(
  () => Boolean(debouncedSearchQuery.value.trim() || selectedGroupId.value),
)

const filteredBreeds = computed(() => {
  const query = debouncedSearchQuery.value.trim().toLowerCase()
  const source = hasActiveFilters.value ? allBreeds.value : breeds.value

  return source.filter((breed) => {
    const matchesName =
      !query || breed.name.toLowerCase().includes(query)

    const matchesGroup =
      !selectedGroupId.value || breed.groupId === selectedGroupId.value

    return matchesName && matchesGroup
  })
})

const visibleBreeds = computed(() => {
  if (!hasActiveFilters.value) {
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
  error.value = ''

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
    error.value = 'Failed to load breeds. Please try again.'
  } finally {
    searchLoading.value = false
  }
}

const loadGroups = async () => {
  groupsError.value = ''

  try {
    groups.value = await getGroups()
  } catch {
    groupsError.value = 'Failed to load breed groups.'
  }
}

watch(searchQuery, (value, _, onCleanup) => {
  const timeout = setTimeout(async () => {
    debouncedSearchQuery.value = value
    searchPage.value = 1

    if (value.trim() || selectedGroupId.value) {
      await loadAllBreeds()
    }
  }, 300)

  onCleanup(() => clearTimeout(timeout))
})

watch(selectedGroupId, async () => {
  searchPage.value = 1

  if (selectedGroupId.value) {
    await loadAllBreeds()
  }
})

const nextPage = () => {
  if (hasActiveFilters.value) {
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
  if (hasActiveFilters.value) {
    if (searchPage.value > 1) {
      searchPage.value--
    }
    return
  }

  if (currentPage.value > 1) {
    loadBreeds(currentPage.value - 1)
  }
}

onMounted(() => {
  loadBreeds(1)
  loadGroups()
})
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
          v-if="!loading && !error && !hasActiveFilters && pagination"
          class="catalog__count"
        >
          {{ pagination.records }} breeds
        </span>

        <span
          v-else-if="hasActiveFilters && !searchLoading"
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

        <select
          v-model="selectedGroupId"
          class="catalog__group-select"
        >
          <option value="">
            All groups
          </option>

          <option
            v-for="group in groups"
            :key="group.id"
            :value="group.id"
          >
            {{ group.name }}
          </option>
        </select>
      </div>

      <p
        v-if="groupsError"
        class="catalog__message catalog__message--error"
      >
        {{ groupsError }}
      </p>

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
              hasActiveFilters
                ? searchPage <= 1
                : currentPage <= 1
            "
            @click="previousPage"
          />

          <span class="catalog__page-info">
            <template v-if="hasActiveFilters">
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
              hasActiveFilters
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
