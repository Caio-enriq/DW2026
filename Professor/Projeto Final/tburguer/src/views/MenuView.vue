<template>
  <div>
    <h1 class="h3 mb-4">Cardápio</h1>
    <p v-if="erroConsulta" class="text-danger" role="alert">{{ erroConsulta }}</p>
    <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
      <div v-for="burguer in listaMenu" :key="burguer.id" class="col">
        <div class="card h-100">
          <img
            :src="burguer.foto"
            class="card-img-top"
            style="height: 180px; object-fit: cover"
          />
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between mb-2">
              <h2 class="h5 mb-0">{{ burguer.nome }}</h2>
              <span class="badge bg-success">R$ {{ burguer.valor }}</span>
            </div>
            <p class="card-text text-muted small flex-grow-1">
              {{ burguer.descricao }}
            </p>
            <button
              @click="selecionar(burguer)"
              class="btn btn-outline-warning fw-bold w-100 mt-2"
            >
              Monte o seu
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { API_BASE_URL } from "@/config/api";

export default {
  name: "MenuView",
  data() {
    return {
      listaMenu: [],
      erroConsulta: "",
    };
  },
  methods: {
    async consultarMenu() {
      this.erroConsulta = "";

      try {
        const response = await fetch(`${API_BASE_URL}/menu`);
        if (!response.ok) throw new Error("Falha ao consultar o cardápio.");

        const jsonObj = await response.json();
        if (!jsonObj || !Array.isArray(jsonObj.burgues)) {
          throw new Error("Cardápio inválido.");
        }

        this.listaMenu = jsonObj.burgues;
      } catch {
        this.erroConsulta =
          "Não foi possível carregar o cardápio. Verifique se a API está funcionando.";
      }
    },
    selecionar(burguerSelecionado) {
      this.$router.push({
        path: "/config-pedido",
        query: {
          burguer: encodeURIComponent(JSON.stringify(burguerSelecionado)),
        },
      });
    },
  },
  mounted() {
    this.consultarMenu();
  },
};
</script>

<style scoped></style>
