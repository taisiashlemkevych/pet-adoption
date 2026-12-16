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
  errors,
  handleSubmit,
  defineField,
  meta,
  resetForm,
  values,
  submitCount,
} = useForm<PetFormValues>({
  validationSchema: toTypedSchema(petFormSchema),
  initialValues: { ...model.value },
})

const [name, nameAttrs] = defineField('name')
const [species, speciesAttrs] = defineField('species')
const [breedName, breedNameAttrs] = defineField('breedName')
const [ageMonths, ageMonthsAttrs] = defineField('ageMonths')
const [gender, genderAttrs] = defineField('gender')
const [size, sizeAttrs] = defineField('size')
const [city, cityAttrs] = defineField('city')
const [description, descriptionAttrs] = defineField('description')
const [imageUrl, imageUrlAttrs] = defineField('imageUrl')
const [vaccinated, vaccinatedAttrs] = defineField('vaccinated')
const [status, statusAttrs] = defineField('status')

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
  <form
    class="pet-form"
    novalidate
    @submit.prevent="onSubmit"
  >
    <div
      v-if="submitCount > 0 && !meta.valid"
      class="pet-form__alert"
      role="alert"
    >
      <i
        class="pi pi-exclamation-circle"
        aria-hidden="true"
      />
      <span>Please fix the highlighted validation errors before saving.</span>
    </div>


    <div class="pet-form__grid">
      <div class="pet-form__field">
        <label
          for="pet-name"
          class="pet-form__label"
        >
          Pet Name *
        </label>
        <input
          id="pet-name"
          v-model="name"
          v-bind="nameAttrs"
          type="text"
          class="pet-form__input"
          :class="{ 'pet-form__input--error': Boolean(errors.name) }"
          placeholder="e.g. Baron"
          :aria-invalid="Boolean(errors.name)"
          aria-describedby="pet-name-error"
        >
        <span
          v-if="errors.name"
          id="pet-name-error"
          class="pet-form__error"
        >
          {{ errors.name }}
        </span>
      </div>

      <div class="pet-form__field">
        <label
          for="pet-species"
          class="pet-form__label"
        >
          Species *
        </label>
        <select
          id="pet-species"
          v-model="species"
          v-bind="speciesAttrs"
          class="pet-form__select"
          :class="{ 'pet-form__select--error': Boolean(errors.species) }"
          :aria-invalid="Boolean(errors.species)"
        >
          <option value="dog">
            Dog
          </option>
          <option value="cat">
            Cat
          </option>
          <option value="other">
            Other
          </option>
        </select>
        <span
          v-if="errors.species"
          class="pet-form__error"
        >
          {{ errors.species }}
        </span>
      </div>

      <div class="pet-form__field">
        <label
          for="pet-breed"
          class="pet-form__label"
        >
          Breed *
        </label>
        <input
          id="pet-breed"
          v-model="breedName"
          v-bind="breedNameAttrs"
          type="text"
          class="pet-form__input"
          :class="{ 'pet-form__input--error': Boolean(errors.breedName) }"
          placeholder="e.g. Golden Retriever"
          :aria-invalid="Boolean(errors.breedName)"
          aria-describedby="pet-breed-error"
        >
        <span
          v-if="errors.breedName"
          id="pet-breed-error"
          class="pet-form__error"
        >
          {{ errors.breedName }}
        </span>
      </div>

      <div class="pet-form__field">
        <label
          for="pet-age"
          class="pet-form__label"
        >
          Age (in months) *
        </label>
        <input
          id="pet-age"
          v-model.number="ageMonths"
          v-bind="ageMonthsAttrs"
          type="number"
          min="0"
          max="360"
          step="1"
          class="pet-form__input"
          :class="{ 'pet-form__input--error': Boolean(errors.ageMonths) }"
          placeholder="e.g. 12"
          :aria-invalid="Boolean(errors.ageMonths)"
          aria-describedby="pet-age-error"
        >
        <span
          v-if="errors.ageMonths"
          id="pet-age-error"
          class="pet-form__error"
        >
          {{ errors.ageMonths }}
        </span>
      </div>

      <div class="pet-form__field">
        <label
          for="pet-gender"
          class="pet-form__label"
        >
          Gender *
        </label>
        <select
          id="pet-gender"
          v-model="gender"
          v-bind="genderAttrs"
          class="pet-form__select"
        >
          <option value="male">
            Male
          </option>
          <option value="female">
            Female
          </option>
        </select>
        <span
          v-if="errors.gender"
          class="pet-form__error"
        >
          {{ errors.gender }}
        </span>
      </div>

      <div class="pet-form__field">
        <label
          for="pet-size"
          class="pet-form__label"
        >
          Size *
        </label>
        <select
          id="pet-size"
          v-model="size"
          v-bind="sizeAttrs"
          class="pet-form__select"
        >
          <option value="small">
            Small
          </option>
          <option value="medium">
            Medium
          </option>
          <option value="large">
            Large
          </option>
        </select>
        <span
          v-if="errors.size"
          class="pet-form__error"
        >
          {{ errors.size }}
        </span>
      </div>

      <div class="pet-form__field">
        <label
          for="pet-city"
          class="pet-form__label"
        >
          City *
        </label>
        <input
          id="pet-city"
          v-model="city"
          v-bind="cityAttrs"
          type="text"
          class="pet-form__input"
          :class="{ 'pet-form__input--error': Boolean(errors.city) }"
          placeholder="e.g. Chernivtsi"
          :aria-invalid="Boolean(errors.city)"
          aria-describedby="pet-city-error"
        >
        <span
          v-if="errors.city"
          id="pet-city-error"
          class="pet-form__error"
        >
          {{ errors.city }}
        </span>
      </div>

      <div
        v-if="props.mode === 'edit'"
        class="pet-form__field"
      >
        <label
          for="pet-status"
          class="pet-form__label"
        >
          Adoption Status *
        </label>
        <select
          id="pet-status"
          v-model="status"
          v-bind="statusAttrs"
          class="pet-form__select"
        >
          <option value="available">
            Available
          </option>
          <option value="pending">
            Pending
          </option>
          <option value="adopted">
            Adopted
          </option>
        </select>
        <span
          v-if="errors.status"
          class="pet-form__error"
        >
          {{ errors.status }}
        </span>
      </div>

      <div class="pet-form__field pet-form__field--full">
        <label
          for="pet-image"
          class="pet-form__label"
        >
          Photo URL (optional)
        </label>
        <input
          id="pet-image"
          v-model="imageUrl"
          v-bind="imageUrlAttrs"
          type="url"
          class="pet-form__input"
          :class="{ 'pet-form__input--error': Boolean(errors.imageUrl) }"
          placeholder="https://example.com/pet-photo.jpg"
          :aria-invalid="Boolean(errors.imageUrl)"
          aria-describedby="pet-image-error"
        >
        <span
          v-if="errors.imageUrl"
          id="pet-image-error"
          class="pet-form__error"
        >
          {{ errors.imageUrl }}
        </span>
      </div>

      <div class="pet-form__field pet-form__field--full">
        <label
          for="pet-description"
          class="pet-form__label"
        >
          Description *
        </label>
        <textarea
          id="pet-description"
          v-model="description"
          v-bind="descriptionAttrs"
          rows="4"
          class="pet-form__textarea"
          :class="{ 'pet-form__textarea--error': Boolean(errors.description) }"
          placeholder="Describe temperament, habits, and ideal home environment..."
          :aria-invalid="Boolean(errors.description)"
          aria-describedby="pet-description-error"
        />
        <span
          v-if="errors.description"
          id="pet-description-error"
          class="pet-form__error"
        >
          {{ errors.description }}
        </span>
      </div>

      <div class="pet-form__field pet-form__field--full">
        <label class="pet-form__checkbox">
          <input
            v-model="vaccinated"
            v-bind="vaccinatedAttrs"
            type="checkbox"
          >
          <span>Pet is vaccinated and health-checked</span>
        </label>
      </div>
    </div>

    
    <div class="pet-form__actions">
      <Button
        type="button"
        label="Cancel"
        severity="secondary"
        outlined
        :disabled="props.isSubmitting"
        @click="handleCancel"
      />

      <Button
        type="submit"
        :label="props.mode === 'create' ? 'Publish Listing' : 'Save Changes'"
        :icon="props.isSubmitting ? 'pi pi-spin pi-spinner' : 'pi pi-check'"
        :disabled="props.isSubmitting || (submitCount > 0 && !meta.valid)"
        :loading="props.isSubmitting"
      />
    </div>
  </form>
</template>

<style lang="scss" scoped src="./PetForm.scss"></style>
