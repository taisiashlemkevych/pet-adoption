<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import Button from 'primevue/button'
import {
  useAdoptionApplicationStore,
  type AdoptionApplication,
} from '../../../entities/adoption-application'
import { usePetStore } from '../../../entities/pet'
import {
  applicationFormSchema,
  createDefaultApplicationFormValues,
  type ApplicationFormValues,
} from '../model/applicationFormSchema'

const props = withDefaults(
  defineProps<{
    lockedPetId?: string
  }>(),
  {
    lockedPetId: '',
  },
)

const emit = defineEmits<{
  submitted: [application: AdoptionApplication]
}>()

const model = defineModel<ApplicationFormValues>({ required: true })

const petStore = usePetStore()
const applicationStore = useAdoptionApplicationStore()

const isSubmitting = ref(false)
const submittedApplication = ref<AdoptionApplication | null>(null)

const availablePets = computed(() => petStore.availablePets)

const selectedPet = computed(() => {
  const targetId = props.lockedPetId || model.value.petId
  return targetId ? petStore.getPetById(targetId) : undefined
})

const {
  errors,
  handleSubmit,
  defineField,
  meta,
  resetForm,
  values,
  submitCount,
  setFieldValue,
} = useForm<ApplicationFormValues>({
  validationSchema: toTypedSchema(applicationFormSchema),
  initialValues: {
    ...model.value,
    petId: props.lockedPetId || model.value.petId,
  },
})

const [petId, petIdAttrs] = defineField('petId')
const [applicantName, applicantNameAttrs] = defineField('applicantName')
const [applicantEmail, applicantEmailAttrs] = defineField('applicantEmail')
const [applicantPhone, applicantPhoneAttrs] = defineField('applicantPhone')
const [housingType, housingTypeAttrs] = defineField('housingType')
const [hasOtherPets, hasOtherPetsAttrs] = defineField('hasOtherPets')
const [message, messageAttrs] = defineField('message')

watch(
  () => props.lockedPetId,
  (nextLockedId) => {
    if (nextLockedId) {
      setFieldValue('petId', nextLockedId)
    }
  },
  { immediate: true },
)

watch(
  values,
  (updatedValues) => {
    model.value = {
      ...model.value,
      ...updatedValues,
    }
  },
  { deep: true },
)

watch(
  () => model.value,
  (nextModel) => {
    if (JSON.stringify(nextModel) !== JSON.stringify(values)) {
      resetForm({
        values: {
          ...nextModel,
          petId: props.lockedPetId || nextModel.petId,
        },
      })
    }
  },
  { deep: true },
)

const onSubmit = handleSubmit(async (validatedValues) => {
  if (isSubmitting.value) {
    return
  }

  isSubmitting.value = true

  try {
    await new Promise((resolve) => setTimeout(resolve, 400))

    const targetPetId = props.lockedPetId || validatedValues.petId
    const created = applicationStore.submitApplication({
      ...validatedValues,
      petId: targetPetId,
    })

    petStore.updatePetStatus(targetPetId, 'pending')
    submittedApplication.value = created
    emit('submitted', created)
  } finally {
    isSubmitting.value = false
  }
})

function startNewApplication(): void {
  submittedApplication.value = null
  const freshValues = createDefaultApplicationFormValues(props.lockedPetId)
  model.value = freshValues
  resetForm({ values: freshValues })
}
</script>

