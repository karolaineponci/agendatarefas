<script setup>
import { ref, onMounted } from 'vue';
import { proximosFeriados } from '@/services/feriadosService';
import { hoje } from '@/utils/format';

const feriados = ref([]);
const carregando = ref(false);
const erro = ref('');

async function carregar() {
  carregando.value = true;
  erro.value = '';
  try {
    feriados.value = await proximosFeriados(5, hoje());
  } catch (e) {
    erro.value = e.message;
  } finally {
    carregando.value = false;
  }
}

function formatar(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  });
}

onMounted(carregar);
</script>

<template>
  <v-card border flat>
    <v-card-title class="pt-4 px-5">Próximos feriados</v-card-title>
    <v-card-subtitle class="px-5">Dados da BrasilAPI</v-card-subtitle>

    <v-card-text class="px-2">
      <div v-if="carregando" class="d-flex justify-center py-6">
        <v-progress-circular indeterminate color="primary" />
      </div>

      <v-alert v-else-if="erro" type="error" variant="tonal" class="mx-3">
        {{ erro }}
        <template #append>
          <v-btn size="small" variant="text" @click="carregar">Tentar de novo</v-btn>
        </template>
      </v-alert>

      <v-list v-else density="compact" lines="one">
        <v-list-item v-for="f in feriados" :key="f.date + f.name" :title="f.name" :subtitle="formatar(f.date)" />
        <v-list-item v-if="feriados.length === 0" title="Nenhum feriado encontrado." />
      </v-list>
    </v-card-text>
  </v-card>
</template>
