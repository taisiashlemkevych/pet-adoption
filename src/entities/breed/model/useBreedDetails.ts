import { ref } from 'vue';
import type { Breed, BreedGroup } from './types';
import { getGroups } from '../api/groupRepository';
import {
  fetchAndCacheBreed,
  getCachedBreed,
  invalidateCachedBreed,
} from './breedCache';

let groupsCache: BreedGroup[] | null = null;

export function useBreedDetails() {
  const breed = ref<Breed | null>(null);
  const groupName = ref<string | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  async function resolveGroupName(groupId: string | null): Promise<string | null> {
    if (!groupId) {
      return null;
    }

    try {
      if (!groupsCache) {
        groupsCache = await getGroups();
      }
      const found = groupsCache.find((group) => group.id === groupId);
      return found ? found.name : null;
    } catch {
      return null;
    }
  }

  async function loadBreed(id: string, forceRefresh = false): Promise<void> {
    if (!id) {
      breed.value = null;
      groupName.value = null;
      error.value = 'Breed identifier is missing.';
      return;
    }

    if (forceRefresh) {
      invalidateCachedBreed(id);
    }

    const cached = getCachedBreed(id);
    if (cached) {
      breed.value = cached;
      error.value = null;
      isLoading.value = false;
      groupName.value = await resolveGroupName(cached.groupId);
      return;
    }

    isLoading.value = true;
    error.value = null;

    try {
      const data = await fetchAndCacheBreed(id);
      breed.value = data;
      groupName.value = await resolveGroupName(data.groupId);
    } catch (err: unknown) {
      breed.value = null;
      groupName.value = null;
      error.value =
        err instanceof Error
          ? err.message
          : 'Failed to load breed details. Please try again.';
    } finally {
      isLoading.value = false;
    }
  }

  return {
    breed,
    groupName,
    isLoading,
    error,
    loadBreed,
  };
}