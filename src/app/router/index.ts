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
