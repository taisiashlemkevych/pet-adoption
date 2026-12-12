export interface BreedImage {
  url: string;
  width?: number;
  height?: number;
}

export interface Breed {
  id: string;
  name: string;
  description: string;
  life: {
    min: number;
    max: number;
  };
  maleWeight: {
    min: number;
    max: number;
  };
  femaleWeight: {
    min: number;
    max: number;
  };
  hypoallergenic: boolean;
  groupId: string | null;
  images: BreedImage[];
}

export interface BreedGroup {
  id: string;
  name: string;
  breedIds: string[];
}

export interface BreedAttributesDto {
  name: string;
  description: string;
  life: {
    min: number;
    max: number;
  };
  male_weight: {
    min: number;
    max: number;
  };
  female_weight: {
    min: number;
    max: number;
  };
  hypoallergenic: boolean;
  images?: BreedImage[];
}

export interface BreedDto {
  id: string;
  type: string;
  attributes: BreedAttributesDto;
  relationships?: {
    group?: {
      data: {
        id: string;
        type: string;
      } | null;
    };
  };
}

export interface GroupDto {
  id: string;
  type: string;
  attributes: {
    name: string;
  };
  relationships?: {
    breeds?: {
      data: Array<{
        id: string;
        type: string;
      }>;
    };
  };
}
