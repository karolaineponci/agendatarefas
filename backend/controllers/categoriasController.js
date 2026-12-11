const db = require('../db/mysql');

const COR_REGEX = /^#[0-9a-fA-F]{6}$/;

function validar(body) {
  const { nome, cor } = body || {};
  if (typeof nome !== 'string' || nome.trim().length < 2 || nome.trim().length > 60) {
    return 'O nome deve ter entre 2 e 60 caracteres.';
  }
  if (typeof cor !== 'string' || !COR_REGEX.test(cor)) {
    return 'A cor deve estar no formato #RRGGBB.';
  }
  return null;
}

function idValido(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// GET /categorias
exports.listar = async (req, res) => {
  try {
    const [linhas] = await db.query('SELECT id, nome, cor FROM categorias ORDER BY nome');
    return res.status(200).json(linhas);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao listar categorias.' });
  }
};

// GET /categorias/:id
exports.buscarPorId = async (req, res) => {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'Id inválido.' });

    const [linhas] = await db.query('SELECT id, nome, cor FROM categorias WHERE id = ?', [id]);
    if (linhas.length === 0) return res.status(404).json({ erro: 'Categoria não encontrada.' });

    return res.status(200).json(linhas[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao buscar categoria.' });
  }
};

// POST /categorias
exports.criar = async (req, res) => {
  try {
    const erro = validar(req.body);
    if (erro) return res.status(400).json({ erro });

    const nome = req.body.nome.trim();
    const cor = req.body.cor;

    const [resultado] = await db.query('INSERT INTO categorias (nome, cor) VALUES (?, ?)', [nome, cor]);
    return res.status(201).json({ id: resultado.insertId, nome, cor });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe uma categoria com esse nome.' });
    }
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar categoria.' });
  }
};

// PUT /categorias/:id
exports.atualizar = async (req, res) => {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'Id inválido.' });

    const erro = validar(req.body);
    if (erro) return res.status(400).json({ erro });

    const [existe] = await db.query('SELECT id FROM categorias WHERE id = ?', [id]);
    if (existe.length === 0) return res.status(404).json({ erro: 'Categoria não encontrada.' });

    const nome = req.body.nome.trim();
    const cor = req.body.cor;
    await db.query('UPDATE categorias SET nome = ?, cor = ? WHERE id = ?', [nome, cor, id]);

    return res.status(200).json({ id, nome, cor });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe uma categoria com esse nome.' });
    }
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao atualizar categoria.' });
  }
};

// DELETE /categorias/:id
exports.excluir = async (req, res) => {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'Id inválido.' });

    const [existe] = await db.query('SELECT id FROM categorias WHERE id = ?', [id]);
    if (existe.length === 0) return res.status(404).json({ erro: 'Categoria não encontrada.' });

    await db.query('DELETE FROM categorias WHERE id = ?', [id]);
    return res.status(200).json({ mensagem: 'Categoria excluída com sucesso.' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ erro: 'Não é possível excluir: existem tarefas nesta categoria.' });
    }
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao excluir categoria.' });
  }
};
