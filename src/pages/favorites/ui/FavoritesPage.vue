<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import { BreedCard, useFavoritesStore } from '../../../entities/breed'
import { FavoriteButton } from '../../../features/toggle-favorite'

const router = useRouter()
const favoritesStore = useFavoritesStore()

const uniqueGroupsCount = computed(() => {
  const groupIds = new Set(
    favoritesStore.favorites
      .map((breed) => breed.groupId)
      .filter((id): id is string => Boolean(id)),
  )
  return groupIds.size
})

const hypoallergenicCount = computed(
  () =>
    favoritesStore.favorites.filter((breed) => breed.hypoallergenic).length,
)

function handleGoToCatalog(): void {
  void router.push('/')
}
</script>

<template>
  <main class="favorites-page">
    <div class="favorites-page__container">
      <section class="favorites-page__hero">
        <div class="favorites-page__hero-content">
          <span class="favorites-page__eyebrow">Your little collection</span>
          <h1 class="favorites-page__title">
            Paws you've fallen for
          </h1>
          <p class="favorites-page__subtitle">
            All the lovely companions you've saved in one place.
          </p>

          <div
            v-if="favoritesStore.favoritesCount > 0"
            class="favorites-page__pills"
          >
            <span class="favorites-page__pill">
              <i
                class="pi pi-heart-fill favorites-page__pill-icon"
                aria-hidden="true"
              />
              {{ favoritesStore.favoritesCount }}
              {{ favoritesStore.favoritesCount === 1 ? 'saved breed' : 'saved breeds' }}
            </span>

            <span class="favorites-page__pill">
              <i
                class="pi pi-th-large favorites-page__pill-icon"
                aria-hidden="true"
              />
              {{ uniqueGroupsCount }}
              {{ uniqueGroupsCount === 1 ? 'dog group' : 'dog groups' }}
            </span>

            <span class="favorites-page__pill">
              <i
                class="pi pi-sparkles favorites-page__pill-icon"
                aria-hidden="true"
              />
              {{ hypoallergenicCount }} hypoallergenic
            </span>
          </div>
        </div>
      </section>

      <div
        v-if="favoritesStore.favoritesCount === 0"
        class="favorites-page__empty"
      >
        <div class="favorites-page__empty-icon">
          <i
            class="pi pi-heart"
            aria-hidden="true"
          />
        </div>
        <h2 class="favorites-page__empty-title">
          No favorite breeds yet
        </h2>
        <p class="favorites-page__empty-text">
          Save breeds you like by clicking the heart icon on any breed card or details page.
        </p>
        <Button
          label="Browse catalog"
          icon="pi pi-arrow-left"
          class="favorites-page__empty-button"
          @click="handleGoToCatalog"
        />
      </div>

      <section
        v-else
        class="favorites-page__section"
      >
        <div class="favorites-page__section-heading">
          <h2 class="favorites-page__section-title">
            Your favorites
          </h2>
        </div>

        <div class="favorites-page__grid">
          <BreedCard
            v-for="breed in favoritesStore.favorites"
            :key="breed.id"
            :breed="breed"
            compact
          >
            <template #action>
              <FavoriteButton :breed="breed" />
            </template>
          </BreedCard>
        </div>
      </section>
    </div>
  </main>
</template>

<style lang="scss" scoped src="./FavoritesPage.scss"></style>