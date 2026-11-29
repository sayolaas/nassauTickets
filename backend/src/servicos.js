// SERVIÇOS DA FILA: juntam as regras de negócio com o banco de dados
import { pool, transacao } from './banco.js';
import * as regras from './regras.js';

// Erro "esperado" (regra de negócio). O status vira a resposta HTTP.
export class ErroRegra extends Error {
  constructor(mensagem, status = 409) {
    super(mensagem);
    this.status = status;
  }
}

function exigirExpediente(agora) {
  if (process.env.IGNORAR_EXPEDIENTE !== 'true' && !regras.noExpediente(agora)) {
    throw new ErroRegra('Fora do expediente (7h às 17h)');
  }
}

// CONCORRÊNCIA: "FOR UPDATE" tranca a linha de controle até o fim da transação.
// Se dois atendentes clicarem juntos, o segundo ESPERA o primeiro terminar.
// Assim, os dois nunca recebem a mesma senha.
async function trancarFila(con) {
  const [[controle]] = await con.query('SELECT * FROM controle WHERE id = 1 FOR UPDATE');
  return controle;
}

export function emitirSenha(tipo) {
  if (!regras.TIPOS.includes(tipo)) throw new ErroRegra('Tipo de senha inválido', 400);

  return transacao(async (con) => {
    await trancarFila(con); // evita duas senhas com a mesma sequência
    const agora = new Date(); // hora lida depois de obter o cadeado
    exigirExpediente(agora);
    const hoje = regras.dataISO(agora);

    // A sequência recomeça em 1 a cada dia, separada por tipo
    const [[{ proxima }]] = await con.execute(
      'SELECT COALESCE(MAX(sequencia), 0) + 1 AS proxima FROM senhas WHERE data = ? AND tipo = ?',
      [hoje, tipo],
    );
    const sequencia = Number(proxima);
    if (sequencia > 999) throw new ErroRegra('Limite diário de senhas deste tipo atingido');
    const numero = regras.gerarNumero(agora, tipo, sequencia);

    // No totem, EMITIDA passa imediatamente para AGUARDANDO (já entra na fila)
    await con.execute(
      `INSERT INTO senhas (numero, tipo, data, sequencia, estado, emitida_em)
       VALUES (?, ?, ?, ?, 'AGUARDANDO', ?)`,
      [numero, tipo, hoje, sequencia, regras.dataHora(agora)],
    );
    return { numero, tipo };
  });
}

// Senha que está com o atendente neste momento (se houver)
export async function senhaAtual(usuarioId, con = pool) {
  const [[senha]] = await con.execute(
    `SELECT id, numero, tipo, estado FROM senhas
     WHERE usuario_id = ? AND estado IN ('CHAMADA','CHAMADA_NOVAMENTE','EM_ATENDIMENTO')`,
    [usuarioId],
  );
  return senha ?? null;
}

export function chamarProxima(usuario) {
  return transacao(async (con) => {
    const controle = await trancarFila(con);
    const agora = new Date();
    exigirExpediente(agora);
    const hoje = regras.dataISO(agora);

    if (await senhaAtual(usuario.id, con)) {
      throw new ErroRegra('Finalize a senha atual antes de chamar outra');
    }
    const [[ocupado]] = await con.execute(
      `SELECT id FROM senhas WHERE guiche_id = ?
       AND estado IN ('CHAMADA','CHAMADA_NOVAMENTE','EM_ATENDIMENTO') LIMIT 1`,
      [usuario.guicheId],
    );
    if (ocupado) throw new ErroRegra('Este guichê está ocupado por outro atendimento');

    // Quais filas têm alguém esperando hoje?
    const [filas] = await con.execute(
      "SELECT DISTINCT tipo FROM senhas WHERE data = ? AND estado = 'AGUARDANDO'",
      [hoje],
    );
    // A alternância recomeça a cada dia
    const ultimo = controle.ultima_data === hoje ? controle.ultimo_tipo : null;
    const tipo = regras.escolherTipo(ultimo, filas.map((f) => f.tipo));
    if (!tipo) throw new ErroRegra('Não há senhas aguardando');

    // Dentro do tipo escolhido, vale a ordem de chegada
    const [[senha]] = await con.execute(
      `SELECT id, numero, tipo FROM senhas
       WHERE data = ? AND estado = 'AGUARDANDO' AND tipo = ?
       ORDER BY sequencia LIMIT 1`,
      [hoje, tipo],
    );
    await con.execute(
      `UPDATE senhas SET estado = 'CHAMADA', chamada1_em = ?, usuario_id = ?, guiche_id = ?
       WHERE id = ?`,
      [regras.dataHora(agora), usuario.id, usuario.guicheId, senha.id],
    );
    await con.execute('UPDATE controle SET ultimo_tipo = ?, ultima_data = ? WHERE id = 1', [tipo, hoje]);
    return { ...senha, estado: 'CHAMADA' };
  });
}

