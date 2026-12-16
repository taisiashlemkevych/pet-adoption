import { z } from 'zod'
import type { HousingType } from '../../../entities/adoption-application'

export const applicationFormSchema = z.object({
  petId: z
    .string()
    .trim()
    .min(1, 'Please select a pet to adopt'),
  applicantName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name must be 80 characters or less'),
  applicantEmail: z
    .string()
    .trim()
    .email('Please enter a valid email address'),
  applicantPhone: z
    .string()
    .trim()
    .min(7, 'Phone number must be at least 7 digits')
    .max(25, 'Phone number is too long')
    .regex(/^[+\d\s()-]+$/, 'Phone number can contain only digits, spaces, +, -, and ()'),
  housingType: z.enum(['apartment', 'house', 'other']),
  hasOtherPets: z.boolean(),
  message: z
    .string()
    .trim()
    .min(15, 'Please write at least 15 characters about your home and experience')
    .max(600, 'Message must be 600 characters or less'),
})

export interface ApplicationFormValues {
  petId: string
  applicantName: string
  applicantEmail: string
  applicantPhone: string
  housingType: HousingType
  hasOtherPets: boolean
  message: string
}

export function createDefaultApplicationFormValues(petId = ''): ApplicationFormValues {
  return {
    petId,
    applicantName: '',
    applicantEmail: '',
    applicantPhone: '',
    housingType: 'apartment',
    hasOtherPets: false,
    message: '',
  }
}
