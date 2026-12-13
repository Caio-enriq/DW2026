<template>
  <div class="text-start">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <h1 class="h3 titulo-secao mb-0">Pedidos</h1>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="carregando" @click="consultarPedidos">
          <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Atualizar
        </button>
        <router-link to="/" class="btn btn-tpizza btn-sm">
          <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Novo pedido
        </router-link>
      </div>
    </div>

    <loading-component v-if="carregando && !listaPedidos.length" texto="Buscando os pedidos..." />

    <alerta-component v-else-if="erroConsulta" tipo="erro" titulo="Não foi possível carregar os pedidos" :mensagem="erroConsulta">
      <button type="button" class="btn btn-outline-danger btn-sm mt-2" @click="consultarPedidos">
        Tentar novamente
      </button>
    </alerta-component>

    <alerta-component v-else-if="!listaPedidos.length" tipo="info" titulo="Nenhum pedido ainda"
      mensagem="Escolha uma pizza no cardápio para fazer o primeiro pedido." />

    <div v-else class="table-responsive tabela-card">
      <table class="table table-hover align-middle mb-0">
        <caption class="visually-hidden">Lista de pedidos realizados</caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Cliente</th>
            <th scope="col">Pizza</th>
            <th scope="col">Tamanho / Borda</th>
            <th scope="col">Adicionais e bebidas</th>
            <th scope="col">Total</th>
            <th scope="col">Status</th>
            <th scope="col"><span class="visually-hidden">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pedido in listaPedidos" :key="pedido.id">
            <th scope="row">{{ pedido.id }}</th>
            <td>
              <span class="fw-semibold">{{ pedido.nome }}</span>
              <small v-if="pedido.criadoEm" class="d-block text-muted">{{ formatarData(pedido.criadoEm) }}</small>
            </td>
            <td>
              {{ pedido.pizza ? pedido.pizza.nome : "Não informado" }}
              <small v-if="pedido.observacao" class="d-block text-muted fst-italic">“{{ pedido.observacao }}”</small>
            </td>
            <td>
              <small class="d-block">{{ pedido.tamanho ? pedido.tamanho.descricao : "—" }}</small>
              <small class="d-block text-muted">{{ pedido.borda ? pedido.borda.descricao : "—" }}</small>
            </td>
            <td>
              <span v-for="(adicional, index) in pedido.adicionais || []" :key="`adicional-${index}`"
                class="badge bg-light text-dark border me-1 mb-1">{{ adicional.nome }}</span>
              <span v-for="(bebida, index) in pedido.bebidas || []" :key="`bebida-${index}`"
                class="badge badge-bebida me-1 mb-1">{{ bebida.nome }}</span>
              <span v-if="!(pedido.adicionais || []).length && !(pedido.bebidas || []).length" class="text-muted small">—</span>
            </td>
            <td class="preco text-nowrap">{{ formatarPreco(pedido.valorTotal) }}</td>
            <td>
              <select
                class="form-select form-select-sm status-select"
                :aria-label="`Status do pedido ${pedido.id}`"
                :disabled="emAndamento(pedido.id)"
                :value="Number(pedido.statusId)"
                @change="atualizarStatus(pedido, $event)"
              >
                <option v-for="status in listaStatus" :key="status.id" :value="status.id">
                  {{ status.descricao }}
                </option>
              </select>
            </td>
            <td class="text-nowrap">
              <template v-if="confirmandoExclusao === pedido.id">
                <button type="button" class="btn btn-danger btn-sm me-1" :disabled="emAndamento(pedido.id)"
                  :aria-label="`Confirmar exclusão do pedido ${pedido.id}`" @click="deletar(pedido)">Confirmar</button>
                <button type="button" class="btn btn-outline-secondary btn-sm"
                  :aria-label="`Cancelar exclusão do pedido ${pedido.id}`" @click="confirmandoExclusao = null">
                  Cancelar
                </button>
              </template>
              <button v-else type="button" class="btn btn-outline-danger btn-sm" :disabled="emAndamento(pedido.id)"
                :aria-label="`Excluir pedido ${pedido.id}`" @click="confirmandoExclusao = pedido.id">
                <i class="bi bi-trash" aria-hidden="true"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { api, formatarPreco } from "@/services/api";
