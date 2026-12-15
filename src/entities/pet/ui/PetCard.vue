<script setup lang="ts">
import { computed } from 'vue'
import Button from 'primevue/button'
import type { Pet, PetGender, PetSize, PetSpecies, PetStatus } from '../model/types'

const props = defineProps<{
  pet: Pet
}>()

const emit = defineEmits<{
  edit: [id: string]
}>()

const STATUS_LABELS: Record<PetStatus, string> = {
  available: 'Available',
  pending: 'Pending',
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

const statusLabel = computed(() => STATUS_LABELS[props.pet.status])
const speciesLabel = computed(() => SPECIES_LABELS[props.pet.species])
const genderLabel = computed(() => GENDER_LABELS[props.pet.gender])
const sizeLabel = computed(() => SIZE_LABELS[props.pet.size])

const formattedAge = computed(() => {
  const years = Math.floor(props.pet.ageMonths / 12)
  const months = props.pet.ageMonths % 12

  if (years === 0) {
    return `${months} ${months === 1 ? 'mo' : 'mos'}`
  }
  if (months === 0) {
    return `${years} ${years === 1 ? 'yr' : 'yrs'}`
  }
  return `${years} ${years === 1 ? 'yr' : 'yrs'} ${months} ${months === 1 ? 'mo' : 'mos'}`
})

function handleEdit(): void {
  emit('edit', props.pet.id)
}
</script>

<template>
  <article class="pet-card">
    <RouterLink
      :to="`/pets/${pet.id}`"
      class="pet-card__media"
      :aria-label="`View details for ${pet.name}`"
    >
      <img
        v-if="pet.imageUrl"
        :src="pet.imageUrl"
        :alt="pet.name"
        class="pet-card__image"
        loading="lazy"
      >
      <div
        v-else
        class="pet-card__placeholder"
      >
        <i
          class="pi pi-heart pet-card__placeholder-icon"
          aria-hidden="true"
        />
        <span>{{ speciesLabel }}</span>
      </div>

      <span
        class="pet-card__status"
        :class="`pet-card__status--${pet.status}`"
      >
        {{ statusLabel }}
      </span>
    </RouterLink>

    <div class="pet-card__body">
      <div class="pet-card__header">
        <RouterLink
          :to="`/pets/${pet.id}`"
          class="pet-card__title"
        >
          {{ pet.name }}
        </RouterLink>
        <span class="pet-card__breed">{{ pet.breedName }}</span>
      </div>

      <ul class="pet-card__meta">
        <li class="pet-card__meta-item">
          <i
            class="pi pi-calendar"
            aria-hidden="true"
          />
          <span>{{ formattedAge }}</span>
        </li>
        <li class="pet-card__meta-item">
          <i
            class="pi pi-tag"
            aria-hidden="true"
          />
          <span>{{ genderLabel }} · {{ sizeLabel }}</span>
        </li>
        <li class="pet-card__meta-item">
          <i
            class="pi pi-map-marker"
            aria-hidden="true"
          />
          <span>{{ pet.city }}</span>
        </li>
      </ul>

      <p class="pet-card__description">
        {{ pet.description }}
      </p>

      <div class="pet-card__footer">
        <slot name="actions">
          <RouterLink
            :to="`/pets/${pet.id}`"
            class="pet-card__details-link"
          >
            View Details
          </RouterLink>

          <Button
            type="button"
            label="Edit"
            icon="pi pi-pencil"
            severity="secondary"
            outlined
            size="small"
            @click="handleEdit"
          />
        </slot>
      </div>
    </div>
  </article>
</template>

<style lang="scss" scoped src="./PetCard.scss"></style>