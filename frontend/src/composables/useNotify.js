import { reactive } from 'vue';

export const snackbar = reactive({ show: false, text: '', color: 'success' });

export function useNotify() {
  const mostrar = (text, color) => {
    snackbar.text = text;
    snackbar.color = color;
    snackbar.show = true;
  };
  return {
    sucesso: (texto) => mostrar(texto, 'success'),
    erro: (texto) => mostrar(texto, 'error')
  };
}
