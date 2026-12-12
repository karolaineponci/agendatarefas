<script setup>
import { ref, onMounted } from 'vue';
import { categoriasService } from '@/services/categoriasService';
import { useNotify } from '@/composables/useNotify';
import CategoriaForm from '@/components/CategoriaForm.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const notificar = useNotify();

const categorias = ref([]);
const carregando = ref(false);
const erroLista = ref('');

const cabecalhos = [
  { title: 'Cor', key: 'cor', sortable: false, width: 90 },
  { title: 'Nome', key: 'nome' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' }
];

const formAberto = ref(false);
const categoriaEditando = ref(null);
const salvando = ref(false);

const confirmarAberto = ref(false);
const categoriaExcluindo = ref(null);
const excluindo = ref(false);

async function carregar() {
  carregando.value = true;
  erroLista.value = '';
  try {
    categorias.value = await categoriasService.listar();
  } catch (e) {
    erroLista.value = e.message;
  } finally {
    carregando.value = false;
  }
}

function abrirNova() {
  categoriaEditando.value = null;
  formAberto.value = true;
}

function abrirEdicao(categoria) {
  categoriaEditando.value = categoria;
  formAberto.value = true;
}

async function salvar(dados) {
  salvando.value = true;
  try {
    if (categoriaEditando.value) {
      await categoriasService.atualizar(categoriaEditando.value.id, dados);
      notificar.sucesso('Categoria atualizada.');
    } else {
      await categoriasService.criar(dados);
      notificar.sucesso('Categoria cadastrada.');
    }
    formAberto.value = false;
    await carregar();
  } catch (e) {
    notificar.erro(e.message);
  } finally {
    salvando.value = false;
  }
}

function pedirExclusao(categoria) {
  categoriaExcluindo.value = categoria;
  confirmarAberto.value = true;
}

async function excluir() {
  excluindo.value = true;
  try {
    await categoriasService.excluir(categoriaExcluindo.value.id);
    notificar.sucesso('Categoria excluída.');
    confirmarAberto.value = false;
    await carregar();
  } catch (e) {
    confirmarAberto.value = false;
    notificar.erro(e.message);
  } finally {
    excluindo.value = false;
  }
}

onMounted(carregar);
</script>

<template>
  <div class="d-flex align-center flex-wrap ga-3 mb-6">
    <div>
      <h1 class="text-h4 titulo-pagina">Categorias</h1>
      <p class="text-medium-emphasis">Agrupe suas tarefas por assunto.</p>
    </div>
    <v-spacer />
    <v-btn color="primary" variant="flat" prepend-icon="mdi-plus" size="large" @click="abrirNova">Nova categoria</v-btn>
  </div>

  <v-alert v-if="erroLista" type="error" variant="tonal" class="mb-4">
    {{ erroLista }}
    <template #append>
      <v-btn size="small" variant="text" @click="carregar">Tentar de novo</v-btn>
    </template>
  </v-alert>

  <v-card border flat>
    <v-data-table
      :headers="cabecalhos"
      :items="categorias"
      :loading="carregando"
      loading-text="Carregando categorias..."
      no-data-text="Nenhuma categoria cadastrada ainda."
      :items-per-page="10"
      item-value="id"
    >
      <template #item.cor="{ item }">
        <v-avatar :color="item.cor" size="26" />
      </template>

      <template #item.acoes="{ item }">
        <v-btn icon variant="text" size="small" aria-label="Editar categoria" title="Editar" @click="abrirEdicao(item)">
          <v-icon icon="mdi-pencil-outline" />
        </v-btn>
        <v-btn
          icon
          variant="text"
          size="small"
          color="error"
          aria-label="Excluir categoria"
          title="Excluir"
          @click="pedirExclusao(item)"
        >
          <v-icon icon="mdi-trash-can-outline" />
        </v-btn>
      </template>
    </v-data-table>
  </v-card>

  <CategoriaForm v-model="formAberto" :categoria="categoriaEditando" :salvando="salvando" @salvar="salvar" />

  <ConfirmDialog
    v-model="confirmarAberto"
    titulo="Excluir categoria?"
    :mensagem="`A categoria “${categoriaExcluindo?.nome ?? ''}” será removida. Categorias com tarefas não podem ser excluídas.`"
    :carregando="excluindo"
    @confirmar="excluir"
  />
</template>