import { notificarSucesso, notificarErro } from "@/stores/alertas";
import AlertaComponent from "@/components/AlertaComponent.vue";
import LoadingComponent from "@/components/LoadingComponent.vue";

export default {
  name: "PedidosView",
  components: { AlertaComponent, LoadingComponent },
  data() {
    return {
      listaPedidos: [],
      listaStatus: [],
      carregando: false,
      erroConsulta: "",
      pedidosEmAndamento: [],
      confirmandoExclusao: null,
    };
  },
  methods: {
    formatarPreco,
    formatarData(iso) {
      const data = new Date(iso);
      return Number.isNaN(data.getTime())
        ? ""
        : data.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    },
    emAndamento(id) {
      return this.pedidosEmAndamento.includes(id);
    },
    descricaoStatus(id) {
      const status = this.listaStatus.find((s) => s.id === Number(id));
      return status ? status.descricao : "—";
    },
    async consultarPedidos() {
      if (this.carregando) return;
      this.carregando = true;
      this.erroConsulta = "";
      try {
        const [pedidos, status] = await Promise.all([api.get("/pedidos"), api.get("/status_pedido")]);
        if (!Array.isArray(pedidos) || !Array.isArray(status)) {
          throw new Error("A API retornou os pedidos em formato inválido.");
        }
        // Pedidos mais recentes primeiro.
        this.listaPedidos = [...pedidos].sort((a, b) => Number(b.id) - Number(a.id));
        this.listaStatus = status;
      } catch (erro) {
        this.erroConsulta = erro.message;
      } finally {
        this.carregando = false;
      }
    },
    async atualizarStatus(pedido, evento) {
      const select = evento.target;
      const statusId = Number(select.value);
      if (this.emAndamento(pedido.id) || statusId === Number(pedido.statusId)) return;

      this.pedidosEmAndamento.push(pedido.id);
      try {
        const salvo = await api.patch(`/pedidos/${pedido.id}`, { statusId });
        pedido.statusId = salvo && salvo.statusId !== undefined ? salvo.statusId : statusId;
        notificarSucesso(
          `Pedido #${pedido.id} agora está como “${this.descricaoStatus(pedido.statusId)}”.`,
          "Pedido atualizado"
        );
      } catch (erro) {
        select.value = pedido.statusId;
        notificarErro(erro.message, `Não foi possível atualizar o pedido #${pedido.id}`);
      } finally {
        this.pedidosEmAndamento = this.pedidosEmAndamento.filter((id) => id !== pedido.id);
      }
    },
    async deletar(pedido) {
      if (this.emAndamento(pedido.id)) return;
      this.pedidosEmAndamento.push(pedido.id);
      try {
        await api.delete(`/pedidos/${pedido.id}`);
        this.listaPedidos = this.listaPedidos.filter((p) => p.id !== pedido.id);
        notificarSucesso(`O pedido #${pedido.id} de ${pedido.nome} foi excluído.`, "Pedido excluído");
      } catch (erro) {
        notificarErro(erro.message, `Não foi possível excluir o pedido #${pedido.id}`);
      } finally {
        this.confirmandoExclusao = null;
        this.pedidosEmAndamento = this.pedidosEmAndamento.filter((id) => id !== pedido.id);
      }
    },
  },
  mounted() {
    this.consultarPedidos();
  },
};
</script>

<style scoped>
.tabela-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(31, 26, 23, 0.08);
}
thead th {
  background: var(--tp-carvao);
  color: var(--tp-massa);
  white-space: nowrap;
}
.status-select {
  min-width: 170px;
}
.badge-bebida {
  background: #e9f2fb;
  color: #1c4573;
  border: 1px solid #b9d3ee;
}
</style>
