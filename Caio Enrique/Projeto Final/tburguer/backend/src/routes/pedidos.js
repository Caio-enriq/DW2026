// CRUD de pedidos. Toda escrita acontece dentro de store.transacao(), que
// serializa as operações e grava o arquivo de forma atômica.

const express = require("express");
const { aoAssincrono, ErroNaoEncontrado } = require("../http");
const { montarPedido, aplicarPatch } = require("../validators");

function proximoId(pedidos) {
  return pedidos.reduce((maior, p) => (Number.isInteger(p.id) && p.id > maior ? p.id : maior), 0) + 1;
}

function indiceDoPedido(db, id) {
  const indice = (db.pedidos || []).findIndex((p) => String(p.id) === String(id));
  if (indice === -1) throw new ErroNaoEncontrado(`Pedido ${id} não encontrado.`);
  return indice;
}

function rotasPedidos(store) {
  const router = express.Router();

  router.get(
    "/",
    aoAssincrono(async (req, res) => {
      const db = await store.ler();
      res.json(db.pedidos || []);
    })
  );

  router.get(
    "/:id",
    aoAssincrono(async (req, res) => {
      const db = await store.ler();
      res.json(db.pedidos[indiceDoPedido(db, req.params.id)]);
    })
  );

  router.post(
    "/",
    aoAssincrono(async (req, res) => {
      const criado = await store.transacao((db) => {
        db.pedidos = db.pedidos || [];
        // O id é sempre gerado pelo servidor; um id enviado pelo cliente é ignorado.
        const pedido = { id: proximoId(db.pedidos), ...montarPedido(req.body, db) };
        db.pedidos.push(pedido);
        return pedido;
      });
      res.status(201).location(`${req.baseUrl}/${criado.id}`).json(criado);
    })
  );

  router.put(
    "/:id",
    aoAssincrono(async (req, res) => {
      const atualizado = await store.transacao((db) => {
        const indice = indiceDoPedido(db, req.params.id);
        const atual = db.pedidos[indice];
        // PUT substitui o pedido inteiro; mantém a data de criação se não vier outra.
        const corpo = { criadoEm: atual.criadoEm, ...req.body };
        const pedido = { id: atual.id, ...montarPedido(corpo, db, { idAtual: atual.id }) };
        db.pedidos[indice] = pedido;
        return pedido;
      });
      res.json(atualizado);
    })
  );

  router.patch(
    "/:id",
    aoAssincrono(async (req, res) => {
      const atualizado = await store.transacao((db) => {
        const indice = indiceDoPedido(db, req.params.id);
        const pedido = aplicarPatch(db.pedidos[indice], req.body, db);
        db.pedidos[indice] = pedido;
        return pedido;
      });
      res.json(atualizado);
    })
  );

  router.delete(
    "/:id",
    aoAssincrono(async (req, res) => {
      await store.transacao((db) => {
        db.pedidos.splice(indiceDoPedido(db, req.params.id), 1);
      });
      res.json({}); // mesmo retorno do json-server
    })
  );

  return router;
}

module.exports = rotasPedidos;
