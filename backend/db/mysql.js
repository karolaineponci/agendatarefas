const mysql = require('mysql2/promise');

// Pool de conexões configurado por variáveis de ambiente (.env)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '29062003',
  database: process.env.DB_NAME || 'agendatarefas',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true // DATE volta como 'AAAA-MM-DD' (sem problema de fuso)
});

module.exports = pool;
