const fs = require("fs");
const os = require("os");
const path = require("path");
const express = require("express");
const jsonServer = require("json-server");

// Em ambientes serverless (Vercel) o disco do projeto é somente leitura:
// copiamos o db.json para /tmp, que aceita escrita (mas é temporário).
function caminhoDoBanco() {
  const original = path.join(__dirname, "db.json");
  if (!process.env.VERCEL) return original;

  const temporario = path.join(os.tmpdir(), "tpizza-db.json");
  if (!fs.existsSync(temporario)) fs.copyFileSync(original, temporario);
  return temporario;
}

// jsonServer.create() devolve um app Express; criamos com express() direto
// para o preset Express da Vercel reconhecer este arquivo como entrada.
const app = express();
const router = jsonServer.router(caminhoDoBanco());

app.use(jsonServer.defaults({ noCors: false }));
app.use(jsonServer.bodyParser);

// Relê o arquivo para aceitar também alterações manuais no banco mock.
app.use((req, res, next) => {
  router.db.read();
  next();
});

app.use(router);

module.exports = app;
