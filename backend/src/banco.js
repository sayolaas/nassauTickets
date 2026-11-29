// CONEXÃO COM O BANCO
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true, // devolve datas como texto, sem converter o fuso
});

// Transação: ou TODOS os comandos dão certo (commit) ou nenhum vale (rollback).
export async function transacao(funcao) {
  const con = await pool.getConnection();
  try {
    await con.beginTransaction();
    const resultado = await funcao(con);
    await con.commit();
    return resultado;
  } catch (erro) {
    await con.rollback();
    throw erro;
  } finally {
    con.release(); // sempre devolve a conexão
  }
}
