<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h3 mb-0">Personalize seu pedido</h1>
      <router-link to="/menu" class="btn btn-outline-secondary btn-sm"
      >Voltar</router-link>
    </div>
    <pedido-component :burguer="hamburguerSelecionado" />
  </div>
</template>

<script>
import PedidoComponent from "@/components/PedidoComponent.vue";

export default {
  name: "ConfiguracaoPedidoView",
  components: {
    PedidoComponent,
  },
  data() {
    return {
      hamburguerSelecionado: null,
    };
  },
  watch: {
    "$route.query.burguer": {
      immediate: true,
      handler(valor) {
        try {
          if (typeof valor !== "string") throw new Error("Produto ausente.");

          const burguer = JSON.parse(decodeURIComponent(valor));
          if (
            !burguer ||
            typeof burguer !== "object" ||
            Array.isArray(burguer) ||
            !Number.isInteger(burguer.id) ||
            typeof burguer.nome !== "string" ||
            !burguer.nome.trim() ||
            !Number.isFinite(burguer.valor) ||
            burguer.valor < 0
          ) {
            throw new Error("Produto inválido.");
          }

          this.hamburguerSelecionado = burguer;
        } catch {
          this.hamburguerSelecionado = null;
          this.$router.replace("/");
        }
      },
    },
  },
};
</script>
