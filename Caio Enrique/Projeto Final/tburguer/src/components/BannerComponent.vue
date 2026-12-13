<template>
  <section class="banner" :style="{ backgroundImage: fundo }" aria-label="Destaque da pizzaria">
    <div class="container text-end py-5">
      <p class="text-uppercase fw-semibold mb-1 banner-tag">Forno a lenha • desde 2026</p>
      <h1 class="display-5 fw-bold mb-2">Pizza de verdade, assada na lenha</h1>
      <p class="lead mb-0">Massa de fermentação natural e ingredientes frescos.</p>
    </div>
  </section>
</template>

<script>
export default {
  name: "BannerComponent",
  computed: {
    // Foto de Fabrizio Pullara (Unsplash). A ilustração local fica como
    // segunda camada: se a foto não carregar, o banner continua bonito.
    fundo() {
      const foto =
        "https://images.unsplash.com/photo-1622880833523-7cf1c0bd4296?w=1600&h=600&fit=crop&q=75&auto=format";
      return `linear-gradient(90deg, rgba(31, 26, 23, 0.1) 25%, rgba(31, 26, 23, 0.88) 65%), url(${foto}), url(${process.env.BASE_URL}img/banner.svg)`;
    },
  },
};
</script>

<style scoped>
.banner {
  background-color: var(--tp-carvao);
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  color: var(--tp-massa);
  min-height: 260px;
  display: flex;
  align-items: center;
}
.banner h1 {
  color: var(--tp-queijo);
}
.banner-tag {
  color: var(--tp-vermelho-claro);
  letter-spacing: 0.08em;
  font-size: 0.85rem;
}
</style>
