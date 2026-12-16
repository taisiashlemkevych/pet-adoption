<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { usePetStore, type PetGender, type PetSize, type PetSpecies, type PetStatus } from '../../../entities/pet'
import {
  AdoptionApplicationForm,
  createDefaultApplicationFormValues,
  type ApplicationFormValues,
} from '../../../features/submit-application'
import { EmptyState } from '../../../shared/ui'

const route = useRoute()
const router = useRouter()
const petStore = usePetStore()

const STATUS_LABELS: Record<PetStatus, string> = {
  available: 'Available for Adoption',
  pending: 'Application Pending',
  adopted: 'Adopted',
}

const SPECIES_LABELS: Record<PetSpecies, string> = {
  dog: 'Dog',
  cat: 'Cat',
  other: 'Other',
}

const GENDER_LABELS: Record<PetGender, string> = {
  male: 'Male',
  female: 'Female',
}

const SIZE_LABELS: Record<PetSize, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
}

const petId = computed(() => String(route.params.id ?? ''))
const pet = computed(() => petStore.getPetById(petId.value))

const isApplyOpen = ref(false)
const applicationValues = ref<ApplicationFormValues>(createDefaultApplicationFormValues())

watch(
  petId,
  (id) => {
    isApplyOpen.value = false
    applicationValues.value = createDefaultApplicationFormValues(id)
  },
  { immediate: true },
)

const formattedAge = computed(() => {
  if (!pet.value) {
    return ''
  }
  const years = Math.floor(pet.value.ageMonths / 12)
  const months = pet.value.ageMonths % 12

  if (years === 0) {
    return `${months} ${months === 1 ? 'month' : 'months'}`
  }
  if (months === 0) {
    return `${years} ${years === 1 ? 'year' : 'years'}`
  }
  return `${years} ${years === 1 ? 'year' : 'years'}, ${months} ${months === 1 ? 'month' : 'months'}`
})

const formattedCreatedDate = computed(() => {
  if (!pet.value) {
    return ''
  }
  return new Date(pet.value.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
})

function goBack(): void {
  router.push('/pets')
}

function goToEdit(): void {
  if (!pet.value) {
    return
  }
  router.push(`/pets/${pet.value.id}/edit`)
}

function toggleApplyForm(): void {
  isApplyOpen.value = !isApplyOpen.value
}
</script>

<template>
  <main class="pet-details-page">
    <div class="pet-details-page__container">
      <div class="pet-details-page__top-bar">
        <Button
          type="button"
          label="Back to Pets"
          icon="pi pi-arrow-left"
          severity="secondary"
          text
          @click="goBack"
        />

        <Button
          v-if="pet"
          type="button"
          label="Edit Listing"
          icon="pi pi-pencil"
          outlined
          @click="goToEdit"
        />
      </div>

      <template v-if="pet">
        <article class="pet-details-page__card">
          <div class="pet-details-page__media">
            <img
              v-if="pet.imageUrl"
              :src="pet.imageUrl"
              :alt="pet.name"
              class="pet-details-page__image"
            >
            <div
              v-else
              class="pet-details-page__placeholder"
            >
              <i
                class="pi pi-heart pet-details-page__placeholder-icon"
                aria-hidden="true"
              />
              <span>No photo provided</span>
            </div>
          </div>

          <div class="pet-details-page__content">
            <div class="pet-details-page__header">
              <div>
                <span
                  class="pet-details-page__status"
                  :class="`pet-details-page__status--${pet.status}`"
                >
                  {{ STATUS_LABELS[pet.status] }}
                </span>
                <h1 class="pet-details-page__title">
                  {{ pet.name }}
                </h1>
                <p class="pet-details-page__breed">
                  {{ SPECIES_LABELS[pet.species] }} ·
                  <RouterLink
                    v-if="pet.breedId"
                    :to="`/breeds/${pet.breedId}`"
                    class="pet-details-page__breed-link"
                  >
                    {{ pet.breedName }}
                  </RouterLink>
                  <span v-else>{{ pet.breedName }}</span>
                </p>
              </div>
            </div>

            <dl class="pet-details-page__specs">
              <div class="pet-details-page__spec">
                <dt>Age</dt>
                <dd>{{ formattedAge }}</dd>
              </div>
              <div class="pet-details-page__spec">
                <dt>Gender</dt>
                <dd>{{ GENDER_LABELS[pet.gender] }}</dd>
              </div>
              <div class="pet-details-page__spec">
                <dt>Size</dt>
                <dd>{{ SIZE_LABELS[pet.size] }}</dd>
              </div>
              <div class="pet-details-page__spec">
                <dt>Location</dt>
                <dd>{{ pet.city }}</dd>
              </div>
              <div class="pet-details-page__spec">
                <dt>Vaccinated</dt>
                <dd>{{ pet.vaccinated ? 'Yes' : 'No' }}</dd>
              </div>
              <div class="pet-details-page__spec">
                <dt>Listed on</dt>
                <dd>{{ formattedCreatedDate }}</dd>
              </div>
            </dl>

            <section class="pet-details-page__about">
              <h2 class="pet-details-page__section-title">
                About {{ pet.name }}
              </h2>
              <p class="pet-details-page__description">
                {{ pet.description }}
              </p>
            </section>

            <div
              v-if="pet.status === 'available'"
              class="pet-details-page__cta"
            >
              <Button
                type="button"
                :label="isApplyOpen ? 'Close Application Form' : `Apply to Adopt ${pet.name}`"
                :icon="isApplyOpen ? 'pi pi-times' : 'pi pi-heart'"
                @click="toggleApplyForm"
              />
            </div>

            <div
              v-else-if="pet.status === 'pending'"
              class="pet-details-page__notice"
            >
              <span>An adoption application for {{ pet.name }} is currently pending review.</span>
              <RouterLink
                to="/applications"
                class="pet-details-page__breed-link"
              >
                View Applications →
              </RouterLink>
            </div>
          </div>
        </article>

        <section
          v-if="isApplyOpen"
          class="pet-details-page__application"
          aria-label="Adoption application form"
        >
          <h2 class="pet-details-page__application-title">
            Adoption Application for {{ pet.name }}
          </h2>
          <AdoptionApplicationForm
            v-model="applicationValues"
            :locked-pet-id="pet.id"
          />
        </section>
      </template>

      <EmptyState
        v-else
        title="Pet listing not found"
        description="This pet listing may have been removed or the link is invalid."
        icon="pi-search"
        action-label="Browse All Pets"
        action-icon="pi pi-arrow-left"
        @action="goBack"
      />
    </div>
  </main>
</template>

<style lang="scss" scoped src="./PetDetailsPage.scss"></style>
