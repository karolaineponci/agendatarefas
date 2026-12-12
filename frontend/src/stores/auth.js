import { defineStore } from 'pinia';
import { api, TOKEN_KEY } from '@/services/api';

const USER_KEY = 'agendatarefas_user';

function tokenExpirado(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return !payload.exp || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function lerSessaoSalva() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    if (token && user && !tokenExpirado(token)) return { token, user };
  } catch {
    // localStorage indisponível ou conteúdo corrompido: começa deslogado
  }
  return { token: null, user: null };
}

export const useAuthStore = defineStore('auth', {
  // O estado inicial vem do localStorage: a sessão continua após F5 enquanto o token for válido.
  state: () => lerSessaoSalva(),

  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user)
  },

  actions: {
    guardarSessao({ token, usuario }) {
      this.token = token;
      this.user = usuario;
      try {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(usuario));
      } catch {
        // sem localStorage a sessão vale só até recarregar a página
      }
    },

    async login(email, senha) {
      const dados = await api.post('/auth/login', { email, senha }, { auth: false });
      this.guardarSessao(dados);
    },

    async register(nome, email, senha) {
      const dados = await api.post('/auth/register', { nome, email, senha }, { auth: false });
      this.guardarSessao(dados);
    },

    // Usada pelo guard: confere se o token ainda não expirou
    sessaoValida() {
      if (this.token && tokenExpirado(this.token)) {
        this.logout();
      }
      return this.isAuthenticated;
    },

    logout() {
      this.token = null;
      this.user = null;
      try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } catch {
        // ignora
      }
    }
  }
});
