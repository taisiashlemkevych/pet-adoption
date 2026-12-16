import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

export function useUnsavedChangesGuard(
  isDirty: Ref<boolean>,
  message = 'You have unsaved changes. Are you sure you want to leave this page?',
): void {
  onBeforeRouteLeave(() => {
    if (!isDirty.value) {
      return true
    }
    return window.confirm(message)
  })

  
  function handleBeforeUnload(event: BeforeUnloadEvent): void {
    if (!isDirty.value) {
      return
    }
    event.preventDefault()
    event.returnValue = ''
  }

  onMounted(() => {
    window.addEventListener('beforeunload', handleBeforeUnload)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('beforeunload', handleBeforeUnload)
  })
}
