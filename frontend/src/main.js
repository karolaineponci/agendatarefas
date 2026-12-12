import { createApp } from 'vue';
import { createPinia } from 'pinia';

import App from './App.vue';
import router from './router';
import vuetify from './plugins/vuetify';
import { useAuthStore } from './stores/auth';
import { setUnauthorizedHandler } from './services/api';
import './styles/main.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(vuetify);

const auth = useAuthStore(pinia);
setUnauthorizedHandler(() => {
  auth.logout();
  router.push({ name: 'login', query: { sessao: 'expirada' } });
});

app.mount('#app');
