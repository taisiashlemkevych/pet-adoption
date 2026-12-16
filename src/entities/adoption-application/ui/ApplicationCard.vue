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
  <article class="application-card">
    <header class="application-card__header">
      <div class="application-card__pet">
        <span class="application-card__eyebrow">Pet</span>
        <RouterLink
          v-if="petExists"
          :to="`/pets/${application.petId}`"
          class="application-card__pet-link"
        >
          {{ petName }}
        </RouterLink>
        <span
          v-else
          class="application-card__pet-name"
        >
          {{ petName }}
        </span>
        <span
          v-if="petBreed"
          class="application-card__breed"
        >
          · {{ petBreed }}
        </span>
      </div>

      <span
        class="application-card__status"
        :class="`application-card__status--${application.status}`"
      >
        {{ statusLabel }}
      </span>
    </header>

    <dl class="application-card__details">
      <div class="application-card__detail">
        <dt>Applicant</dt>
        <dd>{{ application.applicantName }}</dd>
      </div>
      <div class="application-card__detail">
        <dt>Email</dt>
        <dd>{{ application.applicantEmail }}</dd>
      </div>
      <div class="application-card__detail">
        <dt>Phone</dt>
        <dd>{{ application.applicantPhone }}</dd>
      </div>
      <div class="application-card__detail">
        <dt>Housing</dt>
        <dd>{{ housingLabel }}</dd>
      </div>
      <div class="application-card__detail">
        <dt>Other Pets</dt>
        <dd>{{ application.hasOtherPets ? 'Yes' : 'No' }}</dd>
      </div>
      <div class="application-card__detail">
        <dt>Submitted</dt>
        <dd>{{ formattedDate }}</dd>
      </div>
    </dl>

    <p class="application-card__message">
      {{ application.message }}
    </p>

    <footer
      v-if="$slots.actions"
      class="application-card__actions"
    >
      <slot name="actions" />
    </footer>
  </article>
</template>

<style lang="scss" scoped src="./ApplicationCard.scss"></style>
