import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Breed } from './types'

const STORAGE_KEY = 'pet-adoption:favorites'

function loadInitialFavorites(): Breed[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    const uniqueById = new Map<string, Breed>()
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        'id' in item &&
        typeof item.id === 'string' &&
        'name' in item &&
        typeof item.name === 'string'
      ) {
        uniqueById.set(item.id, item as Breed)
      }
    }

    return Array.from(uniqueById.values())
  } catch {
    return []
  }
}

export const useFavoritesStore = defineStore('favorites', () => {
  const favorites = ref<Breed[]>(loadInitialFavorites())

  const favoriteIds = computed(
    () => new Set(favorites.value.map((breed) => breed.id)),
  )

  const favoritesCount = computed(() => favorites.value.length)

  function isFavorite(breedId: string): boolean {
    return favoriteIds.value.has(breedId)
  }

  function addFavorite(breed: Breed): void {
    if (isFavorite(breed.id)) {
      return
    }

    favorites.value = [...favorites.value, breed]
  }

  function removeFavorite(breedId: string): void {
    if (!isFavorite(breedId)) {
      return
    }

    favorites.value = favorites.value.filter((breed) => breed.id !== breedId)
  }

  function toggleFavorite(breed: Breed): void {
    if (isFavorite(breed.id)) {
      removeFavorite(breed.id)
      return
    }

    addFavorite(breed)
  }

  watch(
    favorites,
    (items) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
      } catch {
        return
      }
    },
    { deep: true },
  )

  return {
    favorites,
    favoriteIds,
    favoritesCount,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
  }
})