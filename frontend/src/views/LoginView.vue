<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { obrigatorio, emailValido } from '@/utils/rules';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const formRef = ref(null);
const email = ref('');
const senha = ref('');
const mostrarSenha = ref(false);
const carregando = ref(false);
const erro = ref('');

const sessaoExpirada = route.query.sessao === 'expirada';

async function entrar() {
  erro.value = '';
  const { valid } = await formRef.value.validate();
  if (!valid) return;

  carregando.value = true;
  try {
    await auth.login(email.value.trim(), senha.value);
    const destino = String(route.query.redirect || '');
    router.push(destino.startsWith('/') && !destino.startsWith('//') ? destino : { name: 'home' });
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
        <div>
          <h1 class="text-h3 titulo-pagina mb-4">Cada tarefa no seu prazo, cada prazo à vista.</h1>
          <p class="text-body-1" style="max-width: 420px; opacity: 0.85">
            Cadastre atividades por categoria, defina prioridades e acompanhe o que falta concluir.
          </p>
        </div>
        <div class="text-caption" style="opacity: 0.7">FACET-SNP-310 · UNEMAT</div>
      </v-col>

      <v-col cols="12" md="6" class="d-flex align-center justify-center pa-6">
        <div style="width: 100%; max-width: 380px">
          <div class="d-flex d-md-none align-center ga-2 mb-8">
            <v-icon icon="mdi-check-decagram" color="primary" size="30" />
            <span class="text-h6 font-weight-bold">Agenda de Tarefas</span>
          </div>

          <h2 class="text-h5 titulo-pagina mb-1">Entrar</h2>
          <p class="text-medium-emphasis mb-6">Use o e-mail e a senha cadastrados.</p>

          <v-alert v-if="sessaoExpirada && !erro" type="info" variant="tonal" class="mb-4">
            Sua sessão terminou. Entre novamente para continuar.
          </v-alert>
          <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">{{ erro }}</v-alert>

          <v-form ref="formRef" @submit.prevent="entrar">
            <v-text-field
              v-model="email"
              label="E-mail"
              type="email"
              autocomplete="email"
              prepend-inner-icon="mdi-email-outline"
              :rules="[obrigatorio, emailValido]"
            />
            <v-text-field
              v-model="senha"
              label="Senha"
              autocomplete="current-password"
              prepend-inner-icon="mdi-lock-outline"
              :type="mostrarSenha ? 'text' : 'password'"
              :append-inner-icon="mostrarSenha ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
              :rules="[obrigatorio]"
              @click:append-inner="mostrarSenha = !mostrarSenha"
            />
            <v-btn type="submit" color="primary" size="large" block variant="flat" :loading="carregando">Entrar</v-btn>
          </v-form>

          <p class="text-body-2 mt-6 text-center">
            Ainda não tem conta?
            <router-link :to="{ name: 'cadastro' }" class="text-primary font-weight-bold">Cadastre-se</router-link>
          </p>
        </div>
      </v-col>
    </v-row>
  </v-main>
</template>
