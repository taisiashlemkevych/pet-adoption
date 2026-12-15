<script setup lang="ts">
import { useFavoritesStore } from '../../../entities/breed'

const favoritesStore = useFavoritesStore()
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
    </div>
  </header>
</template>

<style lang="scss" scoped src="./AppHeader.scss"></style>