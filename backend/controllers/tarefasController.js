const db = require('../db/mysql');

const DATA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const SELECT_BASE = `
  SELECT t.id, t.titulo, t.descricao, t.prazo, t.prioridade, t.concluida,
         t.categoria_id, c.nome AS categoria_nome, c.cor AS categoria_cor
    FROM tarefas t
    JOIN categorias c ON c.id = t.categoria_id`;

function idValido(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function dataValida(texto) {
  if (typeof texto !== 'string' || !DATA_REGEX.test(texto)) return false;
  const d = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texto;
}

function formatar(linha) {
  return { ...linha, concluida: Boolean(linha.concluida) };
}

function validar(body) {
  const { titulo, descricao, prazo, prioridade, concluida, categoria_id } = body || {};

  if (typeof titulo !== 'string' || titulo.trim().length < 3 || titulo.trim().length > 120) {
    return { erro: 'O título deve ter entre 3 e 120 caracteres.' };
  }
  if (descricao !== undefined && descricao !== null && typeof descricao !== 'string') {
    return { erro: 'A descrição deve ser um texto.' };
  }
  if (typeof descricao === 'string' && descricao.length > 1000) {
    return { erro: 'A descrição pode ter no máximo 1000 caracteres.' };
  }
  if (!dataValida(prazo)) {
    return { erro: 'Informe um prazo válido no formato AAAA-MM-DD.' };
  }
  const prio = Number(prioridade);
  if (!Number.isInteger(prio) || prio < 1 || prio > 3) {
    return { erro: 'A prioridade deve ser 1 (baixa), 2 (média) ou 3 (alta).' };
  }
  if (concluida !== undefined && typeof concluida !== 'boolean') {
    return { erro: 'O campo concluída deve ser verdadeiro ou falso.' };
  }
  const catId = idValido(categoria_id);
  if (!catId) {
    return { erro: 'Informe uma categoria válida.' };
  }

  return {
    dados: {
      titulo: titulo.trim(),
      descricao: descricao ? descricao.trim() : null,
      prazo,
      prioridade: prio,
      concluida: concluida === true,
      categoria_id: catId
    }
  };
}

// GET 
exports.listar = async (req, res) => {
  try {
    const { titulo, categoriaId, concluida, prioridade } = req.query;
    const condicoes = [];
    const params = [];

    if (typeof titulo === 'string' && titulo.trim()) {
      condicoes.push('t.titulo LIKE ?');
      params.push(`%${titulo.trim()}%`);
    }
    if (categoriaId !== undefined && categoriaId !== '') {
      const cat = idValido(categoriaId);
      if (!cat) return res.status(400).json({ erro: 'categoriaId inválido.' });
      condicoes.push('t.categoria_id = ?');
      params.push(cat);
    }
    if (concluida !== undefined && concluida !== '') {
      if (concluida !== 'true' && concluida !== 'false') {
        return res.status(400).json({ erro: 'concluida deve ser true ou false.' });
      }
      condicoes.push('t.concluida = ?');
      params.push(concluida === 'true' ? 1 : 0);
    }
    if (prioridade !== undefined && prioridade !== '') {
      const p = Number(prioridade);
      if (!Number.isInteger(p) || p < 1 || p > 3) {
        return res.status(400).json({ erro: 'prioridade deve ser 1, 2 ou 3.' });
      }
      condicoes.push('t.prioridade = ?');
      params.push(p);
    }

    const where = condicoes.length ? ` WHERE ${condicoes.join(' AND ')}` : '';
    const [linhas] = await db.query(`${SELECT_BASE}${where} ORDER BY t.concluida ASC, t.prazo ASC, t.id DESC`, params);

    return res.status(200).json(linhas.map(formatar));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao listar tarefas.' });
  }
};

// GET /tarefas/:id
exports.buscarPorId = async (req, res) => {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'Id inválido.' });

    const [linhas] = await db.query(`${SELECT_BASE} WHERE t.id = ?`, [id]);
    if (linhas.length === 0) return res.status(404).json({ erro: 'Tarefa não encontrada.' });

    return res.status(200).json(formatar(linhas[0]));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao buscar tarefa.' });
  }
};

// POST /tarefas
exports.criar = async (req, res) => {
  try {
    const { erro, dados } = validar(req.body);
    if (erro) return res.status(400).json({ erro });

    const [resultado] = await db.query(
      `INSERT INTO tarefas (titulo, descricao, prazo, prioridade, concluida, categoria_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [dados.titulo, dados.descricao, dados.prazo, dados.prioridade, dados.concluida, dados.categoria_id]
    );

    const [linhas] = await db.query(`${SELECT_BASE} WHERE t.id = ?`, [resultado.insertId]);
    return res.status(201).json(formatar(linhas[0]));
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'A categoria informada não existe.' });
    }
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar tarefa.' });
  }
};

// PUT /tarefas/:id
exports.atualizar = async (req, res) => {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'Id inválido.' });

    const { erro, dados } = validar(req.body);
    if (erro) return res.status(400).json({ erro });

    const [existe] = await db.query('SELECT id FROM tarefas WHERE id = ?', [id]);
    if (existe.length === 0) return res.status(404).json({ erro: 'Tarefa não encontrada.' });

    await db.query(
      `UPDATE tarefas
          SET titulo = ?, descricao = ?, prazo = ?, prioridade = ?, concluida = ?, categoria_id = ?
        WHERE id = ?`,
      [dados.titulo, dados.descricao, dados.prazo, dados.prioridade, dados.concluida, dados.categoria_id, id]
    );

    const [linhas] = await db.query(`${SELECT_BASE} WHERE t.id = ?`, [id]);
    return res.status(200).json(formatar(linhas[0]));
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'A categoria informada não existe.' });
    }
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao atualizar tarefa.' });
  }
};

// DELETE /tarefas/:id
exports.excluir = async (req, res) => {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'Id inválido.' });

    const [existe] = await db.query('SELECT id FROM tarefas WHERE id = ?', [id]);
    if (existe.length === 0) return res.status(404).json({ erro: 'Tarefa não encontrada.' });

    await db.query('DELETE FROM tarefas WHERE id = ?', [id]);
    return res.status(200).json({ mensagem: 'Tarefa excluída com sucesso.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao excluir tarefa.' });
  }
};
