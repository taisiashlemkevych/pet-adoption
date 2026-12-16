import { z } from 'zod'
import type { Pet, PetGender, PetSize, PetSpecies, PetStatus } from '../../../entities/pet'

export const petFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Pet name must be at least 2 characters')
    .max(50, 'Pet name must be 50 characters or less'),
  species: z.enum(['dog', 'cat', 'other']),
  breedId: z.string().trim(),
  breedName: z
    .string()
    .trim()
    .min(2, 'Breed name must be at least 2 characters')
    .max(60, 'Breed name must be 60 characters or less'),
  ageMonths: z
    .number({
      invalid_type_error: 'Age in months is required',
    })
    .int('Age must be a whole number of months')
    .min(0, 'Age cannot be negative')
    .max(360, 'Age cannot exceed 360 months'),
  gender: z.enum(['male', 'female']),
  size: z.enum(['small', 'medium', 'large']),
  city: z
    .string()
    .trim()
    .min(2, 'City must be at least 2 characters')
    .max(60, 'City must be 60 characters or less'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must be 500 characters or less'),
  imageUrl: z
    .string()
    .trim()
    .url('Please enter a valid URL (e.g. https://...)')
    .or(z.literal('')),
  vaccinated: z.boolean(),
  status: z.enum(['available', 'pending', 'adopted']),
})

export interface PetFormValues {
  name: string
  species: PetSpecies
  breedId: string
  breedName: string
  ageMonths: number
  gender: PetGender
  size: PetSize
  city: string
  description: string
  imageUrl: string
  vaccinated: boolean
  status: PetStatus
}

export function createDefaultPetFormValues(): PetFormValues {
  return {
    name: '',
    species: 'dog',
    breedId: '',
    breedName: '',
    ageMonths: 6,
    gender: 'male',
    size: 'medium',
    city: '',
    description: '',
    imageUrl: '',
    vaccinated: true,
    status: 'available',
  }
}

export function petToFormValues(pet: Pet): PetFormValues {
  return {
    name: pet.name,
    species: pet.species,
    breedId: pet.breedId ?? '',
    breedName: pet.breedName,
    ageMonths: pet.ageMonths,
    gender: pet.gender,
    size: pet.size,
    city: pet.city,
    description: pet.description,
    imageUrl: pet.imageUrl ?? '',
    vaccinated: pet.vaccinated,
    status: pet.status,
  }
}
