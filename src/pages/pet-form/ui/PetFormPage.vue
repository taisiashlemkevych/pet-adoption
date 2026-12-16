<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { usePetStore } from '../../../entities/pet'
import {
  PetForm,
  createDefaultPetFormValues,
  petToFormValues,
  useUnsavedChangesGuard,
  type PetFormValues,
} from '../../../features/pet-form'
import { EmptyState } from '../../../shared/ui'
import Dialog from 'primevue/dialog'

const route = useRoute()
const router = useRouter()
const petStore = usePetStore()

const petId = computed(() => (route.params.id ? String(route.params.id) : null))
const isEditMode = computed(() => petId.value !== null)
const existingPet = computed(() => (petId.value ? petStore.getPetById(petId.value) : undefined))

const formValues = ref<PetFormValues>(createDefaultPetFormValues())
const isDirty = ref(false)
const isSubmitting = ref(false)
const isDeleteDialogVisible = ref(false)

useUnsavedChangesGuard(isDirty)

watch(
  [isEditMode, existingPet],
  ([editMode, pet]) => {
    if (editMode && pet) {
      formValues.value = petToFormValues(pet)
    } else if (!editMode) {
      formValues.value = createDefaultPetFormValues()
    }
    isDirty.value = false
  },
  { immediate: true },
)

function handleDirtyChange(dirty: boolean): void {
  isDirty.value = dirty
}

async function handleSubmit(values: PetFormValues): Promise<void> {
  if (isSubmitting.value) {
    return
  }

  isSubmitting.value = true

  try {
    await new Promise((resolve) => setTimeout(resolve, 250))

    const payload = {
      name: values.name,
      species: values.species,
      breedId: values.breedId || undefined,
      breedName: values.breedName,
      ageMonths: values.ageMonths,
      gender: values.gender,
      size: values.size,
      city: values.city,
      description: values.description,
      imageUrl: values.imageUrl || undefined,
      vaccinated: values.vaccinated,
      status: values.status,
    }

    if (isEditMode.value && petId.value) {
      const updated = petStore.updatePet(petId.value, payload)
      if (updated) {
        isDirty.value = false
        await router.push(`/pets/${updated.id}`)
      }
    } else {
      const created = petStore.createPet(payload)
      isDirty.value = false
      await router.push(`/pets/${created.id}`)
    }
  } finally {
    isSubmitting.value = false
  }
}

function handleCancel(): void {
  if (isEditMode.value && petId.value) {
    router.push(`/pets/${petId.value}`)
  } else {
    router.push('/pets')
  }
}

function handleDelete(): void {
  isDeleteDialogVisible.value = true
}

function confirmDelete(): void {
  if (!petId.value) {
    return
  }

  petStore.deletePet(petId.value)
  isDeleteDialogVisible.value = false
  isDirty.value = false
  router.push('/pets')
}

function goToPets(): void {
  router.push('/pets')
}
</script>

<template>
  <main class="pet-form-page">
    <div class="pet-form-page__container">
      <div class="pet-form-page__top-bar">
        <Button
          type="button"
          label="Back to Pets"
          icon="pi pi-arrow-left"
          severity="secondary"
          text
          @click="goToPets"
        />

        <Button
          v-if="isEditMode && existingPet"
          type="button"
          label="Delete Listing"
          icon="pi pi-trash"
          severity="danger"
          text
          @click="handleDelete"
        />
      </div>

      <template v-if="!isEditMode || existingPet">
        <header class="pet-form-page__header">
          <span class="pet-form-page__eyebrow">
            {{ isEditMode ? 'Update Listing' : 'New Listing' }}
          </span>
          <h1 class="pet-form-page__title">
            {{ isEditMode ? `Edit ${existingPet?.name}` : 'Add Pet for Adoption' }}
          </h1>
          <p class="pet-form-page__subtitle">
            {{
              isEditMode
                ? 'Update pet details or change adoption availability status.'
                : 'Fill in accurate details so future adopters can find their new companion.'
            }}
          </p>
        </header>

        <PetForm
          v-model="formValues"
          :mode="isEditMode ? 'edit' : 'create'"
          :is-submitting="isSubmitting"
          @submit="handleSubmit"
          @cancel="handleCancel"
          @dirty-change="handleDirtyChange"
        />
      </template>

      <EmptyState
        v-else
        title="Pet listing not found"
        description="The pet you are trying to edit does not exist or has already been removed."
        icon="pi-search"
        action-label="Back to Pets"
        action-icon="pi pi-arrow-left"
        @action="goToPets"
      />
    </div>
    <Dialog
      v-model:visible="isDeleteDialogVisible"
      modal
      :draggable="false"
      :closable="true"
      :style="{ width: '420px', maxWidth: 'calc(100vw - 32px)' }"
      header="Delete pet listing?"
      :pt="{ root: { class: 'pet-delete-dialog' } }"
    >
      <p class="pet-delete-dialog__description">
        Are you sure you want to delete
        <strong>{{ existingPet?.name }}</strong>?
        This action cannot be undone.
      </p>

      <div class="pet-delete-dialog__actions">
        <Button
          label="Cancel"
          severity="secondary"
          outlined
          @click="isDeleteDialogVisible = false"
        />

        <Button
          label="Delete"
          severity="danger"
          icon="pi pi-trash"
          @click="confirmDelete"
        />
      </div>
    </Dialog>
  </main>
</template>

<style lang="scss" scoped src="./PetFormPage.scss"></style>
