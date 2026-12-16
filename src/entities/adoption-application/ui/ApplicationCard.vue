<script setup lang="ts">
import { computed } from 'vue'
import type {
  AdoptionApplication,
  ApplicationStatus,
  HousingType,
} from '../model/types'

const props = withDefaults(
  defineProps<{
    application: AdoptionApplication
    petName: string
    petBreed?: string
    petExists?: boolean
  }>(),
  {
    petBreed: '',
    petExists: true,
  },
)

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
}

const HOUSING_LABELS: Record<HousingType, string> = {
  apartment: 'Apartment',
  house: 'Private House',
  other: 'Other',
}

const statusLabel = computed(() => STATUS_LABELS[props.application.status])
const housingLabel = computed(() => HOUSING_LABELS[props.application.housingType])

const formattedDate = computed(() =>
  new Date(props.application.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }),
)
</script>

<template>  
    
  <div class="application-card">
    <div class="application-card__header">
      <h3 class="application-card__pet-name">{{ props.petName }}</h3>
      <span class="application-card__status">{{ statusLabel }}</span>
    </div>
    <div class="application-card__details">
      <p v-if="props.petBreed" class="application-card__breed">Breed: {{ props.petBreed }}</p>
      <p class="application-card__housing">Housing: {{ housingLabel }}</p>
      <p class="application-card__date">Submitted on: {{ formattedDate }}</p>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./ApplicationCard.scss"></style>
