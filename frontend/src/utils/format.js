export const PRIORIDADES = [
  { value: 1, title: 'Baixa', color: 'success' },
  { value: 2, title: 'Média', color: 'warning' },
  { value: 3, title: 'Alta', color: 'error' }
];

export function prioridadeInfo(valor) {
  return PRIORIDADES.find((p) => p.value === Number(valor)) || PRIORIDADES[1];
}

// '2026-12-14' -> '14/12/2026'
export function formatarData(iso) {
  if (!iso) return '';
  const [ano, mes, dia] = String(iso).slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

// Data de hoje no fuso local, no formato AAAA-MM-DD
export function hoje() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export function estaAtrasada(tarefa) {
  return !tarefa.concluida && tarefa.prazo < hoje();
}
