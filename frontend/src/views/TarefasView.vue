<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from 'vue';
import { tarefasService } from '@/services/tarefasService';
import { categoriasService } from '@/services/categoriasService';
import { useNotify } from '@/composables/useNotify';
import TarefaForm from '@/components/TarefaForm.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { PRIORIDADES, formatarData, estaAtrasada, prioridadeInfo } from '@/utils/format';

const notificar = useNotify();

const tarefas = ref([]);
const categorias = ref([]);
const carregando = ref(false);
const erroLista = ref('');

const filtros = reactive({ titulo: '', categoriaId: null, status: 'todas', prioridade: null });
const opcoesStatus = [
  { title: 'Todas', value: 'todas' },
  { title: 'Pendentes', value: 'pendentes' },
  { title: 'Concluídas', value: 'concluidas' }
];

const cabecalhos = [
  { title: 'Título', key: 'titulo' },
  { title: 'Categoria', key: 'categoria_nome' },
  { title: 'Prioridade', key: 'prioridade' },
  { title: 'Prazo', key: 'prazo' },
  { title: 'Situação', key: 'concluida' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' }
];

const formAberto = ref(false);
const tarefaEditando = ref(null);
const salvando = ref(false);

const confirmarAberto = ref(false);
const tarefaExcluindo = ref(null);
const excluindo = ref(false);

async function carregar() {
  carregando.value = true;
  erroLista.value = '';
  try {
    tarefas.value = await tarefasService.listar({
      titulo: filtros.titulo,
      categoriaId: filtros.categoriaId,
      concluida: filtros.status === 'todas' ? undefined : filtros.status === 'concluidas' ? 'true' : 'false',
      prioridade: filtros.prioridade
    });
  } catch (e) {
    erroLista.value = e.message;
  } finally {
    carregando.value = false;
  }
}

async function carregarCategorias() {
  try {
    categorias.value = await categoriasService.listar();
  } catch (e) {
    notificar.erro(e.message);
  }
}

// Os filtros são combináveis e enviados à API (com pequena espera ao digitar)
let timer;
watch(filtros, () => {
  clearTimeout(timer);
  timer = setTimeout(carregar, 350);
});
onBeforeUnmount(() => clearTimeout(timer));

function limparFiltros() {
  filtros.titulo = '';
  filtros.categoriaId = null;
  filtros.status = 'todas';
  filtros.prioridade = null;
}

function abrirNova() {
  tarefaEditando.value = null;
  formAberto.value = true;
}

function abrirEdicao(tarefa) {
  tarefaEditando.value = tarefa;
  formAberto.value = true;
}

async function salvar(dados) {
  salvando.value = true;
  try {
    if (tarefaEditando.value) {
      await tarefasService.atualizar(tarefaEditando.value.id, dados);
      notificar.sucesso('Tarefa atualizada.');
    } else {
      await tarefasService.criar(dados);
      notificar.sucesso('Tarefa cadastrada.');
    }
    formAberto.value = false;
    await carregar();
  } catch (e) {
    notificar.erro(e.message);
  } finally {
    salvando.value = false;
  }
}

async function alternarConclusao(t) {
  try {
    await tarefasService.atualizar(t.id, {
      titulo: t.titulo,
      descricao: t.descricao,
      prazo: t.prazo,
      prioridade: t.prioridade,
      categoria_id: t.categoria_id,
      concluida: !t.concluida
    });
    notificar.sucesso(t.concluida ? 'Tarefa reaberta.' : 'Tarefa concluída.');
    await carregar();
  } catch (e) {
    notificar.erro(e.message);
  }
}

function pedirExclusao(tarefa) {
  tarefaExcluindo.value = tarefa;
  confirmarAberto.value = true;
}

async function excluir() {
  excluindo.value = true;
  try {
    await tarefasService.excluir(tarefaExcluindo.value.id);
    notificar.sucesso('Tarefa excluída.');
    confirmarAberto.value = false;
    await carregar();
  } catch (e) {
    notificar.erro(e.message);
  } finally {
    excluindo.value = false;
  }
}

onMounted(() => {
  carregarCategorias();
  carregar();
});
</script>

<template>
  <div class="d-flex align-center flex-wrap ga-3 mb-6">
    <div>
      <h1 class="text-h4 titulo-pagina">Tarefas</h1>
      <p class="text-medium-emphasis">Cadastre, filtre e acompanhe suas atividades.</p>
    </div>
    <v-spacer />
    <v-btn color="primary" variant="flat" prepend-icon="mdi-plus" size="large" @click="abrirNova">Nova tarefa</v-btn>
  </div>

  <v-card border flat class="pa-4 mb-4">
    <v-row dense>
      <v-col cols="12" md="4">
        <v-text-field
          v-model="filtros.titulo"
          label="Buscar pelo título"
          prepend-inner-icon="mdi-magnify"
          clearable
          hide-details
        />
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-select
          v-model="filtros.categoriaId"
          label="Categoria"
          :items="categorias"
          item-title="nome"
          item-value="id"
          clearable
          hide-details
        />
      </v-col>
      <v-col cols="6" md="2">
        <v-select v-model="filtros.status" label="Situação" :items="opcoesStatus" hide-details />
      </v-col>
      <v-col cols="6" md="2">
        <v-select
          v-model="filtros.prioridade"
          label="Prioridade"
          :items="PRIORIDADES"
          item-title="title"
          item-value="value"
          clearable
          hide-details
        />
      </v-col>
      <v-col cols="12" md="1" class="d-flex align-center">
        <v-btn variant="text" block @click="limparFiltros">Limpar</v-btn>
      </v-col>
    </v-row>
  </v-card>

  <v-alert v-if="erroLista" type="error" variant="tonal" class="mb-4">
    {{ erroLista }}
    <template #append>
      <v-btn size="small" variant="text" @click="carregar">Tentar de novo</v-btn>
    </template>
  </v-alert>

  <v-card border flat>
    <v-data-table
      :headers="cabecalhos"
      :items="tarefas"
      :loading="carregando"
      loading-text="Carregando tarefas..."
      no-data-text="Nenhuma tarefa encontrada. Ajuste os filtros ou cadastre uma nova."
      :items-per-page="10"
      item-value="id"
    >
      <template #item.titulo="{ item }">
        <div class="font-weight-medium" :class="{ 'text-decoration-line-through text-medium-emphasis': item.concluida }">
          {{ item.titulo }}
        </div>
        <div v-if="item.descricao" class="text-caption text-medium-emphasis text-truncate" style="max-width: 280px">
          {{ item.descricao }}
        </div>
      </template>

      <template #item.categoria_nome="{ item }">
        <v-chip size="small" variant="flat" :color="item.categoria_cor" class="text-white">
          {{ item.categoria_nome }}
        </v-chip>
      </template>

      <template #item.prioridade="{ item }">
        <v-chip size="small" variant="tonal" :color="prioridadeInfo(item.prioridade).color">
          {{ prioridadeInfo(item.prioridade).title }}
        </v-chip>
      </template>

      <template #item.prazo="{ item }">
        <span :class="estaAtrasada(item) ? 'text-error font-weight-bold' : ''">{{ formatarData(item.prazo) }}</span>
      </template>

      <template #item.concluida="{ item }">
        <v-chip size="small" variant="tonal" :color="item.concluida ? 'success' : 'warning'">
          {{ item.concluida ? 'Concluída' : estaAtrasada(item) ? 'Atrasada' : 'Pendente' }}
        </v-chip>
      </template>

      <template #item.acoes="{ item }">
        <v-btn
          icon
          variant="text"
          size="small"
          :aria-label="item.concluida ? 'Reabrir tarefa' : 'Concluir tarefa'"
          :title="item.concluida ? 'Reabrir' : 'Concluir'"
          @click="alternarConclusao(item)"
        >
          <v-icon :icon="item.concluida ? 'mdi-undo' : 'mdi-check-circle-outline'" />
        </v-btn>
        <v-btn icon variant="text" size="small" aria-label="Editar tarefa" title="Editar" @click="abrirEdicao(item)">
          <v-icon icon="mdi-pencil-outline" />
        </v-btn>
        <v-btn
          icon
          variant="text"
          size="small"
          color="error"
          aria-label="Excluir tarefa"
          title="Excluir"
          @click="pedirExclusao(item)"
        >
          <v-icon icon="mdi-trash-can-outline" />
        </v-btn>
      </template>
    </v-data-table>
  </v-card>

  <TarefaForm
    v-model="formAberto"
    :tarefa="tarefaEditando"
    :categorias="categorias"
    :salvando="salvando"
    @salvar="salvar"
  />

  <ConfirmDialog
    v-model="confirmarAberto"
    titulo="Excluir tarefa?"
    :mensagem="`A tarefa “${tarefaExcluindo?.titulo ?? ''}” será removida e não poderá ser recuperada.`"
    :carregando="excluindo"
    @confirmar="excluir"
  />
</template>
