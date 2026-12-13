// Ponto de entrada local: sobe a API em PORT (padrão 3001).

const app = require("./app");

const PORTA = Number(process.env.PORT) || 3001;

app.locals.store
  .pronto()
  .then(() => {
    app.listen(PORTA, () => {
      console.log(`API da T-Pizza rodando em http://localhost:${PORTA}`);
      console.log(`Banco de dados: ${app.locals.store.caminho}`);
    });
  })
  .catch((erro) => {
    console.error("Não foi possível preparar o banco de dados:", erro.message);
    process.exit(1);
  });