// Cada ação do atendente: novo estado e coluna que recebe o horário.
// Os nomes das colunas são fixos aqui no código, nunca vêm do usuário.
const ACOES = {
  'chamar-novamente': ['CHAMADA_NOVAMENTE', 'chamada2_em'],
  iniciar: ['EM_ATENDIMENTO', 'inicio_em'],
  finalizar: ['ATENDIDA', 'fim_em'],
  'nao-compareceu': ['NAO_COMPARECEU', 'fim_em'],
};

export function executarAcao(usuario, acao) {
  if (!Object.hasOwn(ACOES, acao)) throw new ErroRegra('Ação inválida', 400);
  const [novoEstado, coluna] = ACOES[acao];

  return transacao(async (con) => {
    await trancarFila(con); // impede dois cliques simultâneos
    const senha = await senhaAtual(usuario.id, con);
    if (!senha) throw new ErroRegra('Você não tem senha em aberto');
    if (!regras.podeMudar(senha.estado, novoEstado)) {
      throw new ErroRegra(`Ação não permitida no estado ${senha.estado}`);
    }
    await con.execute(
      `UPDATE senhas SET estado = ?, ${coluna} = ? WHERE id = ?`,
      [novoEstado, regras.dataHora(new Date()), senha.id],
    );
    return { ...senha, estado: novoEstado };
  });
}

// FILA (tela do atendente): quantas senhas aguardam hoje em cada tipo.
// Só números: nenhuma informação do cliente é enviada (LGPD).
export async function resumoFila() {
  const [linhas] = await pool.execute(
    `SELECT tipo, COUNT(*) AS total FROM senhas
     WHERE data = ? AND estado = 'AGUARDANDO' GROUP BY tipo`,
    [regras.dataISO(new Date())],
  );
  const resumo = { SP: 0, SE: 0, SG: 0 };
  for (const { tipo, total } of linhas) resumo[tipo] = Number(total);
  return resumo;
}

// PAINEL: somente as 5 últimas CHAMADAS. A próxima senha nunca é enviada.
export async function ultimasChamadas() {
  const [linhas] = await pool.execute(
    `SELECT s.id, s.numero, s.tipo, s.sequencia, g.numero AS guiche,
            s.chamada2_em IS NOT NULL AS ultimaChamada
     FROM senhas s JOIN guiches g ON g.id = s.guiche_id
     WHERE s.data = ? AND s.chamada1_em IS NOT NULL
     ORDER BY COALESCE(s.chamada2_em, s.chamada1_em) DESC LIMIT 5`,
    [regras.dataISO(new Date())],
  );
  return linhas;
}

// Fim do expediente: descarta quem ainda estava esperando.
// Quem já foi chamado ou está em atendimento pode ser concluído.
export async function descartarSobras() {
  const agora = new Date();
  const hoje = regras.dataISO(agora);
  const encerrou = agora.getHours() >= 17 && process.env.IGNORAR_EXPEDIENTE !== 'true';
  await pool.execute(
    `UPDATE senhas SET estado = 'DESCARTADA'
     WHERE estado = 'AGUARDANDO' AND (data < ? OR (data = ? AND ?))`,
    [hoje, hoje, encerrou ? 1 : 0],
  );
}
