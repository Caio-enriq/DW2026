// Ponto de entrada alternativo (função serverless) para quem preferir
// publicar o mock como função em /api. Na Vercel, o preset Express/Node
// já detecta o app.js automaticamente.
module.exports = require("../app");
