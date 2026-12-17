<script setup lang="ts">
import { computed } from 'vue'
import { useThemeStore } from '../../model/themeStore'

const themeStore = useThemeStore()

const buttonLabel = computed(() =>
  themeStore.isDark ? 'Switch to light theme' : 'Switch to dark theme',
)
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="buttonLabel"
    :aria-pressed="themeStore.isDark"
    :title="buttonLabel"
    @click="themeStore.toggleTheme"
  >
    <i
      class="pi theme-toggle__icon"
      :class="themeStore.isDark ? 'pi-sun' : 'pi-moon'"
      aria-hidden="true"
    />
  </button>
</template>

<style lang="scss" scoped src="./ThemeToggle.scss"></style>