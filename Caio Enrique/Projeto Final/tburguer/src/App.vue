<template>
  <nav-bar-component />
  <banner-component v-if="$route.name === 'menu'" />
  <main class="container py-4">
    <router-view />
  </main>
  <footer class="rodape text-center py-3 small">
    T-Pizza — Projeto Final de Desenvolvimento Web (base: T-Burguer)
  </footer>
  <alerta-container />
</template>

<script>
import BannerComponent from "./components/BannerComponent.vue";
import NavBarComponent from "./components/NavBarComponent.vue";
import AlertaContainer from "./components/AlertaContainer.vue";

export default {
  name: "App",
  components: { BannerComponent, NavBarComponent, AlertaContainer },
};
</script>

<style>
/* Identidade visual da T-Pizza: vermelho tomate, verde manjericão,
   creme da massa, amarelo queijo e carvão do forno. */
:root {
  --tp-vermelho: #c8102e;
  --tp-vermelho-claro: #e63946;
  --tp-verde: #3a7d44;
  --tp-massa: #f4e3c1;
  --tp-borda: #d9a066;
  --tp-queijo: #f6c453;
  --tp-carvao: #1f1a17;
  --tp-fundo: #fbf6ec;
}

body {
  background: var(--tp-fundo);
}

#app {
  font-family: "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: var(--tp-carvao);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}

.btn-tpizza {
  background: var(--tp-vermelho);
  border-color: var(--tp-vermelho);
  color: #fff;
  font-weight: 700;
}
.btn-tpizza:hover,
.btn-tpizza:focus-visible {
  background: #a50d26;
  border-color: #a50d26;
  color: #fff;
}
.btn-tpizza:disabled {
  background: #b7848c;
  border-color: #b7848c;
}

.titulo-secao {
  font-weight: 800;
  color: var(--tp-carvao);
}

.preco {
  color: var(--tp-verde);
  font-weight: 800;
}

.rodape {
  background: var(--tp-carvao);
  color: var(--tp-massa);
}

.obrigatorio {
  color: var(--tp-vermelho);
}
</style>
