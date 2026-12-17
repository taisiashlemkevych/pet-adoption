<script setup lang="ts">
import { useAdoptionApplicationStore } from '../../../entities/adoption-application'
import { useFavoritesStore } from '../../../entities/breed'
import { ThemeToggle } from '../../../shared/ui'

const favoritesStore = useFavoritesStore()
const applicationStore = useAdoptionApplicationStore()
</script>

<template>
  <header class="app-header">
    <div class="app-header__container">
      <RouterLink
        to="/"
        class="app-header__brand"
      >
        <i
          class="pi pi-heart-fill app-header__brand-icon"
          aria-hidden="true"
        />
        <span>Pet Adoption</span>
      </RouterLink>

      <div class="app-header__controls">
        <nav
          class="app-header__nav"
          aria-label="Main navigation"
        >
          <RouterLink
            to="/"
            class="app-header__link"
            exact-active-class="app-header__link--active"
          >
            Catalog
          </RouterLink>

          <RouterLink
            to="/pets"
            class="app-header__link"
            active-class="app-header__link--active"
          >
            Pets
          </RouterLink>

          <RouterLink
            to="/applications"
            class="app-header__link"
            active-class="app-header__link--active"
          >
            <span>Applications</span>
            <span
              v-if="applicationStore.pendingCount > 0"
              class="app-header__badge"
            >
              {{ applicationStore.pendingCount }}
            </span>
          </RouterLink>

          <RouterLink
            to="/favorites"
            class="app-header__link"
            active-class="app-header__link--active"
          >
            <span>Favorites</span>
            <span
              v-if="favoritesStore.favoritesCount > 0"
              class="app-header__badge"
            >
              {{ favoritesStore.favoritesCount }}
            </span>
          </RouterLink>
        </nav>

        <ThemeToggle />
      </div>
    </div>
  </header>
</template>

<style lang="scss" scoped src="./AppHeader.scss"></style>