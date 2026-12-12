import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

import AppLayout from '@/layouts/AppLayout.vue';
import LoginView from '@/views/LoginView.vue';
import CadastroView from '@/views/CadastroView.vue';
import HomeView from '@/views/HomeView.vue';
import TarefasView from '@/views/TarefasView.vue';
import CategoriasView from '@/views/CategoriasView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { guest: true } },
    { path: '/cadastro', name: 'cadastro', component: CadastroView, meta: { guest: true } },
    {
      path: '/',
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'home', component: HomeView },
        { path: 'tarefas', name: 'tarefas', component: TarefasView },
        { path: 'categorias', name: 'categorias', component: CategoriasView }
      ]
    },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  const logado = auth.sessaoValida();

  if (to.matched.some((r) => r.meta.requiresAuth) && !logado) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (to.meta.guest && logado) {
    return { name: 'home' };
  }
});

export default router;
