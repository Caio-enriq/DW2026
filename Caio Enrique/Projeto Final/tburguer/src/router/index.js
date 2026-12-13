import { createRouter, createWebHistory } from "vue-router";
import MenuView from "@/views/MenuView.vue";
import PedidosView from "@/views/PedidosView.vue";
import ConfiguracaoPedidoView from "@/views/ConfiguracaoPedidoView.vue";

const routes = [
  {
    path: "/",
    alias: "/menu",
    name: "menu",
    component: MenuView,
    meta: { titulo: "Cardápio" },
  },
  {
    path: "/config-pedido",
    name: "config-pedido",
    component: ConfiguracaoPedidoView,
    meta: { titulo: "Monte sua pizza" },
  },
  {
    path: "/pedidos",
    name: "pedidos",
    component: PedidosView,
    meta: { titulo: "Pedidos" },
  },
  // Qualquer rota desconhecida volta para o cardápio.
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.afterEach((to) => {
  document.title = to.meta.titulo ? `${to.meta.titulo} | T-Pizza` : "T-Pizza";
});

export default router;
