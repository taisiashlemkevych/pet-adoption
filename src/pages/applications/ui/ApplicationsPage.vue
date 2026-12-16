<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Button from 'primevue/button'
import {
  ApplicationCard,
  useAdoptionApplicationStore,
  type ApplicationStatus,
} from '../../../entities/adoption-application'
import { usePetStore } from '../../../entities/pet'
import {
  createDefaultApplicationFormValues,
  type ApplicationFormValues,
} from '../../../features/submit-application'
import { EmptyState } from '../../../shared/ui'

type StatusFilter = 'all' | ApplicationStatus

const route = useRoute()
const applicationStore = useAdoptionApplicationStore()
const petStore = usePetStore()

const selectedStatus = ref<StatusFilter>('all')
const isFormVisible = ref(false)
const formValues = ref<ApplicationFormValues>(createDefaultApplicationFormValues())

const statusTabs: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
]

watch(
  () => route.query.petId,
  (queryPetId) => {
    if (typeof queryPetId === 'string' && queryPetId.trim().length > 0) {
      formValues.value = createDefaultApplicationFormValues(queryPetId)
      isFormVisible.value = true
    }
  },
  { immediate: true },
)

const filteredApplications = computed(() => {
  if (selectedStatus.value === 'all') {
    return applicationStore.applications
  }
  return applicationStore.applications.filter(
    (application) => application.status === selectedStatus.value,
  )
})

const hasAnyApplications = computed(() => applicationStore.applications.length > 0)
const hasAvailablePets = computed(() => petStore.availablePets.length > 0)

function getPetDisplay(petId: string): { name: string; breed: string; exists: boolean } {
  const pet = petStore.getPetById(petId)
  if (!pet) {
    return { name: 'Removed Pet Listing', breed: '', exists: false }
  }
  return { name: pet.name, breed: pet.breedName, exists: true }
}

function toggleForm(): void {
  isFormVisible.value = !isFormVisible.value
  if (isFormVisible.value && !formValues.value.petId && petStore.availablePets.length > 0) {
    formValues.value = createDefaultApplicationFormValues(petStore.availablePets[0].id)
  }
}

function handleApprove(applicationId: string, petId: string): void {
  const updated = applicationStore.updateApplicationStatus(applicationId, 'approved')
  if (updated) {
    petStore.updatePetStatus(petId, 'adopted')
  }
}

function handleReject(applicationId: string, petId: string): void {
  const updated = applicationStore.updateApplicationStatus(applicationId, 'rejected')
  if (updated && !applicationStore.hasPendingApplicationForPet(petId)) {
    petStore.updatePetStatus(petId, 'available')
  }
}

function resetFilter(): void {
  selectedStatus.value = 'all'
}


</script>

<template>
    <section class="applications-page">
        <header class="applications-page__header">
        <h1 class="applications-page__title">Adoption Applications</h1>
        <Button
            v-if="hasAvailablePets"
            label="Submit New Application"
            icon="pi pi-plus"
            class="applications-page__submit-button"
            @click="toggleForm"
        />
        </header>
    
        <div v-if="hasAnyApplications" class="applications-page__filter">
        <span class="applications-page__filter-label">Filter by Status:</span>
        <div class="applications-page__filter-tabs">
            <button
            v-for="tab in statusTabs"
            :key="tab.value"
            :class="{ 'applications-page__filter-tab--active': selectedStatus === tab.value }"
            @click="selectedStatus = tab.value"
            >
            {{ tab.label }}
            </button>
        </div>
        </div>
    
        <div v-if="filteredApplications.length > 0" class="applications-page__list">
        <ApplicationCard
            v-for="application in filteredApplications"
            :key="application.id"
            :application="application"
            :petName="getPetDisplay(application.petId).name"
            :petBreed="getPetDisplay(application.petId).breed"
            :petExists="getPetDisplay(application.petId).exists"
            @approve="handleApprove(application.id, application.petId)"
            @reject="handleReject(application.id, application.petId)"
        />
        </div>
    
        <EmptyState
        v-else
        title="No Applications Found"
        description="
            There are no adoption applications matching the selected filter.
            You can submit a new application or reset the filter to view all applications.
        "
        buttonLabel="Reset Filter"
        @buttonClick="resetFilter"
        />
    </section>
</template>

<style lang="scss" scoped src="./ApplicationsPage.scss"></style>
