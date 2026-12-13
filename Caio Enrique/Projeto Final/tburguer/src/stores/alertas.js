import { reactive, readonly } from "vue";

// Fila global de notificações (toasts) exibidas pelo AlertaContainer.
// Tipos aceitos: "sucesso", "erro", "aviso" e "info".
// Erros ficam na tela até o usuário fechar (tempo 0), para não sumirem antes da leitura.
const TEMPO_PADRAO = { sucesso: 4000, info: 5000, aviso: 7000, erro: 0 };

const estado = reactive({ itens: [] });
let proximoId = 1;

export const alertas = readonly(estado);

export function fecharAlerta(id) {
  estado.itens = estado.itens.filter((item) => item.id !== id);
}

// Remove notificações de um tipo (ex.: avisos que deixaram de valer).
export function limparAlertas(tipo) {
  estado.itens = tipo ? estado.itens.filter((item) => item.tipo !== tipo) : [];
}

export function notificar({ tipo = "info", titulo = "", mensagem = "", campos = [], tempo } = {}) {
  const id = proximoId++;
  estado.itens.push({ id, tipo, titulo, mensagem, campos });

  const duracao = tempo ?? TEMPO_PADRAO[tipo] ?? 5000;
  if (duracao > 0) setTimeout(() => fecharAlerta(id), duracao);
  return id;
}

export const notificarSucesso = (mensagem, titulo = "Tudo certo!") =>
  notificar({ tipo: "sucesso", titulo, mensagem });
export const notificarErro = (mensagem, titulo = "Algo deu errado") =>
  notificar({ tipo: "erro", titulo, mensagem });
export const notificarAviso = (mensagem, titulo = "Atenção", campos = []) =>
  notificar({ tipo: "aviso", titulo, mensagem, campos });
export const notificarInfo = (mensagem, titulo = "Informação") =>
  notificar({ tipo: "info", titulo, mensagem });
