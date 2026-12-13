<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useDisplay } from 'vuetify';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const { mdAndUp } = useDisplay();

const drawer = ref(mdAndUp.value);

const itensMenu = [
  { titulo: 'Início', icone: 'mdi-view-dashboard-outline', rota: 'home' },
  { titulo: 'Tarefas', icone: 'mdi-format-list-checks', rota: 'tarefas' },
  { titulo: 'Categorias', icone: 'mdi-tag-multiple-outline', rota: 'categorias' }
];

function sair() {
  auth.logout();
  router.push({ name: 'login' });
}
</script>

<template>
  <v-navigation-drawer v-model="drawer" color="secondary" width="250">
    <div class="d-flex align-center ga-2 px-4 py-5">
      <v-icon icon="mdi-check-decagram" size="30" color="white" />
      <span class="text-h6 font-weight-bold">Agenda de Tarefas</span>
    </div>

    <v-list nav class="px-2">
      <v-list-item
        v-for="item in itensMenu"
        :key="item.rota"
        :to="{ name: item.rota }"
        :prepend-icon="item.icone"
        :title="item.titulo"
        rounded="lg"
        exact
      />
    </v-list>
  </v-navigation-drawer>

  <v-app-bar flat border="b" color="surface">
    <v-app-bar-nav-icon aria-label="Abrir ou fechar o menu" @click="drawer = !drawer" />
    <v-spacer />

    <div class="d-none d-sm-flex align-center ga-2 mr-2">
      <v-avatar color="primary" size="32">
        <span class="text-body-2 font-weight-bold">{{ auth.user?.nome?.charAt(0).toUpperCase() }}</span>
      </v-avatar>
      <div class="text-body-2 font-weight-medium">{{ auth.user?.nome }}</div>
    </div>

    <v-btn variant="tonal" color="primary" prepend-icon="mdi-logout" class="mr-3" @click="sair">Sair</v-btn>
  </v-app-bar>

  <v-main>
    <v-container class="py-6" style="max-width: 1100px">
      <router-view />
    </v-container>
  </v-main>
</template>
