
// Uso: npm run seed   
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../db/mysql');

async function main() {
  const email = 'teste@agendatarefas.com';
  const senha = '123456';

  const [existe] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
  if (existe.length === 0) {
    const hash = await bcrypt.hash(senha, 10);
    await db.query('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)', ['Usuário de Teste', email, hash]);
    console.log(`Usuário criado: ${email} / ${senha}`);
  } else {
    console.log('Usuário de teste já existe.');
  }

  const categorias = [
    ['Faculdade', '#1565C0'],
    ['Casa', '#00897B'],
    ['Trabalho', '#F57C00']
  ];
  for (const [nome, cor] of categorias) {
    await db.query('INSERT IGNORE INTO categorias (nome, cor) VALUES (?, ?)', [nome, cor]);
  }
  console.log('Categorias de exemplo garantidas.');
  await db.end();
}

main().catch((err) => {
  console.error('Falha no seed:', err.message);
  process.exit(1);
});