<template>
  <div
    v-if="submittedApplication"
    class="application-success"
    role="status"
    aria-live="polite"
  >
    <div class="application-success__icon">
      <i
        class="pi pi-check-circle"
        aria-hidden="true"
      />
    </div>

    <h3 class="application-success__title">
      Application Submitted!
    </h3>

    <p class="application-success__description">
      Thank you, <strong>{{ submittedApplication.applicantName }}</strong>. Your adoption request
      <template v-if="selectedPet">
        for <strong>{{ selectedPet.name }}</strong>
      </template>
      has been recorded with status <strong>Pending Review</strong>.
    </p>

    <div class="application-success__actions">
      <RouterLink
        to="/applications"
        class="application-success__link"
      >
        View All Applications
      </RouterLink>

      <Button
        v-if="!lockedPetId && availablePets.length > 0"
        type="button"
        label="Submit Another Application"
        severity="secondary"
        outlined
        @click="startNewApplication"
      />
    </div>
  </div>

  <form
    v-else
    class="application-form"
    novalidate
    @submit.prevent="onSubmit"
  >
    <div
      v-if="submitCount > 0 && !meta.valid"
      class="application-form__alert"
      role="alert"
    >
      <i
        class="pi pi-exclamation-circle"
        aria-hidden="true"
      />
      <span>Please complete all required fields correctly before submitting.</span>
    </div>

    <div class="application-form__grid">
      <div
        v-if="!lockedPetId"
        class="application-form__field application-form__field--full"
      >
        <label
          for="app-pet"
          class="application-form__label"
        >
          Select Pet *
        </label>
        <select
          id="app-pet"
          v-model="petId"
          v-bind="petIdAttrs"
          class="application-form__select"
          :class="{ 'application-form__select--error': Boolean(errors.petId) }"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.petId)"
          aria-describedby="app-pet-error"
        >
          <option
            value=""
            disabled
          >
            Choose an available pet...
          </option>
          <option
            v-for="pet in availablePets"
            :key="pet.id"
            :value="pet.id"
          >
            {{ pet.name }} ({{ pet.breedName }} · {{ pet.city }})
          </option>
        </select>
        <span
          v-if="errors.petId"
          id="app-pet-error"
          class="application-form__error"
        >
          {{ errors.petId }}
        </span>
      </div>

      <div class="application-form__field">
        <label
          for="app-name"
          class="application-form__label"
        >
          Your Full Name *
        </label>
        <input
          id="app-name"
          v-model="applicantName"
          v-bind="applicantNameAttrs"
          type="text"
          class="application-form__input"
          :class="{ 'application-form__input--error': Boolean(errors.applicantName) }"
          placeholder="e.g. Olena Kovalenko"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.applicantName)"
          aria-describedby="app-name-error"
        >
        <span
          v-if="errors.applicantName"
          id="app-name-error"
          class="application-form__error"
        >
          {{ errors.applicantName }}
        </span>
      </div>

      <div class="application-form__field">
        <label
          for="app-email"
          class="application-form__label"
        >
          Email Address *
        </label>
        <input
          id="app-email"
          v-model="applicantEmail"
          v-bind="applicantEmailAttrs"
          type="email"
          class="application-form__input"
          :class="{ 'application-form__input--error': Boolean(errors.applicantEmail) }"
          placeholder="olena@example.com"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.applicantEmail)"
          aria-describedby="app-email-error"
        >
        <span
          v-if="errors.applicantEmail"
          id="app-email-error"
          class="application-form__error"
        >
          {{ errors.applicantEmail }}
        </span>
      </div>

      <div class="application-form__field">
        <label
          for="app-phone"
          class="application-form__label"
        >
          Phone Number *
        </label>
        <input
          id="app-phone"
          v-model="applicantPhone"
          v-bind="applicantPhoneAttrs"
          type="tel"
          class="application-form__input"
          :class="{ 'application-form__input--error': Boolean(errors.applicantPhone) }"
          placeholder="+380 67 123 45 67"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.applicantPhone)"
          aria-describedby="app-phone-error"
        >
        <span
          v-if="errors.applicantPhone"
          id="app-phone-error"
          class="application-form__error"
        >
          {{ errors.applicantPhone }}
        </span>
      </div>

      <div class="application-form__field">
        <label
          for="app-housing"
          class="application-form__label"
        >
          Housing Type *
        </label>
        <select
          id="app-housing"
          v-model="housingType"
          v-bind="housingTypeAttrs"
          class="application-form__select"
          :disabled="isSubmitting"
        >
          <option value="apartment">
            Apartment
          </option>
          <option value="house">
            Private House
          </option>
          <option value="other">
            Other
          </option>
        </select>
        <span
          v-if="errors.housingType"
          class="application-form__error"
        >
          {{ errors.housingType }}
        </span>
      </div>

      <div class="application-form__field application-form__field--full">
        <label
          for="app-message"
          class="application-form__label"
        >
          Why would you like to adopt? *
        </label>
        <textarea
          id="app-message"
          v-model="message"
          v-bind="messageAttrs"
          rows="4"
          class="application-form__textarea"
          :class="{ 'application-form__textarea--error': Boolean(errors.message) }"
          placeholder="Tell us about your daily routine, living space, and experience with pets..."
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.message)"
          aria-describedby="app-message-error"
        />
        <span
          v-if="errors.message"
          id="app-message-error"
          class="application-form__error"
        >
          {{ errors.message }}
        </span>
      </div>

      <div class="application-form__field application-form__field--full">
        <label class="application-form__checkbox">
          <input
            v-model="hasOtherPets"
            v-bind="hasOtherPetsAttrs"
            type="checkbox"
            :disabled="isSubmitting"
          >
          <span>I currently have other pets at home</span>
        </label>
      </div>
    </div>

    <div class="application-form__actions">
      <Button
        type="submit"
        :label="isSubmitting ? 'Submitting Application...' : 'Submit Adoption Application'"
        :icon="isSubmitting ? 'pi pi-spin pi-spinner' : 'pi pi-send'"
        :disabled="isSubmitting || (submitCount > 0 && !meta.valid)"
        :loading="isSubmitting"
      />
    </div>
  </form>
</template>

<style lang="scss" scoped src="./AdoptionApplicationForm.scss"></style>
