<script setup>
import { ref, watch } from 'vue';
import { PRIORIDADES, hoje } from '@/utils/format';
import { obrigatorio, minimo, maximo } from '@/utils/rules';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  tarefa: { type: Object, default: null },
  categorias: { type: Array, default: () => [] },
  salvando: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'salvar']);

const formRef = ref(null);
const campos = ref(vazio());

function vazio() {
  return { titulo: '', descricao: '', prazo: hoje(), prioridade: 2, categoria_id: null, concluida: false };
}

// Ao abrir o diálogo: carrega a tarefa (edição) ou zera os campos (cadastro)
watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return;
    campos.value = props.tarefa
      ? {
          titulo: props.tarefa.titulo,
          descricao: props.tarefa.descricao || '',
          prazo: props.tarefa.prazo,
          prioridade: props.tarefa.prioridade,
          categoria_id: props.tarefa.categoria_id,
          concluida: props.tarefa.concluida
        }
      : vazio();
    formRef.value?.resetValidation();
  }
);

async function enviar() {
  const { valid } = await formRef.value.validate();
  if (!valid) return; // dados inválidos não são enviados
  emit('salvar', { ...campos.value, titulo: campos.value.titulo.trim() });
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="560" persistent @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title class="pt-5 px-6">{{ tarefa ? 'Editar tarefa' : 'Nova tarefa' }}</v-card-title>

      <v-card-text class="px-6">
        <v-alert v-if="categorias.length === 0" type="warning" variant="tonal" class="mb-4">
          Cadastre uma categoria antes de criar tarefas.
          <template #append>
            <v-btn :to="{ name: 'categorias' }" variant="text" size="small">Ir para categorias</v-btn>
          </template>
        </v-alert>

        <v-form ref="formRef" @submit.prevent="enviar">
          <v-text-field
            v-model="campos.titulo"
            label="Título"
            :rules="[obrigatorio, minimo(3), maximo(120)]"
            counter="120"
          />
          <v-textarea
            v-model="campos.descricao"
            label="Descrição (opcional)"
            rows="3"
            auto-grow
            :rules="[maximo(1000)]"
          />
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field v-model="campos.prazo" label="Prazo" type="date" :rules="[obrigatorio]" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="campos.prioridade"
                label="Prioridade"
                :items="PRIORIDADES"
                item-title="title"
                item-value="value"
                :rules="[obrigatorio]"
              />
            </v-col>
          </v-row>
          <v-autocomplete
            v-model="campos.categoria_id"
            label="Categoria"
            :items="categorias"
            item-title="nome"
            item-value="id"
            no-data-text="Nenhuma categoria encontrada"
            :rules="[obrigatorio]"
          />
          <v-switch v-model="campos.concluida" label="Tarefa concluída" color="primary" hide-details inset />
        </v-form>
      </v-card-text>

      <v-card-actions class="px-6 pb-5">
        <v-spacer />
        <v-btn variant="text" :disabled="salvando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" :loading="salvando" :disabled="categorias.length === 0" @click="enviar">
          Salvar tarefa
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
