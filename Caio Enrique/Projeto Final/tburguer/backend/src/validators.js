// Regras de negócio do pedido.
//
// O cliente envia objetos completos (pizza, tamanho...), mas só o `id` deles
// é aproveitado: o servidor busca a versão do catálogo e recalcula o
// `valorTotal`. Assim, preço alterado no navegador nunca chega ao banco.

const TAMANHO_MAX_NOME = 80;
const TAMANHO_MAX_OBSERVACAO = 500;

/** Campos que influenciam o preço / vêm do catálogo. */
const CAMPOS_CATALOGO = ["pizza", "tamanho", "borda", "adicionais", "bebidas"];

class ErroValidacao extends Error {
  constructor(detalhes, mensagem = "Pedido inválido.") {
    super(mensagem);
    this.status = 400;
    this.detalhes = detalhes;
  }
}

/** Aceita `{ id: 1, ... }`, `1` ou `"1"` e devolve o id numérico (ou null). */
function extrairId(valor) {
  const bruto = valor !== null && typeof valor === "object" ? valor.id : valor;
  if (bruto === undefined || bruto === null || bruto === "") return null;
  const id = Number(bruto);
  return Number.isInteger(id) ? id : null;
}

function buscarPorId(lista, valor) {
  const id = extrairId(valor);
  if (id === null || !Array.isArray(lista)) return null;
  return lista.find((item) => item.id === id) || null;
}

function catalogoDe(db) {
  const menu = db.menu || {};
  const opcionais = db.opcionais || {};
  return {
    pizzas: [...(menu.pizzas || []), ...(menu.limitado || [])],
    tamanhos: db.tamanhos || [],
    bordas: db.bordas || [],
    adicionais: opcionais.adicionais || [],
    bebidas: opcionais.bebidas || [],
    status: db.status_pedido || [],
  };
}

function arredondar(valor) {
  return Math.round(valor * 100) / 100;
}

function calcularTotal({ pizza, tamanho, borda, adicionais, bebidas }) {
  const soma = (lista) => lista.reduce((total, item) => total + Number(item.valor || 0), 0);
  return arredondar(
    Number(pizza.valor || 0) +
      Number(tamanho.acrescimo || 0) +
      Number(borda.valor || 0) +
      soma(adicionais) +
      soma(bebidas)
  );
}

/**
 * Valida uma lista opcional de itens do catálogo (adicionais/bebidas).
 * Retorna a lista com as versões do catálogo.
 */
function resolverLista(campo, valor, lista, erros) {
  if (valor === undefined || valor === null) return [];
  if (!Array.isArray(valor)) {
    erros.push({ campo, mensagem: "Deve ser uma lista." });
    return [];
  }
  const itens = [];
  for (const item of valor) {
    const encontrado = buscarPorId(lista, item);
    if (!encontrado) {
      erros.push({ campo, mensagem: `Item inexistente: ${JSON.stringify(extrairId(item) ?? item)}.` });
      return [];
    }
    itens.push(encontrado);
  }
  return itens;
}

function validarNome(nome, erros) {
  if (typeof nome !== "string" || !nome.trim()) {
    erros.push({ campo: "nome", mensagem: "Obrigatório." });
    return undefined;
  }
  const limpo = nome.trim();
  if (limpo.length > TAMANHO_MAX_NOME) {
    erros.push({ campo: "nome", mensagem: `Máximo de ${TAMANHO_MAX_NOME} caracteres.` });
  }
  return limpo;
}

function validarObservacao(observacao, erros) {
  if (observacao === undefined || observacao === null) return "";
  if (typeof observacao !== "string") {
    erros.push({ campo: "observacao", mensagem: "Deve ser texto." });
    return "";
  }
  const limpa = observacao.trim();
  if (limpa.length > TAMANHO_MAX_OBSERVACAO) {
    erros.push({ campo: "observacao", mensagem: `Máximo de ${TAMANHO_MAX_OBSERVACAO} caracteres.` });
  }
  return limpa;
}

function validarStatus(statusId, catalogo, erros) {
  const status = buscarPorId(catalogo.status, statusId);
  if (!status) {
    erros.push({ campo: "statusId", mensagem: "Status inexistente." });
    return undefined;
  }
  return status.id;
}

