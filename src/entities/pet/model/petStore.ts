import type { CreatePetPayload, Pet, PetStatus, UpdatePetPayload } from './types'

const STORAGE_KEY = 'pet-adoption:pets'

const INITIAL_PETS: Pet[] = [
  {
    id: 'seed-pet-1',
    name: 'Барон',
    species: 'dog',
    breedName: 'Golden Retriever',
    ageMonths: 18,
    gender: 'male',
    size: 'large',
    city: 'Чернівці',
    description: 'Дружній та активний пес, добре ладнає з дітьми та іншими тваринами. Знає базові команди.',
    vaccinated: true,
    status: 'available',
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'seed-pet-2',
    name: 'Луна',
    species: 'dog',
    breedName: 'Beagle',
    ageMonths: 8,
    gender: 'female',
    size: 'medium',
    city: 'Львів',
    description: 'Допитлива й енергійна дівчинка, обожнює довгі прогулянки в парку та інтерактивні іграшки.',
    vaccinated: true,
    status: 'available',
    createdAt: '2026-12-11T14:30:00.000Z',
    updatedAt: '2026-12-11T14:30:00.000Z',
  },
]

