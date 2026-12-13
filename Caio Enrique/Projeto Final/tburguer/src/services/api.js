import { API_BASE_URL } from "@/config/api";
import { iniciarLoading, finalizarLoading } from "@/stores/loading";

// Erro de API com a mensagem amigável já pronta para exibir ao usuário.
export class ApiError extends Error {
  constructor(mensagem, status = 0, detalhes = null) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.detalhes = detalhes;
  }
}

const TIMEOUT_MS = 15000;

// Ponto único de acesso HTTP: liga o loading global, aplica timeout
// e transforma falhas de rede/HTTP em ApiError.
async function requisicao(caminho, { method = "GET", body, signal } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  if (signal) signal.addEventListener("abort", () => controller.abort());

  iniciarLoading();
  try {
    let resposta;
    try {
      resposta = await fetch(`${API_BASE_URL}${caminho}`, {
        method,
        cache: "no-store",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch {
      throw new ApiError(
        "Não foi possível conectar à API. Verifique sua conexão e tente novamente."
      );
    }

    const texto = await resposta.text();
    let dados = null;
    if (texto) {
      try {
        dados = JSON.parse(texto);
      } catch {
        dados = null;
      }
    }

    if (!resposta.ok) {
      const mensagem =
        (dados && (dados.erro || dados.message)) ||
        (resposta.status === 404
          ? "Registro não encontrado."
          : `A API respondeu com erro (${resposta.status}).`);
      throw new ApiError(mensagem, resposta.status, dados);
    }

    return dados;
  } finally {
    clearTimeout(timer);
    finalizarLoading();
  }
}

export const api = {
  get: (caminho, opcoes) => requisicao(caminho, opcoes),
  post: (caminho, body) => requisicao(caminho, { method: "POST", body }),
  patch: (caminho, body) => requisicao(caminho, { method: "PATCH", body }),
  delete: (caminho) => requisicao(caminho, { method: "DELETE" }),
};

export function formatarPreco(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
