// Cria os usuários iniciais. Rode uma única vez: npm run usuarios
import { pool } from './banco.js';
import { gerarHash } from './seguranca.js';

const senha = process.env.SENHA_INICIAL;
if (!senha || senha.length < 8) throw new Error('Defina SENHA_INICIAL com 8 caracteres ou mais');

for (const [nome, login, gestor] of [['Gestor', 'gestor', true], ['Atendente', 'atendente', false]]) {
  await pool.execute(
    'INSERT INTO usuarios (nome, login, senha_hash, gestor) VALUES (?, ?, ?, ?)',
    [nome, login, gerarHash(senha), gestor],
  );
}
console.log('Usuários "gestor" e "atendente" criados.');
await pool.end();
