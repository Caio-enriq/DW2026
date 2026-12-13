// Utilitários HTTP compartilhados pelas rotas.

/** Express 4 não captura rejeições de funções async: este wrapper repassa ao next(). */
function aoAssincrono(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function naoEncontrado(res, mensagem = "Recurso não encontrado.") {
  return res.status(404).json({ erro: mensagem });
}

/** Erro que as rotas lançam dentro de uma transação para virar 404. */
class ErroNaoEncontrado extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.status = 404;
  }
}

module.exports = { aoAssincrono, naoEncontrado, ErroNaoEncontrado };
