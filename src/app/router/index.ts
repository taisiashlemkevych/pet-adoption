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
  ],
})

export default router