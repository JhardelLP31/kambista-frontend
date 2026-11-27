import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import { createAppRouter } from './core/router';
import { useAuthStore } from './features/auth/stores/auth.store';
import './styles/main.css';

const app = createApp(App);
const pinia = createPinia();
const router = createAppRouter(undefined, pinia);

app.use(pinia);

const authStore = useAuthStore(pinia);
authStore.bindHttpSessionHooks(() => {
  if (router.currentRoute.value.name !== 'login') {
    void router.push({ name: 'login', query: { expired: '1' } });
  }
});

app.use(router);
app.mount('#app');
