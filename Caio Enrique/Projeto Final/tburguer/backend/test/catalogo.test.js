const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const { iniciarApi, lerSemente } = require("./helpers");

let api;
const semente = lerSemente();

before(async () => {
  api = await iniciarApi();
});
after(() => api.encerrar());

test("GET /health", async () => {
  const r = await api.req("GET", "/health");
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { status: "ok" });
});

test("banco é criado a partir da semente na primeira requisição", async () => {
  await api.req("GET", "/menu");
  assert.ok(fs.existsSync(api.arquivo));
  assert.deepEqual(JSON.parse(fs.readFileSync(api.arquivo, "utf8")), semente);
});

test("GET /menu devolve o objeto {limitado, pizzas}", async () => {
  const r = await api.req("GET", "/menu");
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, semente.menu);
  assert.ok(Array.isArray(r.body.limitado) && Array.isArray(r.body.pizzas));
});

test("GET /opcionais devolve o objeto {adicionais, bebidas}", async () => {
  const r = await api.req("GET", "/opcionais");
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, semente.opcionais);
});

for (const recurso of ["tamanhos", "bordas", "status_pedido"]) {
  test(`GET /${recurso} devolve array`, async () => {
    const r = await api.req("GET", `/${recurso}`);
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, semente[recurso]);
  });

  test(`GET /${recurso}/:id devolve item ou 404`, async () => {
    const ok = await api.req("GET", `/${recurso}/1`);
    assert.equal(ok.status, 200);
    assert.deepEqual(ok.body, semente[recurso][0]);
    const nao = await api.req("GET", `/${recurso}/999`);
    assert.equal(nao.status, 404);
    assert.ok(nao.body.erro);
  });
}

test("rota inexistente devolve 404 JSON", async () => {
  const r = await api.req("GET", "/nao-existe");
  assert.equal(r.status, 404);
  assert.match(r.body.erro, /não encontrada/);
});

test("CORS liberado, inclusive preflight de PATCH/DELETE", async () => {
  const simples = await api.req("GET", "/menu", undefined, { Origin: "http://localhost:8080" });
  assert.equal(simples.headers.get("access-control-allow-origin"), "*");

  const preflight = await api.req("OPTIONS", "/pedidos/1", undefined, {
    Origin: "http://localhost:8080",
    "Access-Control-Request-Method": "PATCH",
  });
  assert.equal(preflight.status, 204);
  const metodos = preflight.headers.get("access-control-allow-methods");
  for (const m of ["GET", "POST", "PATCH", "PUT", "DELETE"]) assert.ok(metodos.includes(m), m);
});
