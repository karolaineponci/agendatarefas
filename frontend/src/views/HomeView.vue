<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { tarefasService } from '@/services/tarefasService';
import FeriadosCard from '@/components/FeriadosCard.vue';
import { formatarData, estaAtrasada, prioridadeInfo } from '@/utils/format';

const auth = useAuthStore();

const tarefas = ref([]);
const carregando = ref(false);
const erro = ref('');

const pendentes = computed(() => tarefas.value.filter((t) => !t.concluida));
const concluidas = computed(() => tarefas.value.filter((t) => t.concluida));
const atrasadas = computed(() => tarefas.value.filter(estaAtrasada));
const proximas = computed(() => pendentes.value.slice(0, 5));

const resumo = computed(() => [
  { rotulo: 'Total', valor: tarefas.value.length, cor: 'primary' },
  { rotulo: 'Pendentes', valor: pendentes.value.length, cor: 'warning' },
  { rotulo: 'Atrasadas', valor: atrasadas.value.length, cor: 'error' },
  { rotulo: 'Concluídas', valor: concluidas.value.length, cor: 'success' }
]);

async function carregar() {
  carregando.value = true;
  erro.value = '';
  try {
    tarefas.value = await tarefasService.listar();
  } catch (e) {
    erro.value = e.message;
  } finally {
    carregando.value = false;
  }
}

onMounted(carregar);
</script>

<template>
  <h1 class="text-h4 titulo-pagina mb-1">Olá, {{ auth.user?.nome?.split(' ')[0] }}</h1>
  <p class="text-medium-emphasis mb-6">Veja como estão suas tarefas hoje.</p>

  <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
    {{ erro }}
    <template #append>
      <v-btn size="small" variant="text" @click="carregar">Tentar de novo</v-btn>
    </template>
  </v-alert>

  <v-row>
    <v-col v-for="item in resumo" :key="item.rotulo" cols="6" md="3">
      <v-card border flat class="pa-4">
        <div class="text-body-2 text-medium-emphasis">{{ item.rotulo }}</div>
        <v-skeleton-loader v-if="carregando" type="heading" />
        <div v-else class="text-h4 font-weight-bold" :class="`text-${item.cor}`">{{ item.valor }}</div>
      </v-card>
    </v-col>
  </v-row>

  <v-row class="mt-2">
    <v-col cols="12" md="7">
      <v-card border flat>
        <v-card-title class="pt-4 px-5 d-flex align-center">
          Próximas tarefas
          <v-spacer />
          <v-btn :to="{ name: 'tarefas' }" variant="text" size="small" color="primary">Ver todas</v-btn>
        </v-card-title>
        <v-card-text class="px-2">
          <div v-if="carregando" class="d-flex justify-center py-6">
            <v-progress-circular indeterminate color="primary" />
          </div>
          <v-list v-else-if="proximas.length" lines="two">
            <v-list-item v-for="t in proximas" :key="t.id" :title="t.titulo">
              <template #subtitle>
                <span :class="estaAtrasada(t) ? 'text-error font-weight-medium' : ''">
                  {{ estaAtrasada(t) ? 'Atrasada · ' : 'Até ' }}{{ formatarData(t.prazo) }}
                </span>
                · {{ t.categoria_nome }}
              </template>
              <template #append>
                <v-chip size="small" :color="prioridadeInfo(t.prioridade).color" variant="tonal">
                  {{ prioridadeInfo(t.prioridade).title }}
                </v-chip>
              </template>
            </v-list-item>
          </v-list>
          <div v-else class="text-center py-8 text-medium-emphasis">
            Nenhuma tarefa pendente. Cadastre uma na tela de tarefas.
          </div>
        </v-card-text>
      </v-card>
    </v-col>

    <v-col cols="12" md="5">
      <FeriadosCard />
    </v-col>
  </v-row>
</template>
