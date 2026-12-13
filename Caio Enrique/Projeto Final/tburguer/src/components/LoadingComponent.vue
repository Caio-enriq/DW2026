<template>
  <div class="d-flex flex-column align-items-center justify-content-center py-5" role="status" aria-live="polite">
    <div class="pizza-spinner" aria-hidden="true"></div>
    <p class="mt-3 mb-0 text-muted fw-semibold">{{ texto }}</p>
  </div>
</template>

<script>
export default {
  name: "LoadingComponent",
  props: {
    texto: { type: String, default: "Carregando..." },
  },
};
</script>

<style scoped>
/* Spinner em formato de pizza: massa, molho e "fatias" girando. */
.pizza-spinner {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 35% 35%, #c8102e 0 6px, transparent 7px),
    radial-gradient(circle at 65% 60%, #c8102e 0 6px, transparent 7px),
    radial-gradient(circle at 40% 70%, #3a7d44 0 4px, transparent 5px),
    conic-gradient(#f6c453 0 80%, transparent 80% 100%);
  border: 6px solid #d9a066;
  animation: girar 1s linear infinite;
}
@keyframes girar {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .pizza-spinner {
    animation-duration: 3s;
  }
}
</style>
