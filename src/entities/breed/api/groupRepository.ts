import { http } from '../../../shared/api';
import type { BreedGroup, GroupDto } from '../model/types';
import { mapGroupDtoToGroup } from '../model/mappers';

interface GroupListResponse {
  data: GroupDto[];
}

export async function getGroups(): Promise<BreedGroup[]> {
  const response = await http.get<GroupListResponse>('/groups', {
    params: {
      'page[size]': 1000,
    },
  });

  return response.data.data.map(mapGroupDtoToGroup);
}
