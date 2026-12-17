import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import 'primeicons/primeicons.css'
import './style.css'

import App from './App.vue'
import router from './app/router'
import { useThemeStore } from './shared/model/themeStore'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
useThemeStore(pinia)
app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: '[data-theme="dark"]',
    },
  },
})

app.mount('#app')