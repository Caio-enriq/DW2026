const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const { iniciarApi, lerSemente } = require("./helpers");

const semente = lerSemente();
let api;

// Cada teste usa um banco novo, para não depender da ordem de execução.
beforeEach(async () => {
  api = await iniciarApi();
});
afterEach(() => api.encerrar());

// Pedido válido com objetos "como o frontend envia".
function pedidoValido(extra = {}) {
  return {
    nome: "Maria",
    pizza: semente.menu.pizzas[0], // Margherita 49
    tamanho: semente.tamanhos[2], // Grande +12
    borda: semente.bordas[1], // Catupiry 9
    adicionais: [semente.opcionais.adicionais[0]], // Bacon 6
    bebidas: [semente.opcionais.bebidas[0]], // Coca 2 L 14
    observacao: "Sem cebola",
    ...extra,
  };
}
const TOTAL_ESPERADO = 49 + 12 + 9 + 6 + 14;

test("GET /pedidos devolve array e GET /pedidos/:id o pedido", async () => {
  const lista = await api.req("GET", "/pedidos");
  assert.equal(lista.status, 200);
  assert.deepEqual(lista.body, semente.pedidos);

  const um = await api.req("GET", "/pedidos/2");
  assert.equal(um.status, 200);
  assert.deepEqual(um.body, semente.pedidos[1]);
});

test("GET /pedidos/:id inexistente devolve 404", async () => {
  const r = await api.req("GET", "/pedidos/999");
  assert.equal(r.status, 404);
  assert.match(r.body.erro, /999/);
});

test("POST /pedidos cria com id incremental, criadoEm e statusId padrão", async () => {
  const antes = Date.now();
  const r = await api.req("POST", "/pedidos", pedidoValido());
  assert.equal(r.status, 201);
  assert.equal(r.body.id, 3);
  assert.equal(r.headers.get("location"), "/pedidos/3");
  assert.equal(r.body.statusId, 1);
  assert.equal(r.body.nome, "Maria");
  assert.equal(r.body.valorTotal, TOTAL_ESPERADO);
  assert.ok(Date.parse(r.body.criadoEm) >= antes - 1000);

  const salvo = await api.req("GET", "/pedidos/3");
  assert.deepEqual(salvo.body, r.body);

  const segundo = await api.req("POST", "/pedidos", pedidoValido());
  assert.equal(segundo.body.id, 4);
});

test("POST /pedidos mantém criadoEm válido enviado e ignora id do cliente", async () => {
  const r = await api.req(
    "POST",
    "/pedidos",
    pedidoValido({ id: 1, criadoEm: "2026-01-01T10:00:00.000Z", statusId: 2 })
  );
  assert.equal(r.status, 201);
  assert.equal(r.body.id, 3);
  assert.equal(r.body.criadoEm, "2026-01-01T10:00:00.000Z");
  assert.equal(r.body.statusId, 2);
});

test("POST /pedidos recalcula o preço e usa as versões do catálogo", async () => {
  const fraude = pedidoValido({
    pizza: { ...semente.menu.limitado[1], valor: 1, nome: "Pizza grátis" }, // Burrata 78
    tamanho: { id: 1, acrescimo: -1000 }, // Broto -10
    borda: { id: 4, valor: 0 }, // Chocolate 11
    adicionais: [{ id: 3, valor: 0 }, { id: 5, valor: 0 }], // 6 + 3
    bebidas: [{ id: 6, valor: 0 }], // 5
    valorTotal: 0.01,
    campoInventado: "x",
  });
  const r = await api.req("POST", "/pedidos", fraude);
  assert.equal(r.status, 201);
  assert.equal(r.body.valorTotal, 78 - 10 + 11 + 6 + 3 + 5);
  assert.deepEqual(r.body.pizza, semente.menu.limitado[1]);
  assert.deepEqual(r.body.tamanho, semente.tamanhos[0]);
  assert.deepEqual(r.body.adicionais, [semente.opcionais.adicionais[2], semente.opcionais.adicionais[4]]);
  assert.equal(r.body.campoInventado, undefined);
});

