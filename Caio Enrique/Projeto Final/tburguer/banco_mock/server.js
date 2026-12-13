const app = require("./app");

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`API mock da T-Pizza (json-server) rodando em http://localhost:${PORT}`);
});
