<script setup lang="ts">
import { AppHeader } from './widgets/header'
</script>

<template>
  <AppHeader />
  <RouterView v-slot="{ Component }">
    <KeepAlive include="CatalogPage">
      <component :is="Component" />
    </KeepAlive>
  </RouterView>
</template>