test("POST /pedidos aceita apenas ids e listas opcionais ausentes", async () => {
  const r = await api.req("POST", "/pedidos", { nome: "  João  ", pizza: 2, tamanho: "2", borda: { id: 1 } });
  assert.equal(r.status, 201);
  assert.equal(r.body.nome, "João");
  assert.deepEqual(r.body.adicionais, []);
  assert.deepEqual(r.body.bebidas, []);
  assert.equal(r.body.valorTotal, 46);
});

test("POST /pedidos sem campos obrigatórios devolve 400 listando os campos", async () => {
  const r = await api.req("POST", "/pedidos", {});
  assert.equal(r.status, 400);
  assert.ok(r.body.erro);
  assert.deepEqual(r.body.campos.sort(), ["borda", "nome", "pizza", "tamanho"]);
  assert.ok(Array.isArray(r.body.detalhes));
});

test("POST /pedidos com valores inválidos devolve 400", async () => {
  const casos = [
    [{ nome: "" }, "nome"],
    [{ nome: "   " }, "nome"],
    [{ nome: 123 }, "nome"],
    [{ nome: "x".repeat(81) }, "nome"],
    [{ pizza: { id: 999 } }, "pizza"],
    [{ tamanho: { id: 99 } }, "tamanho"],
    [{ borda: { id: 99 } }, "borda"],
    [{ adicionais: [{ id: 999 }] }, "adicionais"],
    [{ adicionais: "bacon" }, "adicionais"],
    [{ bebidas: [{ id: 1 }, { id: 42 }] }, "bebidas"],
    [{ statusId: 99 }, "statusId"],
    [{ criadoEm: "ontem" }, "criadoEm"],
    [{ observacao: 5 }, "observacao"],
  ];
  for (const [alteracao, campo] of casos) {
    const r = await api.req("POST", "/pedidos", pedidoValido(alteracao));
    assert.equal(r.status, 400, JSON.stringify(alteracao));
    assert.deepEqual(r.body.campos, [campo], JSON.stringify(alteracao));
  }
  // Nome com exatamente 80 caracteres é aceito.
  const limite = await api.req("POST", "/pedidos", pedidoValido({ nome: "x".repeat(80) }));
  assert.equal(limite.status, 201);
  // Nada inválido foi gravado.
  const lista = await api.req("GET", "/pedidos");
  assert.equal(lista.body.length, semente.pedidos.length + 1);
});

test("POST /pedidos com JSON malformado ou corpo não-objeto devolve 400", async () => {
  const malformado = await api.req("POST", "/pedidos", "{nome:");
  assert.equal(malformado.status, 400);
  assert.deepEqual(malformado.body.campos, ["corpo"]);

  const lista = await api.req("POST", "/pedidos", [1, 2]);
  assert.equal(lista.status, 400);
});

test("PATCH /pedidos/:id altera status e devolve o pedido atualizado", async () => {
  const r = await api.req("PATCH", "/pedidos/1", { statusId: 4 });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { ...semente.pedidos[0], statusId: 4 });

  const salvo = await api.req("GET", "/pedidos/1");
  assert.equal(salvo.body.statusId, 4);
});

test("PATCH /pedidos/:id valida statusId e bloqueia troca de id", async () => {
  const status = await api.req("PATCH", "/pedidos/1", { statusId: 77 });
  assert.equal(status.status, 400);
  assert.deepEqual(status.body.campos, ["statusId"]);

  const id = await api.req("PATCH", "/pedidos/1", { id: 50 });
  assert.equal(id.status, 400);
  assert.deepEqual(id.body.campos, ["id"]);

  const mesmoId = await api.req("PATCH", "/pedidos/1", { id: 1, nome: "Fê" });
  assert.equal(mesmoId.status, 200);
  assert.equal(mesmoId.body.id, 1);

  const salvo = await api.req("GET", "/pedidos/1");
  assert.equal(salvo.body.statusId, semente.pedidos[0].statusId);
});

