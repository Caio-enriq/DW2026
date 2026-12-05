<template>
  <div class="mx-auto" style="max-width: 700px">
    <div class="card">
      <img
        :src="burguer ? burguer.foto : '/img/banner.jpeg'"
        class="card-img-top"
        style="height: 200px; object-fit: cover"
      />
      <div class="card-body">
        <h2 class="card-title h4">
          {{ burguer ? burguer.nome : "---" }}
        </h2>
        <form @submit.prevent="criarPedido">
          <div class="mb-3">
            <label class="form-label fw-bold">Nome Cliente</label>
            <input
              v-model.trim="nomeCliente"
              type="text"
              class="form-control"
              placeholder="Seu Nome"
              required
            />
          </div>
          <div class="mb-3">
            <label class="form-label fw-bold">Ponto da Carne</label>
            <select v-model="pontoCarneSelecionado" class="form-select" required>
              <option value="" disabled>Selecione</option>
              <option
                v-for="ponto in listaPontosCarne"
                :key="ponto.id"
                :value="ponto"
              >
                {{ ponto.descricao }}
              </option>
            </select>
          </div>
          <div class="mb-3">
            <label class="form-label fw-bold">Opcionais</label>
            <div class="border rounded p-2">
              <div
                v-for="complemento in listaComplementos"
                :key="complemento.id"
                class="form-check text-start"
              >
                <input
                  :id="`complemento-${complemento.id}`"
                  v-model="listaComplementosSelecionados"
                  :value="complemento"
                  type="checkbox"
                  class="form-check-input"
                />
                <label
                  :for="`complemento-${complemento.id}`"
                  class="form-check-label"
                >
                  {{ complemento.nome }}
                </label>
              </div>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label fw-bold">Bebidas</label>
            <div class="border rounded p-2">
              <div
                v-for="opcional in listaBebidas"
                :key="opcional.id"
                class="form-check text-start"
              >
                <input
                  :id="`bebida-${opcional.id}`"
                  v-model="listaBebidasSelecionadas"
                  :value="opcional"
                  type="checkbox"
                  class="form-check-input"
                />
                <label
                  :for="`bebida-${opcional.id}`"
                  class="form-check-label"
                >
                  {{ opcional.nome }}
                </label>
              </div>
            </div>
          </div>
          <p v-if="erroOpcoes || erroPedido" class="text-danger" role="alert">
            {{ erroOpcoes || erroPedido }}
          </p>
          <button
            type="submit"
            class="btn btn-warning fw-bold w-100"
            :disabled="carregando || enviando || !!erroOpcoes || !burguer"
          >
            Confirmar
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { API_BASE_URL } from "@/config/api";

export default {
  name: "PedidoComponent",
  props: {
    burguer: { type: Object, default: null },
  },
  data() {
    return {
      listaPontosCarne: [],
      listaComplementos: [],
      listaBebidas: [],
      pontoCarneSelecionado: "",
      nomeCliente: "",
      listaComplementosSelecionados: [],
      listaBebidasSelecionadas: [],
      carregando: true,
      enviando: false,
      erroOpcoes: "",
      erroPedido: "",
    };
  },
  methods: {
    async getTiposPontos() {
      const response = await fetch(`${API_BASE_URL}/tipos_pontos`);
      if (!response.ok) throw new Error("Falha ao consultar os pontos da carne.");

      const pontos = await response.json();
      if (!Array.isArray(pontos)) throw new Error("Pontos da carne inválidos.");
      this.listaPontosCarne = pontos;
    },
    async getOpcionais() {
      const response = await fetch(`${API_BASE_URL}/opcionais`);
      if (!response.ok) throw new Error("Falha ao consultar os opcionais.");

      const opcionais = await response.json();
      if (
        !opcionais ||
        !Array.isArray(opcionais.bebidas) ||
        !Array.isArray(opcionais.complemento)
      ) {
        throw new Error("Opcionais inválidos.");
      }
      this.listaBebidas = opcionais.bebidas;
      this.listaComplementos = opcionais.complemento;
    },
    async criarPedido() {
      if (this.enviando || this.carregando || this.erroOpcoes) return;

      this.erroPedido = "";
      if (!this.burguer || !this.nomeCliente.trim() || !this.pontoCarneSelecionado) {
        this.erroPedido = "Selecione um hambúrguer, informe seu nome e o ponto da carne.";
        return;
      }

      this.enviando = true;

      try {
        const response = await fetch(`${API_BASE_URL}/pedidos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nome: this.nomeCliente.trim(),
            ponto: this.pontoCarneSelecionado,
            bebidas: Array.from(this.listaBebidasSelecionadas),
            complemento: Array.from(this.listaComplementosSelecionados),
            burguer: this.burguer,
            statusId: 5,
          }),
        });

        if (!response.ok) throw new Error("Falha ao salvar o pedido.");

        console.log("Pedido Feito!");
        await this.$router.push("/pedidos");
      } catch {
        this.erroPedido = "Não foi possível salvar o pedido. Verifique a API e tente novamente.";
      } finally {
        this.enviando = false;
      }
    },
  },
  async mounted() {
    try {
      await Promise.all([this.getTiposPontos(), this.getOpcionais()]);
    } catch {
      this.erroOpcoes = "Não foi possível carregar as opções. Verifique se a API está funcionando.";
    } finally {
      this.carregando = false;
    }
  },
};
</script>
