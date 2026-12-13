// Rotas somente leitura do catálogo, no mesmo formato do json-server:
// recursos-objeto (menu, opcionais) devolvem o objeto; recursos-lista
// devolvem o array e também aceitam GET /recurso/:id.

const express = require("express");
const { aoAssincrono, naoEncontrado } = require("../http");

const OBJETOS = ["menu", "opcionais"];
const LISTAS = ["tamanhos", "bordas", "status_pedido"];

function rotasCatalogo(store) {
  const router = express.Router();

  for (const recurso of OBJETOS) {
    router.get(
      `/${recurso}`,
      aoAssincrono(async (req, res) => {
        const db = await store.ler();
        res.json(db[recurso] || {});
      })
    );
  }

  for (const recurso of LISTAS) {
    router.get(
      `/${recurso}`,
      aoAssincrono(async (req, res) => {
        const db = await store.ler();
        res.json(db[recurso] || []);
      })
    );

    router.get(
      `/${recurso}/:id`,
      aoAssincrono(async (req, res) => {
        const db = await store.ler();
        const item = (db[recurso] || []).find((i) => String(i.id) === req.params.id);
        if (!item) return naoEncontrado(res, `Item ${req.params.id} não encontrado em ${recurso}.`);
        res.json(item);
      })
    );
  }

  return router;
}

module.exports = rotasCatalogo;
