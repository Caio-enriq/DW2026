// Sobe uma instância isolada da API numa porta efêmera, com banco temporário.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { criarApp } = require("../src/app");

const SEMENTE = path.join(__dirname, "..", "..", "banco_mock", "db.json");

async function iniciarApi() {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "tpizza-teste-"));
  const arquivo = path.join(pasta, "db.json"); // ainda não existe: testa a semente
  const app = criarApp({ arquivo, sementes: [SEMENTE] });
  const servidor = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const base = `http://127.0.0.1:${servidor.address().port}`;

  async function req(metodo, rota, corpo, cabecalhos = {}) {
    const opcoes = { method: metodo, headers: { ...cabecalhos } };
    if (corpo !== undefined) {
      opcoes.headers["Content-Type"] = "application/json";
      opcoes.body = typeof corpo === "string" ? corpo : JSON.stringify(corpo);
    }
    const resposta = await fetch(base + rota, opcoes);
    const texto = await resposta.text();
    return { status: resposta.status, headers: resposta.headers, body: texto ? JSON.parse(texto) : null };
  }

  async function encerrar() {
    await new Promise((resolve) => servidor.close(resolve));
    fs.rmSync(pasta, { recursive: true, force: true });
  }

  return { req, encerrar, arquivo, app };
}

function lerSemente() {
  return JSON.parse(fs.readFileSync(SEMENTE, "utf8"));
}

module.exports = { iniciarApi, lerSemente, SEMENTE };
