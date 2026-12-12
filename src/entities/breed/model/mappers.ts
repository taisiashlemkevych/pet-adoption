import type { Breed, BreedDto, BreedGroup, GroupDto } from "./types";

export function mapBreedDtoToBreed(dto: BreedDto): Breed {
  const attributes = dto.attributes;

  return {
    id: dto.id,
    name: attributes.name,
    description: attributes.description,
    life: attributes.life,
    maleWeight: attributes.male_weight,
    femaleWeight: attributes.female_weight,
    hypoallergenic: attributes.hypoallergenic,
    groupId: dto.relationships?.group?.data?.id ?? null,
    images: attributes.images ?? [],
  };
}

export function mapGroupDtoToGroup(dto: GroupDto): BreedGroup {
  return {
    id: dto.id,
    name: dto.attributes.name,
    breedIds: dto.relationships?.breeds?.data.map((breed) => breed.id) ?? [],
  };
}
