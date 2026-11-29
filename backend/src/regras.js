// REGRAS DE NEGÓCIO
// Funções "puras": não acessam banco nem internet, por isso são fáceis de testar.

export const TIPOS = ['SP', 'SE', 'SG'];

// Máquina de estados: para cada estado, quais são os próximos permitidos.
export const TRANSICOES = {
  EMITIDA: ['AGUARDANDO'],
  AGUARDANDO: ['CHAMADA', 'DESCARTADA'],
  CHAMADA: ['CHAMADA_NOVAMENTE', 'EM_ATENDIMENTO'],
  CHAMADA_NOVAMENTE: ['EM_ATENDIMENTO', 'NAO_COMPARECEU'],
  EM_ATENDIMENTO: ['ATENDIDA'],
  ATENDIDA: [],
  NAO_COMPARECEU: [],
  DESCARTADA: [],
};

export function podeMudar(de, para) {
  return TRANSICOES[de]?.includes(para) ?? false;
}

// Ordem em que as filas devem ser consultadas, conforme o último tipo chamado.
export function ordemDePrioridade(ultimoTipo) {
  // Depois de uma SP: tenta SE, depois SG. Só repete SP se as outras estiverem vazias.
  if (ultimoTipo === 'SP') return ['SE', 'SG', 'SP'];

  // Nos outros casos, a SP vem primeiro...
  const ordem = ['SP', 'SE', 'SG'];
  if (!ultimoTipo) return ordem;

  // ...e o tipo que acabou de ser chamado vai para o fim, para não repetir.
  return [...ordem.filter((t) => t !== ultimoTipo), ultimoTipo];
}

// Recebe os tipos que têm gente esperando, ex.: ['SG', 'SE']
export function escolherTipo(ultimoTipo, tiposNaFila) {
  return ordemDePrioridade(ultimoTipo).find((t) => tiposNaFila.includes(t)) ?? null;
}

const doisDigitos = (n) => String(n).padStart(2, '0');

// Data local no formato AAAA-MM-DD
export function dataISO(d) {
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
}

// Data e hora local no formato aceito pelo MySQL (com milissegundos)
export function dataHora(d) {
  const hora = [d.getHours(), d.getMinutes(), d.getSeconds()].map(doisDigitos).join(':');
  return `${dataISO(d)} ${hora}.${String(d.getMilliseconds()).padStart(3, '0')}`;
}

// Numeração YYMMDD-PPSSS, ex.: 261127-SP001
export function gerarNumero(d, tipo, sequencia) {
  if (!TIPOS.includes(tipo)) throw new Error('Tipo de senha inválido');
  if (sequencia < 1 || sequencia > 999) throw new Error('Sequência fora do intervalo 1 a 999');
  const yymmdd = dataISO(d).slice(2).replaceAll('-', '');
  return `${yymmdd}-${tipo}${String(sequencia).padStart(3, '0')}`;
}

// Expediente: a partir das 07:00:00 e antes das 17:00:00
export function noExpediente(d) {
  return d.getHours() >= 7 && d.getHours() < 17;
}
