# tburguer

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### API mock
Em outro terminal, execute:
```sh
npm run bancojson
```

### Configuração por ambiente

O Vue CLI usa `.env.development` com `npm run serve` e `.env.production`
com `npm run build`. Ambos definem a URL da API:

```dotenv
VUE_APP_API_BASE_URL=http://localhost:3000
```

Todas as chamadas da aplicação usam essa variável. Após alterar o arquivo de
desenvolvimento, reinicie `npm run serve`. Em produção, configure a URL pública
da API em `.env.production` e gere o build novamente; o valor fica incorporado
aos arquivos gerados. A configuração atual mantém o mock local nos dois modos.

Essa variável é pública no frontend e não deve conter senhas ou tokens.

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).
