<template>
  <article class="card h-100 pizza-card" :class="{ limitada: limitada }">
    <span v-if="limitada" class="faixa-limitada">
      <i class="bi bi-stars me-1" aria-hidden="true"></i>Edição limitada
    </span>
    <img
      :src="pizza.foto || '/img/placeholder.svg'"
      :alt="`Pizza ${pizza.nome}`"
      class="card-img-top"
      loading="lazy"
      @error="usarPlaceholder"
    />
    <div class="card-body d-flex flex-column text-start">
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <h3 class="h5 mb-0 fw-bold">{{ pizza.nome }}</h3>
        <span class="preco text-nowrap">{{ formatarPreco(pizza.valor) }}</span>
      </div>
      <div class="mb-2">
        <span v-if="pizza.eh_novidade && !limitada" class="badge rounded-pill text-bg-success">
          Novidade
        </span>
        <span v-if="limitada" class="badge rounded-pill badge-limitada">
          Por tempo limitado
        </span>
      </div>
      <p class="card-text text-muted small flex-grow-1">{{ pizza.descricao }}</p>
      <button
        type="button"
        class="btn w-100 mt-2"
        :class="limitada ? 'btn-limitada' : 'btn-tpizza'"
        @click="$emit('selecionar', pizza)"
      >
        <i class="bi bi-plus-circle me-1" aria-hidden="true"></i>Montar pedido
      </button>
    </div>
  </article>
</template>

<script>
import { formatarPreco } from "@/services/api";

export default {
  name: "PizzaCardComponent",
  emits: ["selecionar"],
  props: {
    pizza: { type: Object, required: true },
    limitada: { type: Boolean, default: false },
  },
  methods: {
    formatarPreco,
    usarPlaceholder(evento) {
      evento.target.src = "/img/placeholder.svg";
    },
  },
};
</script>

<style scoped>
.pizza-card {
  border: none;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(31, 26, 23, 0.08);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  position: relative;
}
.pizza-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 24px rgba(31, 26, 23, 0.14);
}
.card-img-top {
  height: 190px;
  object-fit: cover;
  background: var(--tp-massa);
}

/* Destaque visual dos itens "limitado" */
.limitada {
  background: linear-gradient(180deg, #fffaf0, #fff3d6);
  outline: 3px solid #d4a017;
  box-shadow: 0 0 0 6px rgba(212, 160, 23, 0.18), 0 10px 28px rgba(212, 160, 23, 0.3);
}
.faixa-limitada {
  position: absolute;
  top: 14px;
  left: -6px;
  z-index: 1;
  background: linear-gradient(90deg, #b8860b, #f6c453);
  color: var(--tp-carvao);
  font-weight: 800;
  font-size: 0.8rem;
  padding: 6px 14px;
  border-radius: 0 6px 6px 0;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.25);
}
.badge-limitada {
  background: var(--tp-carvao);
  color: var(--tp-queijo);
}
.btn-limitada {
  background: linear-gradient(90deg, #b8860b, #e0a100);
  color: var(--tp-carvao);
  font-weight: 800;
  border: none;
}
.btn-limitada:hover,
.btn-limitada:focus-visible {
  background: #b8860b;
  color: #fff;
}
@media (prefers-reduced-motion: reduce) {
  .pizza-card {
    transition: none;
  }
}
</style>
