const app = require('./index');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API do AgendaTarefas rodando em http://localhost:${PORT}`);
});
