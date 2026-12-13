<template>
  <div
    class="alerta d-flex gap-3 align-items-start text-start"
    :class="`alerta-${config.classe}`"
    :role="tipo === 'erro' || tipo === 'aviso' ? 'alert' : 'status'"
    :aria-live="tipo === 'erro' ? 'assertive' : 'polite'"
  >
    <i class="bi fs-4 lh-1 alerta-icone" :class="config.icone" aria-hidden="true"></i>
    <div class="flex-grow-1">
      <p class="fw-bold mb-1">{{ titulo || config.titulo }}</p>
      <p v-if="mensagem" class="mb-0">{{ mensagem }}</p>
      <ul v-if="campos && campos.length" class="mb-0 mt-1 ps-3">
        <li v-for="campo in campos" :key="campo">{{ campo }}</li>
      </ul>
      <slot />
    </div>
    <button
      v-if="fechavel"
      type="button"
      class="btn-close"
      aria-label="Fechar alerta"
      @click="$emit('fechar')"
    ></button>
  </div>
</template>

<script>
// Cada tipo tem cor, ícone e título próprios, para o usuário
// distinguir de relance um erro de um aviso ou de uma informação.
const TIPOS = {
  sucesso: { classe: "sucesso", icone: "bi-check-circle-fill", titulo: "Sucesso" },
  erro: { classe: "erro", icone: "bi-x-octagon-fill", titulo: "Erro" },
  aviso: { classe: "aviso", icone: "bi-exclamation-triangle-fill", titulo: "Atenção" },
  info: { classe: "info", icone: "bi-info-circle-fill", titulo: "Informação" },
};

export default {
  name: "AlertaComponent",
  emits: ["fechar"],
  props: {
    tipo: {
      type: String,
      default: "info",
      validator: (valor) => Object.keys(TIPOS).includes(valor),
    },
    titulo: { type: String, default: "" },
    mensagem: { type: String, default: "" },
    campos: { type: Array, default: () => [] },
    fechavel: { type: Boolean, default: false },
  },
  computed: {
    config() {
      return TIPOS[this.tipo] || TIPOS.info;
    },
  },
};
</script>

<style scoped>
.alerta {
  border-radius: 12px;
  padding: 14px 16px;
  border: 1px solid transparent;
  border-left-width: 6px;
  box-shadow: 0 6px 20px rgba(31, 26, 23, 0.12);
}
.alerta-sucesso {
  background: #e8f5ee;
  border-color: #2e8b57;
  color: #1d5c3a;
}
.alerta-erro {
  background: #fdecee;
  border-color: #c8102e;
  color: #7d0a1d;
}
.alerta-aviso {
  background: #fff6dd;
  border-color: #e0a100;
  color: #6b4d00;
}
.alerta-info {
  background: #e9f2fb;
  border-color: #2f6fb3;
  color: #1c4573;
}
</style>
