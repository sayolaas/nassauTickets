// RELATÓRIOS diário (AAAA-MM-DD) e mensal (AAAA-MM)
import { pool } from './banco.js';
import { ErroRegra } from './servicos.js';

export async function gerarRelatorio(periodo = '') {
  if (!/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/.test(periodo)) {
    throw new ErroRegra('Informe o período como AAAA-MM-DD ou AAAA-MM', 400);
  }
  const filtro = `${periodo}%`; // "2026-11%" pega o mês inteiro
  const consultar = async (sql) => (await pool.execute(sql, [filtro]))[0];

  return {
    // Emitidas e atendidas por prioridade
    porTipo: await consultar(
      `SELECT tipo, COUNT(*) AS emitidas, SUM(estado = 'ATENDIDA') AS atendidas
       FROM senhas WHERE data LIKE ? GROUP BY tipo`),

    // Total geral
    geral: await consultar(
      `SELECT COUNT(*) AS emitidas, COALESCE(SUM(estado = 'ATENDIDA'), 0) AS atendidas
       FROM senhas WHERE data LIKE ?`),

    // Se não foi atendida, data do atendimento e guichê ficam em branco
    detalhado: await consultar(
      `SELECT s.numero, s.tipo, s.emitida_em,
              IF(s.estado = 'ATENDIDA', s.inicio_em, NULL) AS atendida_em,
              IF(s.estado = 'ATENDIDA', g.numero, NULL) AS guiche
       FROM senhas s LEFT JOIN guiches g ON g.id = s.guiche_id
       WHERE s.data LIKE ? ORDER BY s.emitida_em`),

    // TM real, medido entre o início e o fim do atendimento
    tempoMedio: await consultar(
      `SELECT tipo, ROUND(AVG(TIMESTAMPDIFF(SECOND, inicio_em, fim_em)) / 60, 1) AS tm_minutos
       FROM senhas WHERE data LIKE ? AND estado = 'ATENDIDA' GROUP BY tipo`),

    // Proposta de desempenho: volume, espera e duração por atendente
    desempenho: await consultar(
      `SELECT u.nome AS atendente, COUNT(*) AS atendimentos,
              ROUND(AVG(TIMESTAMPDIFF(SECOND, s.emitida_em, s.chamada1_em)) / 60, 1) AS espera_min,
              ROUND(AVG(TIMESTAMPDIFF(SECOND, s.inicio_em, s.fim_em)) / 60, 1) AS duracao_min
       FROM senhas s JOIN usuarios u ON u.id = s.usuario_id
       WHERE s.data LIKE ? AND s.estado = 'ATENDIDA' GROUP BY u.id, u.nome`),

    // Auditoria. Em "não compareceu" não houve fim de atendimento.
    auditoria: await consultar(
      `SELECT u.nome AS atendente, g.numero AS guiche, s.numero AS senha, s.estado,
              s.chamada1_em, s.chamada2_em, s.inicio_em,
              IF(s.estado = 'ATENDIDA', s.fim_em, NULL) AS finalizado_em
       FROM senhas s
       JOIN usuarios u ON u.id = s.usuario_id
       JOIN guiches g ON g.id = s.guiche_id
       WHERE s.data LIKE ? ORDER BY s.chamada1_em`),
  };
}
