const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { criarStore } = require("../src/store");
const { SEMENTE } = require("./helpers");

test("fallback para o diretório temporário quando DATA_FILE não pode ser gravado", { skip: process.getuid && process.getuid() === 0 ? "root ignora permissões de arquivo" : false }, async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "tpizza-ro-"));
  const arquivo = path.join(pasta, `db-ro-${process.pid}.json`);
  fs.copyFileSync(SEMENTE, arquivo);
  fs.chmodSync(arquivo, 0o444);
  fs.chmodSync(pasta, 0o555);
  try {
    const store = criarStore({ arquivo, sementes: [] });
    await store.transacao((db) => {
      db.pedidos = [];
    });
    assert.notEqual(store.caminho, arquivo);
    assert.equal(path.dirname(store.caminho), os.tmpdir());
    assert.deepEqual((await store.ler()).pedidos, []);
    fs.rmSync(store.caminho, { force: true });
  } finally {
    fs.chmodSync(pasta, 0o755);
    fs.rmSync(pasta, { recursive: true, force: true });
  }
});

test("fallback para o diretório temporário em sistema de arquivos somente leitura (EROFS simulado)", async (t) => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "tpizza-erofs-"));
  const arquivo = path.join(pasta, `db-erofs-${process.pid}.json`);
  fs.copyFileSync(SEMENTE, arquivo);

  // Simula a Vercel: qualquer checagem de escrita na pasta do deploy falha com EROFS.
  const fsp = require("fs/promises");
  const accessOriginal = fsp.access;
  t.mock.method(fsp, "access", async (alvo, modo) => {
    if (String(alvo).startsWith(pasta) && modo === fs.constants.W_OK) {
      const erro = new Error("read-only file system");
      erro.code = "EROFS";
      throw erro;
    }
    return accessOriginal(alvo, modo);
  });

  try {
    const store = criarStore({ arquivo, sementes: [] });
    const original = JSON.parse(fs.readFileSync(arquivo, "utf8"));
    assert.deepEqual(await store.ler(), original); // copiou o db.json do deploy
    assert.equal(path.dirname(store.caminho), os.tmpdir());
    await store.transacao((db) => {
      db.pedidos.push({ id: 99 });
    });
    assert.equal(JSON.parse(fs.readFileSync(arquivo, "utf8")).pedidos.length, original.pedidos.length);
    fs.rmSync(store.caminho, { force: true });
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true });
  }
});

test("erro dentro da transação não grava nada e não trava a fila", async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "tpizza-tx-"));
  const arquivo = path.join(pasta, "db.json");
  const store = criarStore({ arquivo, sementes: [SEMENTE] });
  try {
    await assert.rejects(
      store.transacao((db) => {
        db.pedidos = [];
        throw new Error("falhou");
      })
    );
    assert.ok((await store.ler()).pedidos.length > 0);
    const n = await store.transacao((db) => db.pedidos.length);
    assert.ok(n > 0);
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true });
  }
});
