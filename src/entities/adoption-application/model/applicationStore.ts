import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type {
  AdoptionApplication,
  ApplicationStatus,
  CreateApplicationPayload,
} from './types'

const STORAGE_KEY = 'pet-adoption:applications'

function generateApplicationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `app-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function loadApplicationsFromStorage(): AdoptionApplication[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as AdoptionApplication[]) : []
  } catch {
    return []
  }
}

function saveApplicationsToStorage(applications: AdoptionApplication[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
  } catch (error) {
    console.error('Failed to persist adoption applications to localStorage:', error)
  }
}

export const useAdoptionApplicationStore = defineStore('adoption-applications', () => {
  const applications = ref<AdoptionApplication[]>(loadApplicationsFromStorage())

  watch(
    applications,
    (updatedApplications) => {
      saveApplicationsToStorage(updatedApplications)
    },
    { deep: true },
  )

  const totalCount = computed(() => applications.value.length)

  const pendingCount = computed(
    () => applications.value.filter((app) => app.status === 'pending').length,
  )

  function getApplicationsByPetId(petId: string): AdoptionApplication[] {
    return applications.value.filter((app) => app.petId === petId)
  }

  function hasPendingApplicationForPet(petId: string): boolean {
    return applications.value.some(
      (app) => app.petId === petId && app.status === 'pending',
    )
  }

  function submitApplication(payload: CreateApplicationPayload): AdoptionApplication {
    const now = new Date().toISOString()
    const created: AdoptionApplication = {
      ...payload,
      id: generateApplicationId(),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    }

    applications.value.unshift(created)
    return created
  }

  function updateApplicationStatus(
    id: string,
    status: ApplicationStatus,
  ): AdoptionApplication | null {
    const index = applications.value.findIndex((app) => app.id === id)
    if (index === -1) {
      return null
    }

    const current = applications.value[index]
    const updated: AdoptionApplication = {
      ...current,
      status,
      updatedAt: new Date().toISOString(),
    }

    applications.value[index] = updated
    return updated
  }

  function deleteApplication(id: string): boolean {
    const initialLength = applications.value.length
    applications.value = applications.value.filter((app) => app.id !== id)
    return applications.value.length < initialLength
  }

  return {
    applications,
    totalCount,
    pendingCount,
    getApplicationsByPetId,
    hasPendingApplicationForPet,
    submitApplication,
    updateApplicationStatus,
    deleteApplication,
  }
})
