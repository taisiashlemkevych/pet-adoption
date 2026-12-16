export type ApplicationStatus = 'pending' | 'approved' | 'rejected'

export type HousingType = 'apartment' | 'house' | 'other'

export interface AdoptionApplication {
  id: string
  petId: string
  applicantName: string
  applicantEmail: string
  applicantPhone: string
  housingType: HousingType
  hasOtherPets: boolean
  message: string
  status: ApplicationStatus
  createdAt: string
  updatedAt: string
}

export interface CreateApplicationPayload {
  petId: string
  applicantName: string
  applicantEmail: string
  applicantPhone: string
  housingType: HousingType
  hasOtherPets: boolean
  message: string
}
