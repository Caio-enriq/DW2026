<template>
  <div class="container py-4">
    <h1 class="h3 mb-4">Pedidos</h1>

    <p v-if="erroAtualizacao" class="text-danger" role="alert">
      {{ erroAtualizacao }}
    </p>

    <p v-if="carregando" role="status">Carregando pedidos...</p>

    <div v-else-if="erroConsulta" class="alert alert-danger" role="alert">
      <p class="mb-2">{{ erroConsulta }}</p>
      <button
        type="button"
        class="btn btn-outline-danger btn-sm"
        @click="consultarPedidos"
      >
        Tentar novamente
      </button>
    </div>

    <div v-else class="table-responsive">
      <table class="table table-hover align-middle">
        <thead class="table-dark">
          <tr>
            <th scope="col">#</th>
            <th scope="col">Cliente</th>
            <th scope="col">Hambúrguer</th>
            <th scope="col">Ponto</th>
            <th scope="col">Adicionais</th>
            <th scope="col">Status</th>
            <th scope="col">Ação</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pedido in listaPedidosRealizados" :key="pedido.id">
            <th scope="row">{{ pedido.id }}</th>
            <td>{{ pedido.nome }}</td>
            <td>{{ pedido.burguer ? pedido.burguer.nome : "Não informado" }}</td>
            <td>{{ pedido.ponto ? pedido.ponto.descricao : "Não informado" }}</td>
            <td>
              <span
                v-for="(complemento, index) in pedido.complemento"
                :key="`complemento-${index}`"
                class="badge bg-light text-dark border me-1"
              >{{ complemento.nome }}</span>
              <span
                v-for="(bebida, index) in pedido.bebidas"
                :key="`bebida-${index}`"
                class="badge bg-info text-dark border me-1"
              >{{ bebida.nome }}</span>
            </td>
            <td>
              <select
                class="form-select form-select-sm status-select"
                aria-label="Status do pedido"
                :disabled="pedidosAtualizando.includes(pedido.id)"
                @change="atualizarStatus(pedido, $event)"
              >
                <option
                  v-for="status in listaStatus"
                  :key="status.id"
                  :value="status.id"
                  :selected="Number(pedido.statusId) === Number(status.id)"
                >
                  {{ status.descricao }}
                </option>
              </select>
            </td>
            <td>
              <button
                type="button"
                class="btn btn-danger btn-sm"
                :disabled="pedidosAtualizando.includes(pedido.id)"
                @click="deletar(pedido.id)"
              >
                Excluir
              </button>
            </td>
          </tr>
          <tr v-if="!listaPedidosRealizados.length">
            <td colspan="7" class="text-muted">Nenhum pedido realizado.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { API_BASE_URL } from "@/config/api";

export default {
  name: "PedidosView",
  data() {
    return {
      listaPedidosRealizados: [],
      listaStatus: [],
      carregando: false,
      erroConsulta: "",
      erroAtualizacao: "",
      pedidosAtualizando: [],
    };
  },
  methods: {
    async deletar(id) {
      if (this.pedidosAtualizando.includes(id)) return;

      this.erroAtualizacao = "";
      this.pedidosAtualizando.push(id);

      try {
        const response = await fetch(`${API_BASE_URL}/pedidos/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) throw new Error("Falha ao excluir o pedido.");

        this.listaPedidosRealizados = this.listaPedidosRealizados.filter(
          (pedido) => pedido.id !== id
        );
        console.log("Pedido deletado");
      } catch {
        this.erroAtualizacao = "Não foi possível excluir o pedido. Tente novamente.";
      } finally {
        this.pedidosAtualizando = this.pedidosAtualizando.filter(
          (pedidoId) => pedidoId !== id
        );
      }
    },
    async atualizarStatus(pedido, evento) {
      const select = evento.target;
      const statusId = Number(select.value);
      if (this.pedidosAtualizando.includes(pedido.id)) return;

      this.erroAtualizacao = "";
      if (!this.listaStatus.some((status) => status.id === statusId)) {
        select.value = pedido.statusId;
        return;
      }

      this.pedidosAtualizando.push(pedido.id);

      try {
        const response = await fetch(`${API_BASE_URL}/pedidos/${pedido.id}`, {
          method: "PATCH",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ statusId }),
        });

        if (!response.ok) throw new Error("Falha ao atualizar o status.");
        const pedidoSalvo = await response.json();
        pedido.statusId = pedidoSalvo.statusId;
      } catch {
        select.value = pedido.statusId;
        this.erroAtualizacao = "Não foi possível atualizar o status. Tente novamente.";
      } finally {
        this.pedidosAtualizando = this.pedidosAtualizando.filter(
          (id) => id !== pedido.id
        );
      }
    },
    async consultarPedidos() {
      if (this.carregando) return;

      this.carregando = true;
      this.erroConsulta = "";

      try {
        const respostas = await Promise.all([
          fetch(`${API_BASE_URL}/pedidos`, { cache: "no-store" }),
          fetch(`${API_BASE_URL}/status_pedido`, { cache: "no-store" }),
        ]);

        if (respostas.some((resposta) => !resposta.ok)) {
          throw new Error("Falha ao consultar os pedidos.");
        }

        const [pedidos, status] = await Promise.all(
          respostas.map((resposta) => resposta.json())
        );

        if (!Array.isArray(pedidos) || !Array.isArray(status)) {
          throw new Error("Formato de resposta inválido.");
        }

        this.listaPedidosRealizados = pedidos;
        this.listaStatus = status;
      } catch {
        this.erroConsulta =
          "Não foi possível carregar os pedidos. Verifique se a API está funcionando e tente novamente.";
      } finally {
        this.carregando = false;
      }
    },
  },
  mounted() {
    this.consultarPedidos();
  },
};
</script>

<style scoped>
.status-select {
  width: auto;
  min-width: 200px;
}
</style>