function validarCriadoEm(criadoEm, erros) {
  if (criadoEm === undefined || criadoEm === null || criadoEm === "") {
    return new Date().toISOString();
  }
  if (typeof criadoEm !== "string" || Number.isNaN(Date.parse(criadoEm))) {
    erros.push({ campo: "criadoEm", mensagem: "Data inválida (use ISO 8601)." });
    return undefined;
  }
  return criadoEm;
}

/** Resolve os campos de catálogo e devolve { pizza, tamanho, ..., valorTotal }. */
function resolverItens(dados, catalogo, erros) {
  const pizza = buscarPorId(catalogo.pizzas, dados.pizza);
  if (!pizza) erros.push({ campo: "pizza", mensagem: "Pizza inexistente no cardápio." });

  const tamanho = buscarPorId(catalogo.tamanhos, dados.tamanho);
  if (!tamanho) erros.push({ campo: "tamanho", mensagem: "Tamanho inexistente." });

  const borda = buscarPorId(catalogo.bordas, dados.borda);
  if (!borda) erros.push({ campo: "borda", mensagem: "Borda inexistente." });

  const adicionais = resolverLista("adicionais", dados.adicionais, catalogo.adicionais, erros);
  const bebidas = resolverLista("bebidas", dados.bebidas, catalogo.bebidas, erros);

  if (!pizza || !tamanho || !borda) return null;
  const itens = { pizza, tamanho, borda, adicionais, bebidas };
  return { ...itens, valorTotal: calcularTotal(itens) };
}

function lancarSeHouverErros(erros) {
  if (erros.length) throw new ErroValidacao(erros);
}

function verificarId(corpo, idAtual, erros) {
  if (corpo.id !== undefined && String(corpo.id) !== String(idAtual)) {
    erros.push({ campo: "id", mensagem: "O id do pedido não pode ser alterado." });
  }
}

/**
 * Monta um pedido completo (POST e PUT). Campos desconhecidos são descartados.
 * `idAtual` só é informado no PUT.
 */
function montarPedido(corpo, db, { idAtual } = {}) {
  const erros = [];
  if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) {
    throw new ErroValidacao([{ campo: "corpo", mensagem: "Envie um objeto JSON." }]);
  }
  const catalogo = catalogoDe(db);
  if (idAtual !== undefined) verificarId(corpo, idAtual, erros);

  const nome = validarNome(corpo.nome, erros);
  const itens = resolverItens(corpo, catalogo, erros);
  const observacao = validarObservacao(corpo.observacao, erros);
  const statusId = validarStatus(corpo.statusId ?? 1, catalogo, erros);
  const criadoEm = validarCriadoEm(corpo.criadoEm, erros);

  lancarSeHouverErros(erros);
  return { nome, ...itens, observacao, statusId, criadoEm };
}

/**
 * Aplica uma alteração parcial (PATCH) sobre um pedido existente.
 * Só valida o que foi enviado; se algum campo de catálogo mudou, o pedido
 * inteiro é resolvido de novo no catálogo e o total é recalculado.
 */
function aplicarPatch(atual, corpo, db) {
  const erros = [];
  if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) {
    throw new ErroValidacao([{ campo: "corpo", mensagem: "Envie um objeto JSON." }]);
  }
  const catalogo = catalogoDe(db);
  verificarId(corpo, atual.id, erros);

  const alterado = { ...atual };
  if ("nome" in corpo) alterado.nome = validarNome(corpo.nome, erros);
  if ("observacao" in corpo) alterado.observacao = validarObservacao(corpo.observacao, erros);
  if ("statusId" in corpo) alterado.statusId = validarStatus(corpo.statusId, catalogo, erros);
  if ("criadoEm" in corpo) alterado.criadoEm = validarCriadoEm(corpo.criadoEm, erros);

  if (CAMPOS_CATALOGO.some((campo) => campo in corpo)) {
    const mesclado = { ...atual };
    for (const campo of CAMPOS_CATALOGO) if (campo in corpo) mesclado[campo] = corpo[campo];
    const itens = resolverItens(mesclado, catalogo, erros);
    if (itens) Object.assign(alterado, itens);
  }
  // `valorTotal` enviado pelo cliente é sempre ignorado.

  lancarSeHouverErros(erros);
  return alterado;
}

module.exports = {
  ErroValidacao,
  montarPedido,
  aplicarPatch,
  calcularTotal,
  extrairId,
  TAMANHO_MAX_NOME,
};
