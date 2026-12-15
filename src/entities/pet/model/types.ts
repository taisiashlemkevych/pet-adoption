export type PetSpecies = 'dog' | 'cat' | 'other'

export type PetGender = 'male' | 'female'

export type PetSize = 'small' | 'medium' | 'large'

export type PetStatus = 'available' | 'pending' | 'adopted'

export interface Pet {
  id: string
  name: string
  species: PetSpecies
  breedId?: string
  breedName: string
  ageMonths: number
  gender: PetGender
  size: PetSize
  city: string
  description: string
  imageUrl?: string
  vaccinated: boolean
  status: PetStatus
  createdAt: string
  updatedAt: string
}

export interface CreatePetPayload {
  name: string
  species: PetSpecies
  breedId?: string
  breedName: string
  ageMonths: number
  gender: PetGender
  size: PetSize
  city: string
  description: string
  imageUrl?: string
  vaccinated: boolean
  status?: PetStatus
}

export type UpdatePetPayload = Partial<Omit<Pet, 'id' | 'createdAt' | 'updatedAt'>>