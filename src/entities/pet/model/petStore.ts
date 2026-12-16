import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { CreatePetPayload, Pet, PetStatus, UpdatePetPayload } from './types'

const STORAGE_KEY = 'pet-adoption:pets'

function generatePetId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `pet-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function loadPetsFromStorage(): Pet[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Pet[]) : []
  } catch {
    return []
  }
}

function savePetsToStorage(pets: Pet[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pets))
  } catch (error) {
    console.error('Failed to persist pets to localStorage:', error)
  }
}

export const usePetStore = defineStore('pets', () => {
  const pets = ref<Pet[]>(loadPetsFromStorage())

  watch(
    pets,
    (updatedPets) => {
      savePetsToStorage(updatedPets)
    },
    { deep: true },
  )

  const availablePets = computed(() =>
    pets.value.filter((pet) => pet.status === 'available'),
  )

  const totalCount = computed(() => pets.value.length)

  function getPetById(id: string): Pet | undefined {
    return pets.value.find((pet) => pet.id === id)
  }

  function createPet(payload: CreatePetPayload): Pet {
    const now = new Date().toISOString()
    const newPet: Pet = {
      ...payload,
      id: generatePetId(),
      status: payload.status ?? 'available',
      createdAt: now,
      updatedAt: now,
    }

    pets.value.unshift(newPet)
    return newPet
  }

  function updatePet(id: string, payload: UpdatePetPayload): Pet | null {
    const index = pets.value.findIndex((pet) => pet.id === id)
    if (index === -1) {
      return null
    }

    const current = pets.value[index]
    const updated: Pet = {
      ...current,
      ...payload,
      id: current.id,
      createdAt: current.createdAt,
      updatedAt: new Date().toISOString(),
    }

    pets.value[index] = updated
    return updated
  }

  function updatePetStatus(id: string, status: PetStatus): Pet | null {
    return updatePet(id, { status })
  }

  function deletePet(id: string): boolean {
    const initialLength = pets.value.length
    pets.value = pets.value.filter((pet) => pet.id !== id)
    return pets.value.length < initialLength
  }

  return {
    pets,
    availablePets,
    totalCount,
    getPetById,
    createPet,
    updatePet,
    updatePetStatus,
    deletePet,
  }
})