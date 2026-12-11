const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header) {
      return res.status(401).json({ erro: 'Token não informado.' });
    }

    const partes = header.split(' ');
    if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
      return res.status(401).json({ erro: 'Cabeçalho Authorization mal formado. Use: Bearer <token>.' });
    }

    const payload = jwt.verify(partes[1], process.env.JWT_SECRET);
    req.usuario = { id: payload.id, nome: payload.nome, email: payload.email };
    next();
  } catch (err) {
    const expirado = err && err.name === 'TokenExpiredError';
    return res.status(401).json({
      erro: expirado ? 'Token expirado. Faça login novamente.' : 'Token inválido.'
    });
  }
}

module.exports = verifyToken;
