<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  titulo: { type: String, default: 'Confirmar' },
  mensagem: { type: String, default: '' },
  textoConfirmar: { type: String, default: 'Excluir' },
  carregando: { type: Boolean, default: false }
});

defineEmits(['update:modelValue', 'confirmar']);
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="420" persistent @update:model-value="$emit('update:modelValue', $event)">
    <v-card>
      <v-card-title class="pt-5 px-6">{{ titulo }}</v-card-title>
      <v-card-text class="px-6">{{ mensagem }}</v-card-text>
      <v-card-actions class="px-6 pb-5">
        <v-spacer />
        <v-btn variant="text" :disabled="carregando" @click="$emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="error" variant="flat" :loading="carregando" @click="$emit('confirmar')">
          {{ textoConfirmar }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
