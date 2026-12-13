<template>
  <header class="sticky-top">
    <nav class="navbar navbar-expand navbar-dark navbar-tpizza">
      <div class="container">
        <router-link to="/" class="navbar-brand d-flex align-items-center gap-2 fw-bold">
          <img src="/img/logo.svg" alt="" width="40" height="40" />
          <span>T-Pizza</span>
        </router-link>
        <div class="navbar-nav gap-1 gap-sm-3">
          <router-link class="nav-link" to="/" exact-active-class="active">
            <i class="bi bi-book me-1" aria-hidden="true"></i>Cardápio
          </router-link>
          <router-link class="nav-link" to="/pedidos" active-class="active">
            <i class="bi bi-receipt me-1" aria-hidden="true"></i>Pedidos
          </router-link>
        </div>
      </div>
    </nav>
    <!-- Barra de progresso global: aparece sempre que há requisição HTTP em andamento -->
    <div class="barra-loading" :class="{ ativa: loading.pendentes > 0 }" role="progressbar"
      :aria-hidden="loading.pendentes === 0" aria-label="Carregando dados"></div>
  </header>
</template>

<script>
import { loading } from "@/stores/loading";

export default {
  name: "NavBarComponent",
  setup() {
    return { loading };
  },
};
</script>

<style scoped>
.navbar-tpizza {
  background: var(--tp-carvao);
  border-bottom: 4px solid var(--tp-vermelho);
}
.navbar-brand {
  color: var(--tp-queijo) !important;
  font-size: 1.4rem;
}
.nav-link {
  color: var(--tp-massa) !important;
  border-radius: 8px;
  padding: 6px 12px !important;
}
.nav-link.active,
.nav-link:hover {
  background: var(--tp-vermelho);
  color: #fff !important;
}
.barra-loading {
  height: 3px;
  background: linear-gradient(90deg, var(--tp-queijo), var(--tp-vermelho), var(--tp-queijo));
  background-size: 200% 100%;
  opacity: 0;
  transition: opacity 0.2s;
}
.barra-loading.ativa {
  opacity: 1;
  animation: correr 1s linear infinite;
}
@keyframes correr {
  to {
    background-position: -200% 0;
  }
}
</style>
