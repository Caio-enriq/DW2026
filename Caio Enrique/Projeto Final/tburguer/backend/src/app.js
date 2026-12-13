// Aplicação Express da T-Pizza. Este módulo NÃO chama listen(): quem sobe o
// servidor é src/server.js (local) ou api/index.js (Vercel/serverless).

const path = require("path");
const express = require("express");
const cors = require("cors");
const { criarStore } = require("./store");
const rotasCatalogo = require("./routes/catalogo");
const rotasPedidos = require("./routes/pedidos");
const { naoEncontrado } = require("./http");

const ARQUIVO_PADRAO = path.join(__dirname, "..", "data", "db.json");
const SEMENTE_PADRAO = path.join(__dirname, "..", "..", "banco_mock", "db.json");

/**
 * Cria uma instância da API. Usado pelos testes para apontar para um
 * arquivo temporário; em produção as opções vêm das variáveis de ambiente.
 */
function criarApp({
  arquivo = process.env.DATA_FILE || ARQUIVO_PADRAO,
  sementes = [process.env.SEED_FILE, SEMENTE_PADRAO].filter(Boolean),
} = {}) {
  const store = criarStore({ arquivo, sementes });
  const app = express();

  app.disable("x-powered-by");
  app.set("json spaces", 2);
  app.use(
    cors({
      origin: "*",
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
    })
  );
  app.use(express.json({ limit: "100kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.use(rotasCatalogo(store));
  app.use("/pedidos", rotasPedidos(store));

  app.use((req, res) => naoEncontrado(res, `Rota ${req.method} ${req.path} não encontrada.`));

  // Tratador de erros central: validação (400), não encontrado (404),
  // JSON malformado (400) e erros inesperados (500, sem vazar detalhes).
  // eslint-disable-next-line no-unused-vars
  app.use((erro, req, res, next) => {
    if (erro.type === "entity.parse.failed") {
      return res.status(400).json({ erro: "JSON inválido no corpo da requisição.", campos: ["corpo"] });
    }
    if (erro.type === "entity.too.large") {
      return res.status(413).json({ erro: "Corpo da requisição muito grande." });
    }
    if (erro.status === 400 && erro.detalhes) {
      return res.status(400).json({
        erro: erro.message,
        campos: [...new Set(erro.detalhes.map((d) => d.campo))],
        detalhes: erro.detalhes,
      });
    }
    if (erro.status === 404) return naoEncontrado(res, erro.message);

    console.error("[api] erro inesperado:", erro);
    return res.status(500).json({ erro: "Erro interno do servidor." });
  });

  app.locals.store = store;
  return app;
}

// Instância padrão (configurada por variáveis de ambiente). O store só é
// inicializado na primeira requisição, então importar este módulo é barato.
const app = criarApp();

module.exports = app;
module.exports.criarApp = criarApp;
