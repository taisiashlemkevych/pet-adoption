<script setup lang="ts">
</script>

<template>
  <main class="not-found">
    <div class="not-found__content">
      <span class="not-found__label">OOPS! PAGE NOT FOUND</span>

      <h1 class="not-found__code">
        404
      </h1>

      <h2 class="not-found__title">
        Something went wrong
      </h2>

      <p class="not-found__description">
        We couldn't find the page you're looking for.
        Let's get you back to finding your new best friend!
      </p>

      <div class="not-found__actions">
        <RouterLink
          to="/"
          class="not-found__button not-found__button--primary"
        >
          Back to home
        </RouterLink>
      </div>
    </div>
  </main>
</template>

<style lang="scss" src="./NotFoundPage.scss"></style>
