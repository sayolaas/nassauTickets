// LOGIN E PERMISSÕES (usa apenas o módulo "crypto" do próprio Node)
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function gerarHash(senha) {
  const sal = randomBytes(16).toString('hex');
  return `${sal}:${scryptSync(senha, sal, 64).toString('hex')}`;
}

export function conferirSenha(senha, guardado) {
  const [sal, hash] = guardado.split(':');
  return timingSafeEqual(scryptSync(senha, sal, 64), Buffer.from(hash, 'hex'));
}

// Sessões em memória: simples, mas se o servidor reiniciar é preciso logar de novo.
const sessoes = new Map();
const DURACAO = 10 * 60 * 60 * 1000; // 10 horas

export function criarSessao(usuario) {
  const token = randomBytes(32).toString('hex');
  sessoes.set(token, { ...usuario, expira: Date.now() + DURACAO });
  return token;
}

// "Middleware": roda antes da rota e barra quem não está logado
export function exigirLogin(req, res, next) {
  const token = req.get('Authorization')?.replace('Bearer ', '');
  const sessao = sessoes.get(token);
  if (!sessao || sessao.expira < Date.now()) {
    return res.status(401).json({ erro: 'Faça login novamente' });
  }
  req.usuario = sessao;
  next();
}

export function exigirGestor(req, res, next) {
  if (!req.usuario.gestor) return res.status(403).json({ erro: 'Acesso apenas do gestor' });
  next();
}
