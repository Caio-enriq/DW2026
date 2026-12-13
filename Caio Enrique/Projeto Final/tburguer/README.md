# T-Pizza 🍕

Projeto Final (N2) da disciplina de Desenvolvimento Web. O ponto de partida foi o
**T-Burguer** construído em sala; ele foi transformado na **T-Pizza**, uma pizzaria
de forno a lenha onde o cliente escolhe a pizza, monta o pedido (tamanho, borda,
adicionais, bebidas e observações) e acompanha o status.

## Links

| O quê | Endereço |
|---|---|
| Site publicado (Vercel) | https://tpizza-pink.vercel.app |
| API mock (json-server) | https://tpizza-json-server.vercel.app (ex.: [`/menu`](https://tpizza-json-server.vercel.app/menu)) |
| Backend próprio (Express) — usado pelo site | https://tpizza-api.vercel.app (ex.: [`/health`](https://tpizza-api.vercel.app/health)) |

> **Limitação conhecida da hospedagem gratuita:** as duas APIs gravam os pedidos em
> arquivo JSON. Na Vercel cada instância serverless tem seu próprio `/tmp`
> temporário, então um pedido criado numa instância pode não aparecer (ou não poder
> ser alterado) se a requisição seguinte cair em outra. Localmente
> (`npm run bancojson` / `npm run backend`) tudo persiste normalmente. A correção
> definitiva é trocar o arquivo por um banco gerenciado (ex.: PostgreSQL), descrita
> em "Escolhas técnicas".

## Como rodar localmente

```sh
npm install

# Terminal 1 — API mock (json-server) em http://localhost:3000
npm run bancojson

# Terminal 2 — frontend em http://localhost:8080
npm run serve
```

Para usar o **backend próprio** no lugar do json-server:

```sh
cd backend && npm install && cd ..
npm run backend          # http://localhost:3001
```

e troque a URL em `.env.development` para `VUE_APP_API_BASE_URL=http://localhost:3001`
(reinicie o `npm run serve` depois de mudar o arquivo).

## O que foi feito (item a item do enunciado)

### 1 — Troca de tema: hambúrguer ➜ pizzaria

- **Visual e cores:** nova identidade (vermelho tomate, verde manjericão, creme da
  massa, amarelo queijo e carvão do forno) definida em variáveis CSS no `App.vue`
  (`--tp-*`), usadas por todos os componentes.
- **Imagens:** as pizzas e o banner usam **fotos reais do Unsplash** (licença
  gratuita, uso comercial permitido; créditos no fim deste README). Seguindo as
  regras do Unsplash, as fotos são carregadas direto do CDN deles
  (`images.unsplash.com`), já no tamanho usado na tela (`w=800`, `auto=format`).
  Logo, favicon, adicionais e bebidas são ilustrações SVG próprias (foto de bebida
  mostraria marcas registradas), geradas por `scripts/gerar-ilustracoes.py` — o
  build da Vercel roda esse script antes do `npm run build`. Se uma foto não
  carregar, o card mostra uma imagem substituta local. SVG é leve, nítido em qualquer tela e não
  depende de imagens de terceiros (as fotos antigas vinham de um CDN externo).
- **Campos:** "ponto da carne" virou **tamanho** e **borda**; "complementos" viraram
  **adicionais**; foi incluído o campo **observações** e o **valor total** do pedido,
  calculado em tempo real.
- **Banco/API (`banco_mock/db.json`):** novas coleções `tamanhos`, `bordas`,
  `opcionais.adicionais`, `menu.pizzas`, `menu.limitado` e novos status
  ("Pedido recebido", "No forno", "Saiu para entrega", "Entregue", "Cancelado").

### 1.2 — Itens "limitado" com destaque

Os itens de `menu.limitado` aparecem numa seção própria, **"Edições limitadas"**, no
topo do cardápio: borda dourada com brilho, faixa "Edição limitada", selo "Por tempo
limitado" e botão dourado. O destaque continua na tela de montagem do pedido.

### 2 — Usabilidade

| Item | Como foi resolvido |
|---|---|
| 2.1 Loading nas requisições | Toda chamada HTTP passa por `src/services/api.js`, que liga um contador global (`src/stores/loading.js`). Ele alimenta uma **barra de progresso** abaixo do menu. Cada tela também mostra o `LoadingComponent` (um spinner de pizza) enquanto carrega, e o botão "Confirmar pedido" mostra "Enviando pedido...". |
| 2.2 Alerta dinâmico | `AlertaComponent.vue` com 4 tipos — **sucesso, erro, aviso e info** — cada um com cor, ícone, título e papel de acessibilidade próprios. É usado dentro das páginas e também como notificação flutuante (`AlertaContainer.vue` + `src/stores/alertas.js`). |
| 2.3 Campos obrigatórios | Alerta **info** fixo no formulário explicando que os campos com `*` são obrigatórios; ao tentar enviar sem preencher, aparece um alerta **aviso** listando exatamente o que falta e os campos ficam destacados em vermelho. |
| 2.4 Notificar criar/modificar/excluir | Notificações de sucesso ao criar, mudar status e excluir pedido; notificações de erro quando a API falha. A exclusão pede confirmação antes. |
| 2.5 Redirecionar após criar | Depois do `POST` bem-sucedido a aplicação vai para `/pedidos`, onde o pedido novo aparece no topo. |

Outras melhorias: botão "Tentar novamente" quando a API está fora do ar, preços em
formato brasileiro (R$), rota inválida volta para o cardápio, título da aba por página,
layout responsivo e o pedido passa só o **id** da pizza pela URL (antes ia o objeto
inteiro em JSON, o que permitia alterar o preço pela barra de endereço).

### 3 — Publicação

