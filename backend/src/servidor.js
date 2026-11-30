// SERVIDOR: define as rotas (endereços) da API
// O Express 5 já captura erros de funções "async" e envia ao tratador do final.
import express from 'express';
import { pool } from './banco.js';
import * as fila from './servicos.js';
import { gerarRelatorio } from './relatorios.js';
import { conferirSenha, criarSessao, exigirGestor, exigirLogin, gerarHash } from './seguranca.js';

const app = express();
app.use(express.json({ limit: '10kb' }));

// ---------- Rotas públicas (totem, painel e login) ----------
app.post('/api/senhas', async (req, res) => {
  res.status(201).json(await fila.emitirSenha(req.body?.tipo));
});

app.get('/api/painel', async (req, res) => {
  res.json(await fila.ultimasChamadas());
});

app.get('/api/guiches', async (req, res) => {
  const [linhas] = await pool.query('SELECT id, numero FROM guiches ORDER BY numero');
  res.json(linhas);
});

app.post('/api/login', async (req, res) => {
  const { login = '', senha = '', guicheId } = req.body ?? {};
  const [[u]] = await pool.execute('SELECT * FROM usuarios WHERE login = ?', [String(login)]);
  if (!u || !conferirSenha(String(senha), u.senha_hash)) {
    return res.status(401).json({ erro: 'Login ou senha incorretos' });
  }
  const [[guiche]] = await pool.execute('SELECT id FROM guiches WHERE id = ?', [Number(guicheId) || 0]);
  if (!guiche) return res.status(400).json({ erro: 'Escolha um guichê' });

  const usuario = { id: u.id, nome: u.nome, gestor: Boolean(u.gestor), guicheId: guiche.id };
  res.json({ token: criarSessao(usuario), usuario });
});

// ---------- Rotas do atendente (exigem login) ----------
app.get('/api/atendimento', exigirLogin, async (req, res) => {
  res.json({ senha: await fila.senhaAtual(req.usuario.id) });
});

// Resumo da fila para o atendente (RF02)
app.get('/api/fila', exigirLogin, async (req, res) => {
  res.json(await fila.resumoFila());
});

app.post('/api/atendimento/proxima', exigirLogin, async (req, res) => {
  res.json({ senha: await fila.chamarProxima(req.usuario) });
});

app.post('/api/atendimento/:acao', exigirLogin, async (req, res) => {
  res.json({ senha: await fila.executarAcao(req.usuario, req.params.acao) });
});

// ---------- Rotas do gestor ----------
app.get('/api/relatorios', exigirLogin, exigirGestor, async (req, res) => {
  res.json(await gerarRelatorio(String(req.query.periodo ?? '')));
});

// Cadastro de atendente (nunca cria um segundo gestor)
app.post('/api/usuarios', exigirLogin, exigirGestor, async (req, res) => {
  const { nome, login, senha } = req.body ?? {};
  const textos = [nome, login, senha].every((v) => typeof v === 'string' && v.trim());
  if (!textos || senha.length < 8) {
    return res.status(400).json({ erro: 'Preencha tudo; a senha precisa de 8 caracteres' });
  }
  await pool.execute('INSERT INTO usuarios (nome, login, senha_hash) VALUES (?, ?, ?)',
    [nome.trim(), login.trim(), gerarHash(senha)]);
  res.status(201).json({ ok: true });
});

app.post('/api/guiches', exigirLogin, exigirGestor, async (req, res) => {
  const numero = Number(req.body?.numero);
  if (!Number.isInteger(numero) || numero < 1) {
    return res.status(400).json({ erro: 'Número de guichê inválido' });
  }
  await pool.execute('INSERT INTO guiches (numero) VALUES (?)', [numero]);
  res.status(201).json({ ok: true });
});

// ---------- Tratamento de erros ----------
app.use((erro, req, res, next) => {
  if (erro.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Registro já existe' });
  if (erro.status < 500) return res.status(erro.status).json({ erro: erro.message });
  console.error(erro); // detalhes ficam só no servidor
  res.status(503).json({ erro: 'Sistema temporariamente indisponível' });
});

// Verifica o fim do expediente ao iniciar e depois a cada minuto
const verificar = () => fila.descartarSobras().catch((e) => console.error(e.message));
verificar();
setInterval(verificar, 60_000);

const porta = process.env.PORT || 3000;
app.listen(porta, () => console.log(`API em http://localhost:${porta}`));
