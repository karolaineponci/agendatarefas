// Regras de validação (mensagens em português) usadas nos formulários Vuetify
export const obrigatorio = (v) =>
  (v !== null && v !== undefined && String(v).trim() !== '') || 'Campo obrigatório.';

export const minimo = (n) => (v) =>
  (v || '').trim().length >= n || `Use pelo menos ${n} caracteres.`;

export const maximo = (n) => (v) =>
  (v || '').length <= n || `Use no máximo ${n} caracteres.`;

export const emailValido = (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '') || 'Informe um e-mail válido.';

export const corValida = (v) =>
  /^#[0-9a-fA-F]{6}$/.test(v || '') || 'Escolha uma cor válida.';
