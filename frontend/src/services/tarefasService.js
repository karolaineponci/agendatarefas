import { api } from './api';

export const tarefasService = {
  listar: (filtros = {}) => api.get('/tarefas', { params: filtros }),
  buscar: (id) => api.get(`/tarefas/${id}`),
  criar: (dados) => api.post('/tarefas', dados),
  atualizar: (id, dados) => api.put(`/tarefas/${id}`, dados),
  excluir: (id) => api.delete(`/tarefas/${id}`)
};
