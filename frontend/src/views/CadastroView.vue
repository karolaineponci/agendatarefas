<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { obrigatorio, minimo, emailValido } from '@/utils/rules';

const auth = useAuthStore();
const router = useRouter();

const formRef = ref(null);
const nome = ref('');
const email = ref('');
const senha = ref('');
const confirmacao = ref('');
const carregando = ref(false);
const erro = ref('');

const senhasIguais = (v) => v === senha.value || 'As senhas não conferem.';

async function cadastrar() {
  erro.value = '';
  const { valid } = await formRef.value.validate();
  if (!valid) return;

  carregando.value = true;
  try {
    await auth.register(nome.value.trim(), email.value.trim(), senha.value);
    router.push({ name: 'home' });
  } catch (e) {
    erro.value = e.message;
  } finally {
    carregando.value = false;
  }
}
</script>

<template>
  <v-main>
    <v-row no-gutters class="fill-height" style="min-height: 100vh">
      <v-col md="6" class="painel-login d-none d-md-flex flex-column justify-space-between pa-12">
        <div class="d-flex align-center ga-2">
          <v-icon icon="mdi-check-decagram" size="32" />
          <span class="text-h6 font-weight-bold">Agenda de Tarefas</span>
        </div>
        <h1 class="text-h3 titulo-pagina">Crie sua conta e organize a semana em minutos.</h1>
        <div class="text-caption" style="opacity: 0.7">FACET-SNP-310 · UNEMAT</div>
      </v-col>

      <v-col cols="12" md="6" class="d-flex align-center justify-center pa-6">
        <div style="width: 100%; max-width: 380px">
          <h2 class="text-h5 titulo-pagina mb-1">Criar conta</h2>
          <p class="text-medium-emphasis mb-6">Preencha os dados abaixo.</p>

          <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">{{ erro }}</v-alert>

          <v-form ref="formRef" @submit.prevent="cadastrar">
            <v-text-field v-model="nome" label="Nome" autocomplete="name" :rules="[obrigatorio, minimo(2)]" />
            <v-text-field
              v-model="email"
              label="E-mail"
              type="email"
              autocomplete="email"
              :rules="[obrigatorio, emailValido]"
            />
            <v-text-field
              v-model="senha"
              label="Senha"
              type="password"
              autocomplete="new-password"
              hint="Mínimo de 6 caracteres"
              :rules="[obrigatorio, minimo(6)]"
            />
            <v-text-field
              v-model="confirmacao"
              label="Confirmar senha"
              type="password"
              autocomplete="new-password"
              :rules="[obrigatorio, senhasIguais]"
            />
            <v-btn type="submit" color="primary" size="large" block variant="flat" :loading="carregando">
              Criar conta
            </v-btn>
          </v-form>

          <p class="text-body-2 mt-6 text-center">
            Já tem conta?
            <router-link :to="{ name: 'login' }" class="text-primary font-weight-bold">Entrar</router-link>
          </p>
        </div>
      </v-col>
    </v-row>
  </v-main>
</template>
