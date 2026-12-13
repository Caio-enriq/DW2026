import { reactive, readonly } from "vue";

// Contador global de requisições em andamento.
// Um contador (e não um booleano) evita que uma requisição rápida
// "desligue" o loading enquanto outra ainda está pendente.
const estado = reactive({ pendentes: 0 });

export const loading = readonly(estado);

export function iniciarLoading() {
  estado.pendentes += 1;
}

export function finalizarLoading() {
  estado.pendentes = Math.max(0, estado.pendentes - 1);
}
