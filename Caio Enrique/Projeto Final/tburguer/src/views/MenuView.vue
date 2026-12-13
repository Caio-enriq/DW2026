<template>
  <div>
    <loading-component v-if="carregando" texto="Esquentando o forno... carregando o cardápio" />

    <alerta-component
      v-else-if="erroConsulta"
      tipo="erro"
      titulo="Não foi possível carregar o cardápio"
      :mensagem="erroConsulta"
    >
      <button type="button" class="btn btn-sm btn-outline-danger mt-2" @click="consultarMenu">
        <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Tentar novamente
      </button>
    </alerta-component>

    <template v-else>
      <section v-if="listaLimitada.length" class="mb-5 secao-limitada" aria-labelledby="titulo-limitadas">
        <div class="d-flex align-items-center gap-2 mb-3">
          <i class="bi bi-fire fs-3 text-danger" aria-hidden="true"></i>
          <div class="text-start">
            <h2 id="titulo-limitadas" class="h3 titulo-secao mb-0">Edições limitadas</h2>
            <p class="text-muted mb-0 small">Sabores especiais disponíveis só por alguns dias.</p>
          </div>
        </div>
        <div class="row row-cols-1 row-cols-md-2 g-4">
          <div v-for="pizza in listaLimitada" :key="`limitada-${pizza.id}`" class="col">
            <pizza-card-component :pizza="pizza" limitada @selecionar="selecionar" />
          </div>
        </div>
      </section>

      <section aria-labelledby="titulo-cardapio">
        <h2 id="titulo-cardapio" class="h3 titulo-secao text-start mb-3">Cardápio</h2>
        <alerta-component
          v-if="!listaMenu.length"
          tipo="info"
          mensagem="Nenhuma pizza cadastrada no momento."
        />
        <div class="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
          <div v-for="pizza in listaMenu" :key="pizza.id" class="col">
            <pizza-card-component :pizza="pizza" @selecionar="selecionar" />
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script>
import { api } from "@/services/api";
import AlertaComponent from "@/components/AlertaComponent.vue";
import LoadingComponent from "@/components/LoadingComponent.vue";
import PizzaCardComponent from "@/components/PizzaCardComponent.vue";

export default {
  name: "MenuView",
  components: { AlertaComponent, LoadingComponent, PizzaCardComponent },
  data() {
    return {
      listaMenu: [],
      listaLimitada: [],
      carregando: false,
      erroConsulta: "",
    };
  },
  methods: {
    async consultarMenu() {
      this.carregando = true;
      this.erroConsulta = "";

      try {
        const menu = await api.get("/menu");
        if (!menu || !Array.isArray(menu.pizzas)) {
          throw new Error("A API retornou um cardápio em formato inválido.");
        }
        this.listaMenu = menu.pizzas;
        this.listaLimitada = Array.isArray(menu.limitado) ? menu.limitado : [];
      } catch (erro) {
        this.erroConsulta = erro.message;
      } finally {
        this.carregando = false;
      }
    },
    selecionar(pizza) {
      // Só o id vai na URL; a tela de configuração busca os dados na API,
      // evitando que preço ou nome sejam adulterados pela query string.
      this.$router.push({ name: "config-pedido", query: { pizza: pizza.id } });
    },
  },
  mounted() {
    this.consultarMenu();
  },
};
</script>

<style scoped>
.secao-limitada {
  background: radial-gradient(circle at top left, rgba(246, 196, 83, 0.25), transparent 60%);
  border-radius: 20px;
  padding: 8px;
}
</style>
