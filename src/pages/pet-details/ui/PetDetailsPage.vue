<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { usePetStore, type PetGender, type PetSize, type PetSpecies, type PetStatus } from '../../../entities/pet'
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
</script>

<template>
    <main class="pet-details-page">
        <div class="pet-details-page__container">
        <header class="pet-details-page__header">
            <Button
            type="button"
            label="Back to Pets"
            icon="pi pi-arrow-left"
            @click="goBack"
            />
        </header>
    
        <EmptyState
            v-if="!pet"
            title="Pet Not Found"
            description="The pet you are looking for does not exist or has been removed."
        />
    
        <section
            v-else
            class="pet-details-page__content"
        >
            <div class="pet-details-page__media">
            <img
                :src="pet.imageUrl"
                :alt="`Image of ${pet.name}`"
                class="pet-details-page__image"
            />
            </div>
    
            <div class="pet-details-page__info">
            <h1 class="pet-details-page__name">{{ pet.name }}</h1>
            <p class="pet-details-page__description">{{ pet.description }}</p>
    
            <ul class="pet-details-page__attributes">
                <li><strong>Species:</strong> {{ SPECIES_LABELS[pet.species] }}</li>
                <li><strong>Gender:</strong> {{ GENDER_LABELS[pet.gender] }}</li>
                <li><strong>Size:</strong> {{ SIZE_LABELS[pet.size] }}</li>
                <li><strong>Age:</strong> {{ formattedAge }}</li>
                <li><strong>Status:</strong> {{ STATUS_LABELS[pet.status] }}</li>
                <li><strong>Vaccinated:</strong> {{ pet.vaccinated ? 'Yes' : 'No' }}</li>
                <li><strong>Date Added:</strong> {{ formattedCreatedDate }}</li>
            </ul>
    
            <Button
                type="button"
                label="Edit Pet"
                icon="pi pi-pencil"
                @click="goToEdit"
            />
            </div>
        </section>
        </div>
    </main>
</template>

<style lang="scss" scoped src="./PetDetailsPage.scss"></style>