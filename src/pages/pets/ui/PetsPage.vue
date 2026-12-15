<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import { PetCard, usePetStore, type PetStatus } from '../../../entities/pet'
import { EmptyState } from '../../../shared/ui'

type StatusFilter = 'all' | PetStatus

const router = useRouter()
const petStore = usePetStore()

const selectedStatus = ref<StatusFilter>('all')

const statusTabs: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'pending', label: 'Pending' },
  { value: 'adopted', label: 'Adopted' },
]

const filteredPets = computed(() => {
  if (selectedStatus.value === 'all') {
    return petStore.pets
  }
  return petStore.pets.filter((pet) => pet.status === selectedStatus.value)
})

const hasAnyPets = computed(() => petStore.pets.length > 0)

function goToCreate(): void {
  router.push('/pets/new')
}

function goToEdit(petId: string): void {
  router.push(`/pets/${petId}/edit`)
}

function resetFilter(): void {
  selectedStatus.value = 'all'
}
</script>

<template>
  <main class="pets-page">
    <div class="pets-page__container">
      <header class="pets-page__header">
        <div class="pets-page__heading">
          <h1 class="pets-page__title">
            Pets for Adoption
          </h1>
          <p class="pets-page__subtitle">
            Browse community pet listings or publish a new pet looking for a home.
          </p>
        </div>

        <Button
          type="button"
          label="Add Pet"
          icon="pi pi-plus"
          @click="goToCreate"
        />
      </header>

      <div
        v-if="hasAnyPets"
        class="pets-page__toolbar"
      >
        <div
          class="pets-page__filters"
          role="tablist"
          aria-label="Filter pets by adoption status"
        >
          <button
            v-for="tab in statusTabs"
            :key="tab.value"
            type="button"
            role="tab"
            :aria-selected="selectedStatus === tab.value"
            class="pets-page__filter-btn"
            :class="{ 'pets-page__filter-btn--active': selectedStatus === tab.value }"
            @click="selectedStatus = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <span class="pets-page__count">
          Showing {{ filteredPets.length }} of {{ petStore.totalCount }}
        </span>
      </div>

      <section
        v-if="filteredPets.length > 0"
        class="pets-page__grid"
        aria-label="Pet listings"
      >
        <PetCard
          v-for="pet in filteredPets"
          :key="pet.id"
          :pet="pet"
          @edit="goToEdit"
        />
      </section>

      <EmptyState
        v-else-if="!hasAnyPets"
        title="No pet listings yet"
        description="There are no pets listed for adoption right now. Add the first listing to help a pet find a home."
        icon="pi-heart"
        action-label="Add First Pet"
        action-icon="pi pi-plus"
        @action="goToCreate"
      />

      <EmptyState
        v-else
        title="No pets match this status"
        description="Try switching the adoption status filter or create a new listing."
        icon="pi-filter-slash"
        action-label="Show All Pets"
        action-icon="pi pi-refresh"
        @action="resetFilter"
      />
    </div>
  </main>
</template>

<style lang="scss" scoped src="./PetsPage.scss"></style>