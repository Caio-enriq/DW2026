<template>
  <div class="mx-auto text-start" style="max-width: 760px">
    <div class="card pedido-card">
      <div class="position-relative">
        <img
          :src="pizza.foto || '/img/placeholder.svg'"
          :alt="`Pizza ${pizza.nome}`"
          class="card-img-top"
          @error="$event.target.src = '/img/placeholder.svg'"
        />
        <span v-if="limitada" class="badge badge-limitada position-absolute top-0 start-0 m-3">
          <i class="bi bi-stars me-1" aria-hidden="true"></i>Edição limitada
        </span>
      </div>
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-start gap-2">
          <h2 class="card-title h4 fw-bold mb-1">{{ pizza.nome }}</h2>
          <span class="preco fs-5">{{ formatarPreco(pizza.valor) }}</span>
        </div>
        <p class="text-muted small">{{ pizza.descricao }}</p>

        <loading-component v-if="carregando" texto="Carregando tamanhos, bordas e opcionais..." />

        <alerta-component v-else-if="erroOpcoes" tipo="erro" titulo="Opções indisponíveis" :mensagem="erroOpcoes">
          <button type="button" class="btn btn-sm btn-outline-danger mt-2" @click="carregarOpcoes">
            Tentar novamente
          </button>
        </alerta-component>

        <form v-else novalidate @submit.prevent="criarPedido">
          <alerta-component
            class="mb-3"
            tipo="info"
            titulo="Campos obrigatórios"
            mensagem="Os campos marcados com * precisam ser preenchidos: nome, tamanho e borda."
          />

          <alerta-component
            v-if="tentouEnviar && camposPendentes.length"
            class="mb-3"
            tipo="aviso"
            titulo="Preencha os campos obrigatórios"
            mensagem="Falta preencher:"
            :campos="camposPendentes"
          />

          <div class="mb-3">
            <label for="nome-cliente" class="form-label fw-bold">
              Nome do cliente <span class="obrigatorio" aria-hidden="true">*</span>
            </label>
            <input
              id="nome-cliente"
              v-model.trim="nomeCliente"
              type="text"
              class="form-control"
              :class="{ 'is-invalid': tentouEnviar && !nomeCliente }"
              :aria-invalid="tentouEnviar && !nomeCliente"
              placeholder="Como devemos chamar você?"
              maxlength="80"
              autocomplete="name"
              aria-required="true"
            />
          </div>

          <div class="row g-3 mb-3">
            <div class="col-sm-6">
              <label for="tamanho" class="form-label fw-bold">
                Tamanho <span class="obrigatorio" aria-hidden="true">*</span>
              </label>
              <select
                id="tamanho"
                v-model="tamanhoSelecionado"
                class="form-select"
                :class="{ 'is-invalid': tentouEnviar && !tamanhoSelecionado }"
                :aria-invalid="tentouEnviar && !tamanhoSelecionado"
                aria-required="true"
              >
                <option :value="null" disabled>Selecione</option>
                <option v-for="tamanho in listaTamanhos" :key="tamanho.id" :value="tamanho">
                  {{ tamanho.descricao }}{{ textoAcrescimo(tamanho.acrescimo) }}
                </option>
              </select>
            </div>
            <div class="col-sm-6">
              <label for="borda" class="form-label fw-bold">
                Borda <span class="obrigatorio" aria-hidden="true">*</span>
              </label>
              <select
                id="borda"
                v-model="bordaSelecionada"
                class="form-select"
                :class="{ 'is-invalid': tentouEnviar && !bordaSelecionada }"
                :aria-invalid="tentouEnviar && !bordaSelecionada"
                aria-required="true"
              >
                <option :value="null" disabled>Selecione</option>
                <option v-for="borda in listaBordas" :key="borda.id" :value="borda">
                  {{ borda.descricao }}{{ textoAcrescimo(borda.valor) }}
                </option>
              </select>
            </div>
          </div>

          <fieldset class="mb-3">
            <legend class="form-label fw-bold fs-6">Adicionais <span class="text-muted fw-normal">(opcional)</span></legend>
            <div class="row row-cols-1 row-cols-sm-2 g-2">
              <div v-for="adicional in listaAdicionais" :key="adicional.id" class="col">
                <label class="opcao d-flex align-items-center gap-2" :for="`adicional-${adicional.id}`">
                  <input
                    :id="`adicional-${adicional.id}`"
                    v-model="adicionaisSelecionados"
                    :value="adicional"
                    type="checkbox"
                    class="form-check-input mt-0"
                  />
                  <img :src="adicional.foto" alt="" width="32" height="32" />
                  <span class="flex-grow-1">{{ adicional.nome }}</span>
                  <span class="small preco">+{{ formatarPreco(adicional.valor) }}</span>
                </label>
              </div>
            </div>
          </fieldset>

          <fieldset class="mb-3">
            <legend class="form-label fw-bold fs-6">Bebidas <span class="text-muted fw-normal">(opcional)</span></legend>
            <div class="row row-cols-1 row-cols-sm-2 g-2">
              <div v-for="bebida in listaBebidas" :key="bebida.id" class="col">
                <label class="opcao d-flex align-items-center gap-2" :for="`bebida-${bebida.id}`">
                  <input
                    :id="`bebida-${bebida.id}`"
                    v-model="bebidasSelecionadas"
                    :value="bebida"
                    type="checkbox"
                    class="form-check-input mt-0"
                  />
                  <img :src="bebida.foto" alt="" width="32" height="32" />
                  <span class="flex-grow-1">{{ bebida.nome }}</span>
                  <span class="small preco">+{{ formatarPreco(bebida.valor) }}</span>
                </label>
              </div>
            </div>
          </fieldset>

          <div class="mb-4">
            <label for="observacao" class="form-label fw-bold">
              Observações <span class="text-muted fw-normal">(opcional)</span>
            </label>
            <textarea
              id="observacao"
              v-model.trim="observacao"
              class="form-control"
              rows="2"
              maxlength="500"
              placeholder="Ex.: sem cebola, cortar em 8 pedaços..."
            ></textarea>
          </div>

          <div class="total d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold">Total do pedido</span>
            <span class="fs-4 fw-bold">{{ formatarPreco(valorTotal) }}</span>
          </div>

          <button type="submit" class="btn btn-tpizza btn-lg w-100" :disabled="enviando">
            <span v-if="enviando" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
            {{ enviando ? "Enviando pedido..." : "Confirmar pedido" }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { api, formatarPreco } from "@/services/api";
import { notificarSucesso, notificarErro, notificarAviso, limparAlertas } from "@/stores/alertas";
import AlertaComponent from "./AlertaComponent.vue";
import LoadingComponent from "./LoadingComponent.vue";

export default {
  name: "PedidoComponent",
  components: { AlertaComponent, LoadingComponent },
  props: {
    pizza: { type: Object, required: true },
    limitada: { type: Boolean, default: false },
  },
  data() {
    return {
      listaTamanhos: [],
      listaBordas: [],
      listaAdicionais: [],
      listaBebidas: [],
      nomeCliente: "",
      tamanhoSelecionado: null,
      bordaSelecionada: null,
      adicionaisSelecionados: [],
      bebidasSelecionadas: [],
      observacao: "",
      carregando: false,
      enviando: false,
      erroOpcoes: "",
      tentouEnviar: false,
    };
  },
  computed: {
    camposPendentes() {
      const pendentes = [];
      if (!this.nomeCliente) pendentes.push("Nome do cliente");
      if (!this.tamanhoSelecionado) pendentes.push("Tamanho");
      if (!this.bordaSelecionada) pendentes.push("Borda");
      return pendentes;
    },
    valorTotal() {
      const soma = (lista) => lista.reduce((total, item) => total + Number(item.valor || 0), 0);
      return (
        Number(this.pizza.valor || 0) +
        Number(this.tamanhoSelecionado ? this.tamanhoSelecionado.acrescimo : 0) +
        Number(this.bordaSelecionada ? this.bordaSelecionada.valor : 0) +
        soma(this.adicionaisSelecionados) +
        soma(this.bebidasSelecionadas)
      );
    },
  },
  methods: {
    formatarPreco,
    textoAcrescimo(valor) {
      if (!valor) return "";
      return valor > 0 ? ` (+${formatarPreco(valor)})` : ` (${formatarPreco(valor)})`;
    },
    async carregarOpcoes() {
      this.carregando = true;
      this.erroOpcoes = "";
      try {
        const [tamanhos, bordas, opcionais] = await Promise.all([
          api.get("/tamanhos"),
          api.get("/bordas"),
          api.get("/opcionais"),
        ]);
        if (!Array.isArray(tamanhos) || !Array.isArray(bordas) || !opcionais) {
          throw new Error("A API retornou as opções em formato inválido.");
        }
        this.listaTamanhos = tamanhos;
        this.listaBordas = bordas;
        this.listaAdicionais = opcionais.adicionais || [];
        this.listaBebidas = opcionais.bebidas || [];
        // Valores padrão mais comuns, para agilizar o pedido.
        this.tamanhoSelecionado = tamanhos.find((t) => t.acrescimo === 0) || null;
        this.bordaSelecionada = bordas.find((b) => b.valor === 0) || null;
      } catch (erro) {
        this.erroOpcoes = erro.message;
      } finally {
        this.carregando = false;
      }
    },
    async criarPedido() {
      if (this.enviando) return;
      this.tentouEnviar = true;

      if (this.camposPendentes.length) {
        notificarAviso(
          "Preencha os campos obrigatórios para finalizar o pedido.",
          "Campos obrigatórios",
          this.camposPendentes
        );
        return;
      }

      this.enviando = true;
      try {
        const pedido = await api.post("/pedidos", {
          nome: this.nomeCliente,
          pizza: this.pizza,
          tamanho: this.tamanhoSelecionado,
          borda: this.bordaSelecionada,
          adicionais: this.adicionaisSelecionados,
          bebidas: this.bebidasSelecionadas,
          observacao: this.observacao,
          valorTotal: this.valorTotal,
          statusId: 1,
        });

        limparAlertas("aviso");
        notificarSucesso(
          `Pedido #${pedido && pedido.id ? pedido.id : ""} de ${this.pizza.nome} criado para ${this.nomeCliente}.`,
          "Pedido criado!"
        );
        await this.$router.push({ name: "pedidos" });
      } catch (erro) {
        const ROTULOS = { nome: "Nome do cliente", pizza: "Pizza", tamanho: "Tamanho", borda: "Borda",
          adicionais: "Adicionais", bebidas: "Bebidas", observacao: "Observações" };
        const campos = (erro.detalhes && Array.isArray(erro.detalhes.campos) ? erro.detalhes.campos : [])
          .map((campo) => ROTULOS[campo] || campo);
        if (campos.length) {
          notificarAviso(erro.message, "Verifique os dados do pedido", campos);
        } else {
          notificarErro(erro.message, "Não foi possível criar o pedido");
        }
      } finally {
        this.enviando = false;
      }
    },
  },
  mounted() {
    this.carregarOpcoes();
  },
};
</script>

<style scoped>
.pedido-card {
  border: none;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 6px 22px rgba(31, 26, 23, 0.1);
}
.card-img-top {
  height: 230px;
  object-fit: cover;
  background: var(--tp-massa);
}
.badge-limitada {
  background: linear-gradient(90deg, #b8860b, #f6c453);
  color: var(--tp-carvao);
  font-size: 0.85rem;
}
.opcao {
  border: 1px solid #e6dccb;
  border-radius: 10px;
  padding: 8px 10px;
  cursor: pointer;
  background: #fff;
  height: 100%;
}
.opcao:has(input:checked) {
  border-color: var(--tp-vermelho);
  background: #fff3f4;
}
.opcao img {
  object-fit: contain;
}
.total {
  background: var(--tp-massa);
  border-radius: 12px;
  padding: 12px 16px;
}
fieldset {
  border: 0;
  padding: 0;
}
</style>
