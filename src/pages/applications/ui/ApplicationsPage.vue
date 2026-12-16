<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import {
  ApplicationCard,
  useAdoptionApplicationStore,
  type ApplicationStatus,
} from '../../../entities/adoption-application'
import { usePetStore } from '../../../entities/pet'
import {
  AdoptionApplicationForm,
  createDefaultApplicationFormValues,
  type ApplicationFormValues,
} from '../../../features/submit-application'
import { EmptyState } from '../../../shared/ui'

type StatusFilter = 'all' | ApplicationStatus

const route = useRoute()
const router = useRouter()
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

function goToPets(): void {
  router.push('/pets')
}
</script>

<template>
  <main class="applications-page">
    <div class="applications-page__container">
      <header class="applications-page__header">
        <div class="applications-page__heading">
          <span class="applications-page__eyebrow">Adoption Workflow</span>
          <h1 class="applications-page__title">
            Adoption Applications
          </h1>
          <p class="applications-page__subtitle">
            Submit an adoption request for an available pet and track review statuses.
          </p>
        </div>

        <Button
          v-if="hasAvailablePets"
          type="button"
          :label="isFormVisible ? 'Hide Form' : 'New Application'"
          :icon="isFormVisible ? 'pi pi-times' : 'pi pi-plus'"
          @click="toggleForm"
        />
      </header>

      <section
        v-if="isFormVisible && hasAvailablePets"
        class="applications-page__form-card"
        aria-label="New adoption application form"
      >
        <h2 class="applications-page__form-title">
          Submit Adoption Request
        </h2>
        <AdoptionApplicationForm v-model="formValues" />
      </section>

      <div
        v-if="hasAnyApplications"
        class="applications-page__toolbar"
      >
        <div
          class="applications-page__filters"
          role="tablist"
          aria-label="Filter applications by status"
        >
          <button
            v-for="tab in statusTabs"
            :key="tab.value"
            type="button"
            role="tab"
            :aria-selected="selectedStatus === tab.value"
            class="applications-page__filter-btn"
            :class="{ 'applications-page__filter-btn--active': selectedStatus === tab.value }"
            @click="selectedStatus = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <span class="applications-page__count">
          Showing {{ filteredApplications.length }} of {{ applicationStore.totalCount }}
        </span>
      </div>

      <section
        v-if="filteredApplications.length > 0"
        class="applications-page__list"
        aria-label="Submitted adoption applications"
      >
        <ApplicationCard
          v-for="application in filteredApplications"
          :key="application.id"
          :application="application"
          :pet-name="getPetDisplay(application.petId).name"
          :pet-breed="getPetDisplay(application.petId).breed"
          :pet-exists="getPetDisplay(application.petId).exists"
        >
          <template
            v-if="application.status === 'pending'"
            #actions
          >
            <Button
              type="button"
              label="Reject"
              icon="pi pi-times"
              severity="danger"
              outlined
              size="small"
              @click="handleReject(application.id, application.petId)"
            />
            <Button
              type="button"
              label="Approve Adoption"
              icon="pi pi-check"
              size="small"
              class="applications-page__approve-btn"
              @click="handleApprove(application.id, application.petId)"
            />
          </template>
        </ApplicationCard>
      </section>

      <EmptyState
        v-else-if="!hasAnyApplications"
        title="No adoption applications yet"
        description="Browse available pets and submit an adoption application to give a pet a loving home."
        icon="pi-file-edit"
        :action-label="hasAvailablePets ? 'Start Application' : 'Browse Pets'"
        :action-icon="hasAvailablePets ? 'pi pi-plus' : 'pi pi-arrow-right'"
        @action="hasAvailablePets ? toggleForm() : goToPets()"
      />

      <EmptyState
        v-else
        title="No applications match this status"
        description="Try selecting another status tab to see submitted adoption requests."
        icon="pi-filter-slash"
        action-label="Show All Applications"
        action-icon="pi pi-refresh"
        @action="resetFilter"
      />
    </div>
  </main>
</template>

<style lang="scss" scoped src="./ApplicationsPage.scss"></style>
