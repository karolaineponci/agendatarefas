<script setup>
import { ref, watch } from 'vue';
import { obrigatorio, minimo, maximo, corValida } from '@/utils/rules';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  categoria: { type: Object, default: null },
  salvando: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'salvar']);

const formRef = ref(null);
const campos = ref({ nome: '', cor: '#1D4ED8' });

watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return;
    campos.value = props.categoria
      ? { nome: props.categoria.nome, cor: props.categoria.cor }
      : { nome: '', cor: '#1D4ED8' };
    formRef.value?.resetValidation();
  }
);

async function enviar() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  emit('salvar', { nome: campos.value.nome.trim(), cor: campos.value.cor });
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="440" persistent @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title class="pt-5 px-6">{{ categoria ? 'Editar categoria' : 'Nova categoria' }}</v-card-title>

      <v-card-text class="px-6">
        <v-form ref="formRef" @submit.prevent="enviar">
          <v-text-field
            v-model="campos.nome"
            label="Nome"
            :rules="[obrigatorio, minimo(2), maximo(60)]"
            counter="60"
          />
          <v-text-field v-model="campos.cor" label="Cor" type="color" :rules="[obrigatorio, corValida]" />
        </v-form>
      </v-card-text>

      <v-card-actions class="px-6 pb-5">
        <v-spacer />
        <v-btn variant="text" :disabled="salvando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" :loading="salvando" @click="enviar">Salvar categoria</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
