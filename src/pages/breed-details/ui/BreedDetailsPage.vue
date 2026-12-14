<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProgressSpinner from 'primevue/progressspinner'
import { useBreedDetails } from '../../../entities/breed'
import { FavoriteButton } from '../../../features/toggle-favorite'

const route = useRoute()
const router = useRouter()

const { breed, groupName, isLoading, error, loadBreed } = useBreedDetails()

const breedId = computed(() => String(route.params.id ?? ''))

const cameFromFavorites = computed(
  () => router.options.history.state.back === '/favorites',
)

const backLabel = computed(() =>
  cameFromFavorites.value ? '← Back to favorites' : '← Back to catalog',
)

watch(
  breedId,
  (id) => {
    void loadBreed(id)
  },
  { immediate: true },
)

function handleRetry(): void {
  void loadBreed(breedId.value, true)
}

function handleBack(): void {
  if (window.history.length > 1) {
    router.back()
    return
  }

  void router.push('/')
}
</script>

<template>
  <main class="breed-details-page">
    <div class="breed-details-page__container">
      <button
        type="button"
        class="breed-details-page__back-btn"
        @click="handleBack"
      >
        {{ backLabel }}
      </button>

      <div
        v-if="isLoading"
        class="breed-details-page__state"
      >
        <ProgressSpinner
          style="width: 48px; height: 48px"
          stroke-width="4"
        />
        <p class="breed-details-page__state-text">
          Loading breed details...
        </p>
      </div>

      <div
        v-else-if="error"
        class="breed-details-page__state"
      >
        <h2 class="breed-details-page__state-title">
          Unable to load breed details
        </h2>
        <p class="breed-details-page__state-text">
          {{ error }}
        </p>
        <button
          type="button"
          class="breed-details-page__retry-btn"
          @click="handleRetry"
        >
          Try again
        </button>
      </div>

      <div
        v-else-if="!breed"
        class="breed-details-page__state"
      >
        <h2 class="breed-details-page__state-title">
          Breed not found
        </h2>
        <p class="breed-details-page__state-text">
          We couldn't find information for this breed. It may have been removed or the link is invalid.
        </p>
      </div>

      <article
        v-else
        class="breed-details-page__card"
      >
        <div class="breed-details-page__media">
          <img
            v-if="breed.images?.[0]?.url"
            :src="breed.images[0].url"
            :alt="breed.name"
            class="breed-details-page__image"
          >
          <div
            v-else
            class="breed-details-page__image-placeholder"
          >
            No image available
          </div>
        </div>

        <div class="breed-details-page__info">
          <div class="breed-details-page__top-row">
            <div class="breed-details-page__badges">
              <span
                v-if="groupName"
                class="breed-details-page__badge"
              >
                Group: {{ groupName }}
              </span>

              <span
                class="breed-details-page__badge"
                :class="{ 'breed-details-page__badge--accent': breed.hypoallergenic }"
              >
                {{ breed.hypoallergenic ? 'Hypoallergenic' : 'Non-hypoallergenic' }}
              </span>
            </div>

            <FavoriteButton
              :breed="breed"
              variant="button"
            />
          </div>

          <h1 class="breed-details-page__title">
            {{ breed.name }}
          </h1>

          <p class="breed-details-page__description">
            {{ breed.description || 'No description available for this breed.' }}
          </p>

          <div class="breed-details-page__specs">
            <div class="breed-details-page__spec-item">
              <span class="breed-details-page__spec-label">Life expectancy</span>
              <span class="breed-details-page__spec-value">
                {{ breed.life.min }}–{{ breed.life.max }} years
              </span>
            </div>

            <div class="breed-details-page__spec-item">
              <span class="breed-details-page__spec-label">Breed group</span>
              <span class="breed-details-page__spec-value">
                {{ groupName || 'Not specified' }}
              </span>
            </div>

            <div class="breed-details-page__spec-item">
              <span class="breed-details-page__spec-label">Male weight</span>
              <span class="breed-details-page__spec-value">
                {{ breed.maleWeight.min }}–{{ breed.maleWeight.max }} kg
              </span>
            </div>

            <div class="breed-details-page__spec-item">
              <span class="breed-details-page__spec-label">Female weight</span>
              <span class="breed-details-page__spec-value">
                {{ breed.femaleWeight.min }}–{{ breed.femaleWeight.max }} kg
              </span>
            </div>
          </div>
        </div>
      </article>
    </div>
  </main>
</template>

<style lang="scss" scoped src="./BreedDetailsPage.scss"></style>