# Backend da T-Pizza

API REST escrita à mão (Node 20+ + Express 4) que substitui o `json-server`
(`banco_mock/`). As rotas e os formatos de resposta são os mesmos, então o
frontend só precisa trocar a URL em `VUE_APP_API_BASE_URL`.

## Como rodar

```sh
cd backend
npm install
npm start          # http://localhost:3001
npm run dev        # reinicia ao salvar (node --watch)
npm test           # testes (node:test), usam um banco temporário
```

Ou, na raiz do projeto: `npm run backend`.

No frontend, aponte para a nova API em `.env.development` / `.env.production`:

```dotenv
VUE_APP_API_BASE_URL=http://localhost:3001
```

### Variáveis de ambiente

| Variável    | Padrão                       | Uso                                          |
|-------------|------------------------------|----------------------------------------------|
| `PORT`      | `3001`                       | Porta HTTP                                    |
| `DATA_FILE` | `backend/data/db.json`       | Arquivo JSON usado como banco                 |
| `SEED_FILE` | `banco_mock/db.json`         | Semente usada se o `DATA_FILE` não existir    |

Na primeira execução, se `DATA_FILE` não existir, ele é criado copiando
`banco_mock/db.json`.

## Rotas

| Método | Rota                | Resposta                                               |
|--------|---------------------|--------------------------------------------------------|
| GET    | `/health`           | `{ "status": "ok" }`                                   |
| GET    | `/menu`             | `{ limitado: [...], pizzas: [...] }`                   |
| GET    | `/opcionais`        | `{ adicionais: [...], bebidas: [...] }`                |
| GET    | `/tamanhos`         | lista (também `/tamanhos/:id`)                         |
| GET    | `/bordas`           | lista (também `/bordas/:id`)                           |
| GET    | `/status_pedido`    | lista (também `/status_pedido/:id`)                    |
| GET    | `/pedidos`          | lista de pedidos                                       |
| GET    | `/pedidos/:id`      | pedido ou 404                                          |
| POST   | `/pedidos`          | 201 + pedido criado                                    |
| PUT    | `/pedidos/:id`      | pedido substituído (mesmas regras do POST)            |
| PATCH  | `/pedidos/:id`      | pedido com a alteração parcial                         |
| DELETE | `/pedidos/:id`      | `{}` (igual ao json-server) ou 404                     |

Erros sempre em JSON: `404 { "erro": "..." }` e
`400 { "erro": "Pedido inválido.", "campos": ["nome", ...], "detalhes": [...] }`.

### Regras do pedido (POST/PUT)

- `nome`: texto obrigatório, até 80 caracteres (espaços nas pontas são removidos).
- `pizza`: obrigatório; o `id` precisa existir em `menu.pizzas` ou `menu.limitado`.
- `tamanho` e `borda`: obrigatórios; o `id` precisa existir no catálogo.
- `adicionais` e `bebidas`: listas opcionais; todos os ids precisam existir.
- `statusId`: padrão `1`; precisa existir em `status_pedido`.
- `observacao`: texto opcional (até 500 caracteres).
- `criadoEm`: gerado pelo servidor (ISO 8601) se não for enviado.
- `id`: sempre gerado pelo servidor (maior id + 1).

Os itens podem ser enviados como objeto completo (`{ "id": 1, ... }`) ou só o id.

**O servidor não confia em preços do cliente**: cada item é trocado pela versão
do catálogo e o `valorTotal` é recalculado
(`pizza.valor + tamanho.acrescimo + borda.valor + Σ adicionais + Σ bebidas`).
Qualquer `valorTotal` enviado é ignorado, e campos desconhecidos são descartados.

No PATCH só o que foi enviado é validado; `statusId` precisa existir, o `id`
não pode ser alterado e, se algum item do catálogo mudar, o total é recalculado.

## Decisões de projeto

- **Estrutura**: `src/app.js` monta o Express e exporta o `app` sem `listen`;
  `src/server.js` sobe o servidor local; `api/index.js` reaproveita o mesmo
  `app` como função serverless. Rotas em `src/routes/`, regras em
  `src/validators.js`, persistência em `src/store.js`.
- **Persistência em arquivo JSON**, como o json-server, para manter o projeto
  simples. O arquivo é relido a cada requisição, então edições manuais no
  `db.json` aparecem sem reiniciar.
- **Gravação atômica**: escreve num `.tmp` e renomeia por cima; o arquivo
  nunca fica pela metade, mesmo se o processo cair no meio da gravação.
- **Fila de escrita**: as operações de alteração são enfileiradas
  (cadeia de Promises), então requisições simultâneas não sobrescrevem uma à
  outra nem geram ids repetidos (há teste com 40 POSTs em paralelo).
- **Dependências mínimas**: só `express` e `cors`. Os testes usam `node:test`
  e o `fetch` nativo contra uma porta efêmera.

## Deploy na Vercel

Configure o projeto na Vercel com **Root Directory = `backend`**. O
`vercel.json` redireciona todas as rotas para `api/index.js` e inclui
`data/db.json` no pacote (por isso ele deve estar versionado).

Atenção: na Vercel o sistema de arquivos é somente leitura e o `/tmp` é
**efêmero**. Quando o `DATA_FILE` não pode ser gravado, a API copia o banco
para o diretório temporário e trabalha nessa cópia: os pedidos novos somem
quando a instância é reciclada e não são compartilhados entre instâncias.
Serve para demonstração; para persistência real, troque o `store.js` por um
banco de dados.
