// Função serverless da Vercel: exporta o app Express sem chamar listen().
//
// Atenção: na Vercel o sistema de arquivos do deploy é somente leitura e o
// /tmp é EFÊMERO (some quando a instância é reciclada e não é compartilhado
// entre instâncias). Como data/db.json não pode ser gravado lá, o store
// detecta isso e passa a usar uma cópia em /tmp (ver src/store.js). Serve
// para demonstração; para dados persistentes use um banco de verdade.

module.exports = require("../src/app");
