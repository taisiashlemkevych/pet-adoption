<script setup lang="ts">
import { computed, onActivated, onMounted, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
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
import { FavoriteButton } from '../../../features/toggle-favorite'
import { EmptyState } from '../../../shared/ui'

const route = useRoute()
const router = useRouter()

const getQueryValue = (value: unknown): string =>
  typeof value === 'string' ? value : ''

const parsePageQuery = (value: unknown): number => {
  const parsed = Number(getQueryValue(value))
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1
}

const initialSearch = getQueryValue(route.query.search)
const initialSort = getQueryValue(route.query.sort)
const initialPage = parsePageQuery(route.query.page)

const breeds = ref<Breed[]>([])
const allBreeds = ref<Breed[]>([])
const groups = ref<BreedGroup[]>([])
const loading = ref(true)
const searchLoading = ref(false)
const error = ref('')
const groupsError = ref('')
const currentPage = ref(initialPage)
const pagination = ref<BreedPagination | null>(null)
const searchQuery = ref(initialSearch)
const debouncedSearchQuery = ref(initialSearch)
const searchPage = ref(initialPage)
const allBreedsLoaded = ref(false)
const selectedGroupId = ref(getQueryValue(route.query.group))
const sortOrder = ref<'default' | 'asc' | 'desc'>(
  initialSort === 'asc' || initialSort === 'desc'
    ? initialSort
    : 'default',
)

const pageSize = 12

const hasActiveFilters = computed(
  () =>
    Boolean(
      debouncedSearchQuery.value.trim() ||
      selectedGroupId.value ||
      sortOrder.value !== 'default',
    ),
)

const canClearFilters = computed(
  () =>
    Boolean(
      searchQuery.value ||
      selectedGroupId.value ||
      sortOrder.value !== 'default',
    ),
)

const activePage = computed(() =>
  hasActiveFilters.value ? searchPage.value : currentPage.value,
)

const filteredBreeds = computed(() => {
  const query = debouncedSearchQuery.value.trim().toLowerCase()
  const source = hasActiveFilters.value ? allBreeds.value : breeds.value

  const result = source.filter((breed) => {
    const matchesName =
      !query || breed.name.toLowerCase().includes(query)

    const matchesGroup =
      !selectedGroupId.value || breed.groupId === selectedGroupId.value

    return matchesName && matchesGroup
  })

  if (sortOrder.value === 'asc') {
    return [...result].sort((a, b) => a.name.localeCompare(b.name))
  }

  if (sortOrder.value === 'desc') {
    return [...result].sort((a, b) => b.name.localeCompare(a.name))
  }

  return result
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

const clearFilters = () => {
  searchQuery.value = ''
  debouncedSearchQuery.value = ''
  selectedGroupId.value = ''
  sortOrder.value = 'default'
  searchPage.value = 1
  currentPage.value = 1
}

watch(searchQuery, (value, _, onCleanup) => {
  const timeout = setTimeout(async () => {
    debouncedSearchQuery.value = value
    searchPage.value = 1

    if (
      value.trim() ||
      selectedGroupId.value ||
      sortOrder.value !== 'default'
    ) {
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

watch(sortOrder, async () => {
  searchPage.value = 1

  if (sortOrder.value !== 'default') {
    await loadAllBreeds()
  }
})

watch(
  [debouncedSearchQuery, selectedGroupId, sortOrder, activePage],
  async ([search, group, sort, page]) => {
    const query = { ...route.query }

    if (search.trim()) {
      query.search = search.trim()
    } else {
      delete query.search
    }

    if (group) {
      query.group = group
    } else {
      delete query.group
    }

    if (sort !== 'default') {
      query.sort = sort
    } else {
      delete query.sort
    }

    if (page > 1) {
      query.page = String(page)
    } else {
      delete query.page
    }

    const isSameQuery =
      route.query.search === query.search &&
      route.query.group === query.group &&
      route.query.sort === query.sort &&
      route.query.page === query.page

    if (!isSameQuery) {
      await router.push({ query })
    }
  },
)

watch(
  () => [route.query.search, route.query.group, route.query.sort, route.query.page],
  ([search, group, sort, page]) => {
    const nextSearch = getQueryValue(search)
    const nextGroup = getQueryValue(group)
    const sortValue = getQueryValue(sort)
    const nextSort =
      sortValue === 'asc' || sortValue === 'desc'
        ? sortValue
        : 'default'
    const nextPage = parsePageQuery(page)

    const filtersChanged =
      debouncedSearchQuery.value !== nextSearch ||
      selectedGroupId.value !== nextGroup ||
      sortOrder.value !== nextSort

    searchQuery.value = nextSearch
    debouncedSearchQuery.value = nextSearch
    selectedGroupId.value = nextGroup
    sortOrder.value = nextSort

    if (filtersChanged) {
      searchPage.value = 1
      currentPage.value = 1
      return
    }

    if (hasActiveFilters.value) {
      searchPage.value = nextPage
    } else if (currentPage.value !== nextPage) {
      void loadBreeds(nextPage)
    }
  },
)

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

defineOptions({
  name: 'CatalogPage',
})

const savedScrollY = ref(0)

onBeforeRouteLeave(() => {
  savedScrollY.value = window.scrollY
})

onActivated(() => {
  if (savedScrollY.value > 0) {
    window.scrollTo({ top: savedScrollY.value })
  }
})

onMounted(() => {
  loadBreeds(initialPage)
  loadGroups()

  if (
    initialSearch.trim() ||
    selectedGroupId.value ||
    sortOrder.value !== 'default'
  ) {
    loadAllBreeds()
  }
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
        <div class="catalog__field">
          <label
            class="catalog__field-label"
            for="breed-search"
          >
            Search
          </label>
          <InputText
            id="breed-search"
            v-model="searchQuery"
            placeholder="Search breeds by name..."
            class="catalog__search-input"
          />
        </div>

        <div class="catalog__field">
          <label
            class="catalog__field-label"
            for="breed-group"
          >
            Filter by group
          </label>
          <select
            id="breed-group"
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

        <div class="catalog__field">
          <label
            class="catalog__field-label"
            for="breed-sort"
          >
            Sort by
          </label>
          <select
            id="breed-sort"
            v-model="sortOrder"
            class="catalog__sort-select"
          >
            <option value="default">
              Default order
            </option>
            <option value="asc">
              Name: A–Z
            </option>
            <option value="desc">
              Name: Z–A
            </option>
          </select>
        </div>

        <Button
          label="Clear filters"
          icon="pi pi-filter-slash"
          severity="secondary"
          outlined
          class="catalog__clear-button"
          :disabled="!canClearFilters"
          @click="clearFilters"
        />
      </div>

      <p
        v-if="groupsError"
        class="catalog__message catalog__message--error"
      >
        {{ groupsError }}
      </p>

      <Transition
        name="catalog-fade"
        mode="out-in"
      >
        <div
          v-if="loading || searchLoading"
          key="loading"
          class="catalog__message"
          role="status"
          aria-live="polite"
        >
          Loading breeds...
        </div>

        <div
          v-else-if="error"
          key="error"
          class="catalog__message catalog__message--error"
        >
          <p>{{ error }}</p>
          <Button
            label="Try again"
            icon="pi pi-refresh"
            class="catalog__button"
            @click="hasActiveFilters ? loadAllBreeds() : loadBreeds()"
          />
        </div>

        <EmptyState
          v-else-if="visibleBreeds.length === 0"
          key="empty"
          title="No breeds found"
          description="Try adjusting your search query or clearing the active group and sorting filters."
          icon="pi-search"
          :action-label="canClearFilters ? 'Clear filters' : ''"
          action-icon="pi pi-filter-slash"
          @action="clearFilters"
        />

        <div
          v-else
          key="results"
        >
          <TransitionGroup
            name="catalog-grid"
            tag="div"
            class="catalog__grid"
          >
            <BreedCard
              v-for="breed in visibleBreeds"
              :key="breed.id"
              :breed="breed"
            >
              <template #action>
                <FavoriteButton :breed="breed" />
              </template>
            </BreedCard>
          </TransitionGroup>

          <nav
            class="catalog__pagination"
            aria-label="Catalog pagination"
          >
            <Button
              label="Previous"
              icon="pi pi-chevron-left"
              severity="secondary"
              outlined
              :disabled="hasActiveFilters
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
              :disabled="hasActiveFilters
                ? searchPage >= searchLastPage
                : !pagination?.next
              "
              @click="nextPage"
            />
          </nav>
        </div>
      </Transition>
    </section>
  </main>
</template>

<style lang="scss" scoped src="./CatalogPage.scss"></style>