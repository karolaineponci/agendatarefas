const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/mysql');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

// POST /auth/register  (pública)
exports.register = async (req, res) => {
  try {
    const { nome, email, senha } = req.body || {};

    if (typeof nome !== 'string' || nome.trim().length < 2) {
      return res.status(400).json({ erro: 'Informe um nome com pelo menos 2 caracteres.' });
    }
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ erro: 'Informe um e-mail válido.' });
    }
    if (typeof senha !== 'string' || senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
    }

    const emailLimpo = email.trim().toLowerCase();
    const [existe] = await db.query('SELECT id FROM usuarios WHERE email = ?', [emailLimpo]);
    if (existe.length > 0) {
      return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const [resultado] = await db.query(
      'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome.trim(), emailLimpo, senhaHash]
    );

    const usuario = { id: resultado.insertId, nome: nome.trim(), email: emailLimpo };
    return res.status(201).json({ token: gerarToken(usuario), usuario });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar usuário.' });
  }
};

// POST /auth/login  (pública)
exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body || {};

    if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const [linhas] = await db.query(
      'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?',
      [email.trim().toLowerCase()]
    );

    const registro = linhas[0];
    const senhaCorreta = registro ? await bcrypt.compare(senha, registro.senha_hash) : false;

    if (!registro || !senhaCorreta) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }

    const usuario = { id: registro.id, nome: registro.nome, email: registro.email };
    return res.status(200).json({ token: gerarToken(usuario), usuario });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro interno ao fazer login.' });
  }
};

// GET /auth/me  (protegida) - devolve o usuário do token
exports.me = (req, res) => {
  return res.status(200).json({ usuario: req.usuario });
};