- **Frontend (Vercel):** `vercel.json` na raiz faz o build (`npm run build`, saída
  `dist`) e redireciona todas as rotas para `index.html` (necessário porque o Vue Router
  usa o modo history). A URL da API é lida de `VUE_APP_API_BASE_URL`: **antes do deploy**, cadastre-a
  nas variáveis de ambiente do projeto na Vercel (escopo Production) com a URL
  **https** da API — variáveis do ambiente têm prioridade sobre `.env.production`.
- **3.1 API mock (json-server):** `banco_mock/` virou um pacote publicável sozinho
  (`package.json`, `app.js`, `vercel.json` com o preset Express). Na Vercel, crie um
  projeto com **Root Directory = `banco_mock`**. Como o disco da Vercel é somente leitura, o
  banco é copiado para `/tmp` — as alterações valem enquanto a instância estiver ativa e
  voltam ao estado inicial depois. Como cada instância serverless tem o seu próprio
  `/tmp`, pedidos recém-criados podem não aparecer se a requisição seguinte cair em
  outra instância. Para uma API com dados persistentes, o mesmo pacote roda no Render
  (ou Railway) com `npm start`, sem alterações.

### 4 — README

Este arquivo: o que foi feito, por que cada escolha técnica e os links publicados.

### 5 — Desafio: backend próprio (`backend/`)

API REST em **Node + Express** que substitui o json-server com as mesmas rotas e
formatos de resposta (o frontend só troca a URL). Detalhes em
[`backend/README.md`](backend/README.md). Diferenças importantes em relação ao mock:

- **Validação no servidor:** pedido sem nome, pizza, tamanho ou borda, ou com itens que
  não existem no catálogo, recebe `400` com a lista de campos com problema — e o
  frontend mostra essa lista no alerta de aviso.
- **Preço calculado no servidor:** o `valorTotal` é recalculado a partir do catálogo;
  o valor enviado pelo navegador é ignorado. Num mock isso não importa, numa loja real
  sim.
- **Gravação segura:** escrita em arquivo temporário + renomear, com uma fila para
  requisições simultâneas não corromperem o JSON.
- **Testes automatizados:** 32 testes com `node:test` (um deles é pulado quando roda como root) (`cd backend && npm test`).

## Escolhas técnicas (e por quê)

- **Manter Vue 3 + Options API + Bootstrap via CDN:** é a base vista em sala e o
  enunciado proíbe recomeçar do zero; o foco ficou em evoluir o que existia.
- **`fetch` com um serviço único (`services/api.js`) em vez de Axios:** o projeto já
  usava `fetch`; centralizar resolveu loading, timeout (15 s) e mensagens de erro num
  lugar só, sem nova dependência.
- **Stores com `reactive()` em vez de Pinia/Vuex:** o estado global é pequeno
  (loading e notificações). Dois arquivos de poucas linhas resolvem sem acrescentar
  biblioteca.
- **Contador de requisições no loading:** com um simples verdadeiro/falso, a primeira
  requisição que terminasse apagaria o loading enquanto outras ainda estavam pendentes.
- **Banco em arquivo JSON no backend próprio:** mantém o mesmo formato do json-server
  (o banco pode ser trocado sem migração). Para produção de verdade, o próximo passo
  seria um banco como PostgreSQL, porque o disco de plataformas serverless é
  temporário.

## Estrutura

```
├── backend/            # desafio: API própria (Express) + testes
├── banco_mock/         # API mock com json-server (publicável na Vercel)
├── public/img/         # logo, banner e ilustrações SVG
├── src/
│   ├── components/     # NavBar, Banner, PizzaCard, Pedido, Alerta, AlertaContainer, Loading
│   ├── config/api.js   # lê VUE_APP_API_BASE_URL
│   ├── services/api.js # fetch centralizado (loading, timeout, erros)
│   ├── stores/         # loading global e fila de notificações
│   ├── router/
│   └── views/          # Menu, ConfiguracaoPedido, Pedidos
└── vercel.json         # deploy do frontend
```

## Transparência sobre uso de IA

Seguindo as diretrizes de avaliação da disciplina: este projeto partiu do
T-Burguer desenvolvido em sala e foi finalizado com apoio de um assistente de IA
(Claude, da Anthropic). A IA foi usada para: propor e implementar a troca de tema,
os componentes de alerta/loading, o backend Express com testes, as ilustrações SVG,
a configuração de deploy na Vercel e a revisão do código contra o enunciado. As
decisões de produto (tema, publicação, entrega) e a validação final foram minhas.

## Créditos das fotos (Unsplash)

| Item | Fotógrafo(a) | Foto |
|---|---|---|
| Margherita | Benjamin Jauregui | https://unsplash.com/photos/BFDriRe48wg |
| Calabresa | Farhad Ibrahimzade | https://unsplash.com/photos/dFE0FNVd4k0 |
| Portuguesa | amirali mirhashemian | https://unsplash.com/photos/Br1EvB6r5tw |
| Quatro Queijos | Artem Mihailov | https://unsplash.com/photos/7wM-Ad3p56E |
| Frango com Catupiry | Ryan Concepcion | https://unsplash.com/photos/I3_z3BZODfo |
| Pepperoni | Fernando Andrade | https://unsplash.com/photos/_P76trHTWDE |
| Vegetariana | Laure Noverraz | https://unsplash.com/photos/jsZKLRi7toU |
| Chocolate com Confeitos | Aldward Castillo | https://unsplash.com/photos/uD7CVpD2cvs |
| Trufada da Casa | engin akyurt | https://unsplash.com/photos/QI32uJ52aOo |
| Burrata & Parma | NHATHUY DUONG | https://unsplash.com/photos/7qE7PZMA09I |
| Banner (forno a lenha) | Fabrizio Pullara | https://unsplash.com/photos/vHRFraV4U00 |
