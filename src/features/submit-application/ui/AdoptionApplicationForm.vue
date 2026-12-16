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
  resetForm,
  values,
  setFieldValue,
} = useForm<ApplicationFormValues>({
  validationSchema: toTypedSchema(applicationFormSchema),
  initialValues: {
    ...model.value,
    petId: props.lockedPetId || model.value.petId,
  },
})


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
    <div class="adoption-application-form">
        <template v-if="submittedApplication">
        <div class="adoption-application-form__confirmation">
            <h2>Application Submitted</h2>
            <p>Your application for {{ selectedPet?.name }} has been submitted successfully.</p>
            <Button
            label="Submit Another Application"
            icon="pi pi-plus"
            @click="startNewApplication"
            />
        </div>
        </template>
    
        <template v-else>
        <form @submit.prevent="onSubmit">
            <slot
            :values="values"
            :errors="errors"
            :availablePets="availablePets"
            :selectedPet="selectedPet"
            :isSubmitting="isSubmitting"
            />
        </form>
        </template>
    </div>
</template>

<style lang="scss" scoped src="./AdoptionApplicationForm.scss"></style>
