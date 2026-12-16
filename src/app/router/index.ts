import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'catalog',
      component: () =>
        import('../../pages/catalog').then(
          (module) => module.CatalogPage,
        ),
    },
    {
      path: '/breeds/:id',
      name: 'breed-details',
      component: () =>
        import('../../pages/breed-details').then(
          (module) => module.BreedDetailsPage,
        ),
    },
    {
      path: '/pets',
      name: 'pets',
      component: () =>
        import('../../pages/pets').then(
          (module) => module.PetsPage,
        ),
    },
    {
      path: '/pets/new',
      name: 'pet-create',
      meta: { warnUnsavedChanges: true },
      component: () =>
        import('../../pages/pet-form').then(
          (module) => module.PetFormPage,
        ),
    },
    {
      path: '/pets/:id',
      name: 'pet-details',
      component: () =>
        import('../../pages/pet-details').then(
          (module) => module.PetDetailsPage,
        ),
    },
    {
      path: '/pets/:id/edit',
      name: 'pet-edit',
      meta: { warnUnsavedChanges: true },
      component: () =>
        import('../../pages/pet-form').then(
          (module) => module.PetFormPage,
        ),
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: () =>
        import('../../pages/favorites').then(
          (module) => module.FavoritesPage,
        ),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () =>
        import('../../pages/not-found').then(
          (module) => module.NotFoundPage,
        ),
    },
    {
      path: '/applications',
      name: 'applications',
      component: () =>
        import('../../pages/applications').then(
          (module) => module.ApplicationsPage,
        ),
    },

  ],
})

export default router
