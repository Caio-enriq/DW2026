// Armazenamento em arquivo JSON.
//
// - Leituras: o arquivo é lido a cada operação (como o json-server faz),
//   assim alterações manuais no db.json são vistas sem reiniciar a API.
// - Escritas: toda operação de alteração passa por uma fila em memória
//   (cadeia de Promises). Assim, duas requisições simultâneas nunca fazem
//   "ler-modificar-gravar" ao mesmo tempo e uma não apaga a outra.
// - Gravação atômica: o conteúdo vai primeiro para um arquivo temporário e
//   depois é renomeado por cima do original. O rename é atômico no mesmo
//   sistema de arquivos, então um leitor nunca vê um JSON pela metade.
// - Fallback para /tmp: em ambientes serverless (ex.: Vercel) o diretório do
//   projeto é somente leitura e o sistema de arquivos é EFÊMERO. Se o
//   DATA_FILE não puder ser gravado, o banco é copiado para o diretório
//   temporário do sistema e usado de lá. Os dados ali somem quando a
//   instância é reciclada e não são compartilhados entre instâncias, então
//   isso serve para demonstração, não para produção.

const fs = require("fs/promises");
const { constants: FS } = require("fs");
const os = require("os");
const path = require("path");

const ERROS_SOMENTE_LEITURA = new Set(["EROFS", "EACCES", "EPERM"]);

async function existe(arquivo) {
  try {
    await fs.access(arquivo, FS.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function podeGravar(arquivo) {
  try {
    await fs.mkdir(path.dirname(arquivo), { recursive: true });
    if (await existe(arquivo)) {
      await fs.access(arquivo, FS.W_OK);
    }
    await fs.access(path.dirname(arquivo), FS.W_OK);
    return true;
  } catch (erro) {
    if (ERROS_SOMENTE_LEITURA.has(erro.code)) return false;
    throw erro;
  }
}

async function gravarAtomico(arquivo, dados) {
  const temporario = `${arquivo}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temporario, `${JSON.stringify(dados, null, 2)}\n`, "utf8");
  try {
    await fs.rename(temporario, arquivo);
  } catch (erro) {
    await fs.rm(temporario, { force: true });
    throw erro;
  }
}

/**
 * Cria um store ligado a um arquivo JSON.
 * @param {object} opcoes
 * @param {string} opcoes.arquivo   caminho do banco (DATA_FILE)
 * @param {string[]} opcoes.sementes arquivos usados para criar o banco se ele não existir
 */
function criarStore({ arquivo, sementes = [] }) {
  let caminhoAtual = path.resolve(arquivo);
  let inicializacao = null;
  let fila = Promise.resolve();

  async function lerSemente() {
    // O próprio arquivo de dados também serve de semente (caso do fallback
    // para /tmp: copia o db.json que veio no deploy, somente leitura).
    for (const candidato of [caminhoAtual, ...sementes]) {
      if (candidato && (await existe(candidato))) {
        return JSON.parse(await fs.readFile(candidato, "utf8"));
      }
    }
    throw new Error(
      `Nenhum banco encontrado. Procurado em: ${[caminhoAtual, ...sementes].join(", ")}`
    );
  }

  async function inicializar() {
    if (!(await podeGravar(caminhoAtual))) {
      const semente = await lerSemente();
      const nome = `tpizza-${path.basename(caminhoAtual)}`;
      caminhoAtual = path.join(os.tmpdir(), nome);
      console.warn(`[store] DATA_FILE sem permissão de escrita; usando ${caminhoAtual} (efêmero).`);
      if (!(await existe(caminhoAtual))) await gravarAtomico(caminhoAtual, semente);
      return;
    }
    if (!(await existe(caminhoAtual))) {
      const semente = await lerSemente();
      await gravarAtomico(caminhoAtual, semente);
      console.log(`[store] Banco criado em ${caminhoAtual} a partir da semente.`);
    }
  }

  function pronto() {
    if (!inicializacao) {
      inicializacao = inicializar().catch((erro) => {
        inicializacao = null; // permite tentar de novo na próxima requisição
        throw erro;
      });
    }
    return inicializacao;
  }

  /** Lê o banco inteiro (somente leitura). */
  async function ler() {
    await pronto();
    return JSON.parse(await fs.readFile(caminhoAtual, "utf8"));
  }

  /**
   * Executa `alterar(db)` com exclusividade e grava o resultado.
   * Se `alterar` lançar erro, nada é gravado.
   * Retorna o que `alterar` retornar.
   */
  function transacao(alterar) {
    const execucao = fila.then(async () => {
      const db = await ler();
      const resultado = await alterar(db);
      await gravarAtomico(caminhoAtual, db);
      return resultado;
    });
    // A fila segue mesmo se esta operação falhar.
    fila = execucao.catch(() => {});
    return execucao;
  }

  return {
    ler,
    transacao,
    pronto,
    get caminho() {
      return caminhoAtual;
    },
  };
}

module.exports = { criarStore, gravarAtomico };
