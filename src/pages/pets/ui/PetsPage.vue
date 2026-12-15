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
    <div class="pets-page">
        <div class="pets-page__header">
        <h1 class="pets-page__title">Pets</h1>
        <Button label="Add Pet" icon="pi pi-plus" @click="goToCreate" />
        </div>
    
        <div class="pets-page__filters">
        <Button
            v-for="tab in statusTabs"
            :key="tab.value"
            :label="tab.label"
            :class="{ 'p-button-outlined': selectedStatus !== tab.value }"
            @click="selectedStatus = tab.value"
        />
        <Button
            v-if="selectedStatus !== 'all'"
            label="Reset Filter"
            icon="pi pi-times"
            class="p-button-outlined p-button-danger"
            @click="resetFilter"
        />
        </div>
    
        <div v-if="hasAnyPets" class="pets-page__list">
        <PetCard
            v-for="pet in filteredPets"
            :key="pet.id"
            :pet="pet"
            @edit="goToEdit"
        />
        </div>
    
        <EmptyState
        v-else
        title="No pets found."
        description="You can add a new pet by clicking the button above."
        />
    </div>
</template>

<style lang="scss" scoped src="./PetsPage.scss"></style>