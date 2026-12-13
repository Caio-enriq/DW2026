<template>
  <div class="alerta-container" role="region" aria-label="Notificações">
    <transition-group name="toast">
      <alerta-component
        v-for="item in alertas.itens"
        :key="item.id"
        :tipo="item.tipo"
        :titulo="item.titulo"
        :mensagem="item.mensagem"
        :campos="item.campos"
        fechavel
        @fechar="fecharAlerta(item.id)"
      />
    </transition-group>
  </div>
</template>

<script>
import AlertaComponent from "./AlertaComponent.vue";
import { alertas, fecharAlerta } from "@/stores/alertas";

export default {
  name: "AlertaContainer",
  components: { AlertaComponent },
  setup() {
    return { alertas, fecharAlerta };
  },
};
</script>

<style scoped>
.alerta-container {
  position: fixed;
  top: 84px;
  right: 16px;
  z-index: 1080;
  width: min(380px, calc(100vw - 32px));
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active {
    transition: none;
  }
}
</style>
