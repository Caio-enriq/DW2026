<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4 gap-2">
      <h1 class="h3 titulo-secao mb-0">Monte sua pizza</h1>
      <router-link to="/" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left me-1" aria-hidden="true"></i>Voltar ao cardápio
      </router-link>
    </div>

    <loading-component v-if="carregando" texto="Buscando a pizza escolhida..." />
    <alerta-component v-else-if="erro" tipo="erro" titulo="Não foi possível abrir o pedido" :mensagem="erro">
      <button type="button" class="btn btn-sm btn-outline-danger mt-2" @click="carregarPizza">
        Tentar novamente
      </button>
    </alerta-component>
    <pedido-component v-else-if="pizzaSelecionada" :pizza="pizzaSelecionada" :limitada="ehLimitada" />
  </div>
</template>

<script>
import { api } from "@/services/api";
import { notificarAviso } from "@/stores/alertas";
import PedidoComponent from "@/components/PedidoComponent.vue";
import AlertaComponent from "@/components/AlertaComponent.vue";
import LoadingComponent from "@/components/LoadingComponent.vue";

export default {
  name: "ConfiguracaoPedidoView",
  components: { PedidoComponent, AlertaComponent, LoadingComponent },
  data() {
    return {
      pizzaSelecionada: null,
      ehLimitada: false,
      carregando: false,
      erro: "",
    };
  },
  methods: {
    async carregarPizza() {
      const id = Number(this.$route.query.pizza);
      if (!Number.isInteger(id) || id <= 0) {
        notificarAviso("Escolha uma pizza no cardápio para montar o pedido.");
        this.$router.replace("/");
        return;
      }

      this.carregando = true;
      this.erro = "";
      try {
        const menu = await api.get("/menu");
        const limitadas = (menu && menu.limitado) || [];
        const pizzas = (menu && menu.pizzas) || [];
        const limitada = limitadas.find((p) => p.id === id);
        const pizza = limitada || pizzas.find((p) => p.id === id);

        if (!pizza) {
          notificarAviso("Essa pizza não está mais disponível. Escolha outra no cardápio.");
          this.$router.replace("/");
          return;
        }
        this.pizzaSelecionada = pizza;
        this.ehLimitada = Boolean(limitada);
      } catch (erro) {
        this.erro = erro.message;
      } finally {
        this.carregando = false;
      }
    },
  },
  watch: {
    "$route.query.pizza": {
      immediate: true,
      handler() {
        if (this.$route.name === "config-pedido") this.carregarPizza();
      },
    },
  },
};
</script>
