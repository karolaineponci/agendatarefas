// API pública externa: BrasilAPI (feriados nacionais)
const BASE = 'https://brasilapi.com.br/api/feriados/v1';

async function buscarAno(ano) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const resposta = await fetch(`${BASE}/${ano}`, { signal: controller.signal });
    if (!resposta.ok) throw new Error(`BrasilAPI respondeu ${resposta.status}`);
    return await resposta.json();
  } finally {
    clearTimeout(timer);
  }
}

// Próximos feriados a partir de hoje (olha o ano atual e o seguinte)
export async function proximosFeriados(quantidade = 5, dataHoje) {
  const anoAtual = Number(dataHoje.slice(0, 4));
  try {
    const [atual, proximo] = await Promise.all([buscarAno(anoAtual), buscarAno(anoAtual + 1)]);
    return [...atual, ...proximo]
      .filter((f) => f.date >= dataHoje)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, quantidade);
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('A BrasilAPI demorou demais para responder.');
    }
    throw new Error('Não foi possível carregar os feriados agora.');
  }
}
