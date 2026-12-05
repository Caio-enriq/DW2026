const path = require("path");
const jsonServer = require("json-server");

const app = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, "db.json"));

app.use(jsonServer.defaults());
app.use(jsonServer.bodyParser);

// Releia o arquivo para aceitar também alterações manuais no banco mock.
app.use((req, res, next) => {
  router.db.read();
  next();
});

// O caminho do arquivo faz o JSON Server gravar antes de responder à requisição.
app.use(router);

app.listen(3000, () => {
  console.log("API do T-Burguer rodando em http://localhost:3000");
});
