<script setup lang="ts">
import { watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import Button from 'primevue/button'
import { petFormSchema, type PetFormValues } from '../model/petFormSchema'

const props = withDefaults(
  defineProps<{
    mode: 'create' | 'edit'
    isSubmitting?: boolean
  }>(),
  {
    isSubmitting: false,
  },
)

const emit = defineEmits<{
  submit: [values: PetFormValues]
  cancel: []
  dirtyChange: [isDirty: boolean]
}>()

const model = defineModel<PetFormValues>({ required: true })

const {
  handleSubmit,
  meta,
  resetForm,
  values,
  submitCount,
} = useForm<PetFormValues>({
  validationSchema: toTypedSchema(petFormSchema),
  initialValues: { ...model.value },
})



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
      resetForm({ values: { ...nextModel } })
    }
  },
  { deep: true },
)

watch(
  () => meta.value.dirty,
  (dirty) => {
    emit('dirtyChange', dirty)
  },
  { immediate: true },
)

const onSubmit = handleSubmit((validatedValues) => {
  emit('submit', { ...validatedValues })
})

function handleCancel(): void {
  emit('cancel')
}
</script>

<template>
    <form @submit.prevent="onSubmit" class="pet-form">
        <slot name="form-fields" />
        <div class="pet-form__actions">
        <Button
            type="submit"
            label="Submit"
            :loading="props.isSubmitting"
            :disabled="props.isSubmitting || submitCount > 0 && !meta.dirty"
        />
        <Button
            type="button"
            label="Cancel"
            class="p-button-secondary"
            @click="handleCancel"
        />
        </div>
    </form>
</template>

<style lang="scss" scoped src="./PetForm.scss"></style>