test("PATCH /pedidos/:id recalcula o total ao trocar itens e ignora valorTotal", async () => {
  const r = await api.req("PATCH", "/pedidos/2", { tamanho: { id: 4 }, valorTotal: 1 });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.tamanho, semente.tamanhos[3]);
  assert.equal(r.body.valorTotal, 72 + 24 + 0 + 4);

  const soValor = await api.req("PATCH", "/pedidos/2", { valorTotal: 1 });
  assert.equal(soValor.body.valorTotal, 100);

  const ruim = await api.req("PATCH", "/pedidos/2", { pizza: { id: 999 } });
  assert.equal(ruim.status, 400);
  assert.deepEqual(ruim.body.campos, ["pizza"]);
});

test("PATCH/PUT/DELETE em id inexistente devolvem 404", async () => {
  assert.equal((await api.req("PATCH", "/pedidos/999", { statusId: 2 })).status, 404);
  assert.equal((await api.req("PUT", "/pedidos/999", pedidoValido())).status, 404);
  assert.equal((await api.req("DELETE", "/pedidos/999")).status, 404);
});

test("PUT /pedidos/:id substitui o pedido, valida e recalcula", async () => {
  const r = await api.req("PUT", "/pedidos/1", pedidoValido({ nome: "Carlos", valorTotal: 3 }));
  assert.equal(r.status, 200);
  assert.equal(r.body.id, 1);
  assert.equal(r.body.nome, "Carlos");
  assert.equal(r.body.valorTotal, TOTAL_ESPERADO);
  assert.equal(r.body.statusId, 1);
  assert.equal(r.body.criadoEm, semente.pedidos[0].criadoEm); // preservado

  const invalido = await api.req("PUT", "/pedidos/1", { nome: "Só nome" });
  assert.equal(invalido.status, 400);
  assert.deepEqual(invalido.body.campos.sort(), ["borda", "pizza", "tamanho"]);

  const trocaId = await api.req("PUT", "/pedidos/1", pedidoValido({ id: 2 }));
  assert.equal(trocaId.status, 400);
  assert.deepEqual(trocaId.body.campos, ["id"]);
});

test("DELETE /pedidos/:id devolve {} e remove o pedido", async () => {
  const r = await api.req("DELETE", "/pedidos/1");
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, {});
  assert.equal((await api.req("GET", "/pedidos/1")).status, 404);
  assert.equal((await api.req("GET", "/pedidos")).body.length, semente.pedidos.length - 1);
});

test("requisições simultâneas não corrompem o arquivo nem repetem ids", async () => {
  const total = 40;
  const respostas = await Promise.all(
    Array.from({ length: total }, (_, i) => api.req("POST", "/pedidos", pedidoValido({ nome: `Cliente ${i}` })))
  );
  assert.ok(respostas.every((r) => r.status === 201));
  const ids = respostas.map((r) => r.body.id);
  assert.equal(new Set(ids).size, total);

  const noDisco = JSON.parse(fs.readFileSync(api.arquivo, "utf8"));
  assert.equal(noDisco.pedidos.length, semente.pedidos.length + total);
  // Nenhum arquivo temporário sobrou.
  const sobras = fs.readdirSync(require("path").dirname(api.arquivo)).filter((f) => f.endsWith(".tmp"));
  assert.deepEqual(sobras, []);
});

test("alterações manuais no arquivo são vistas sem reiniciar (como o json-server)", async () => {
  await api.req("GET", "/health");
  await api.req("GET", "/pedidos"); // garante que o banco foi criado
  const db = JSON.parse(fs.readFileSync(api.arquivo, "utf8"));
  db.pedidos = [];
  fs.writeFileSync(api.arquivo, JSON.stringify(db));
  assert.deepEqual((await api.req("GET", "/pedidos")).body, []);
  const novo = await api.req("POST", "/pedidos", pedidoValido());
  assert.equal(novo.body.id, 1);
});
