export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export const TOKEN_KEY = 'agendatarefas_token';

let aoNaoAutorizado = null;

export function setUnauthorizedHandler(fn) {
  aoNaoAutorizado = fn;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(metodo, caminho, { body, params, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let url = API_URL + caminho;
  if (params) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([chave, valor]) => {
      if (valor !== undefined && valor !== null && valor !== '') qs.append(chave, valor);
    });
    const texto = qs.toString();
    if (texto) url += `?${texto}`;
  }

  let resposta;
  try {
    resposta = await fetch(url, {
      method: metodo,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor. Verifique se a API está rodando.', 0);
  }

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
    dados = null;
  }

  if (!resposta.ok) {
    if (auth && (resposta.status === 401 || resposta.status === 403) && aoNaoAutorizado) {
      aoNaoAutorizado();
    }
    throw new ApiError((dados && dados.erro) || `Erro ${resposta.status} na requisição.`, resposta.status);
  }

  return dados;
}

export const api = {
  get: (caminho, opcoes) => request('GET', caminho, opcoes),
  post: (caminho, body, opcoes) => request('POST', caminho, { ...opcoes, body }),
  put: (caminho, body, opcoes) => request('PUT', caminho, { ...opcoes, body }),
  delete: (caminho, opcoes) => request('DELETE', caminho, opcoes)
};
