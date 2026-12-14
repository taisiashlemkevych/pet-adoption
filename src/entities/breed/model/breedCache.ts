import { getBreedById } from '../api/breedRepository';
import type { Breed } from './types';

const breedCache = new Map<string, Breed>();
const inFlightRequests = new Map<string, Promise<Breed>>();

export function getCachedBreed(id: string): Breed | undefined {
  return breedCache.get(id);
}

export function invalidateCachedBreed(id: string): void {
  breedCache.delete(id);
}

export async function fetchAndCacheBreed(id: string): Promise<Breed> {
  const cached = breedCache.get(id);
  if (cached) {
    return cached;
  }

  const existingRequest = inFlightRequests.get(id);
  if (existingRequest) {
    return existingRequest;
  }

  const request = getBreedById(id)
    .then((breed) => {
      breedCache.set(id, breed);
      return breed;
    })
    .finally(() => {
      inFlightRequests.delete(id);
    });

  inFlightRequests.set(id, request);
  return request;
}

export function prefetchBreed(id: string): void {
  if (!id || breedCache.has(id) || inFlightRequests.has(id)) {
    return;
  }

  void fetchAndCacheBreed(id).catch(() => { });
}