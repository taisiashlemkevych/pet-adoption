import { http } from '../../../shared/api';
import type { Breed, BreedDto } from '../model/types';
import { mapBreedDtoToBreed } from '../model/mappers';

interface PaginationDto {
  current: number;
  next: number | null;
  last: number;
  records: number;
}

interface BreedListResponse {
  data: BreedDto[];
  meta: {
    pagination: PaginationDto;
  };
}

interface BreedResponse {
  data: BreedDto;
}

export interface BreedPagination {
  current: number;
  next: number | null;
  last: number;
  records: number;
}

export interface BreedsResult {
  data: Breed[];
  pagination: BreedPagination;
}

export interface GetBreedsParams {
  page?: number;
  pageSize?: number;
}

export async function getBreeds({
  page = 1,
  pageSize = 12,
}: GetBreedsParams = {}): Promise<BreedsResult> {
  const response = await http.get<BreedListResponse>('/breeds', {
    params: {
      'page[number]': page,
      'page[size]': pageSize,
    },
  });

  return {
    data: response.data.data.map(mapBreedDtoToBreed),
    pagination: response.data.meta.pagination,
  };
}

export async function getBreedById(id: string): Promise<Breed> {
  const response = await http.get<BreedResponse>(`/breeds/${id}`);

  return mapBreedDtoToBreed(response.data.data);
}
