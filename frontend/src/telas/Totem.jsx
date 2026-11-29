// TOTEM: o cliente escolhe o tipo e recebe a senha (sem login)
import { useState } from 'react';
import { api } from '../servicos/api.js';

const OPCOES = [['SP', 'Prioritária'], ['SG', 'Geral'], ['SE', 'Retirada de exames']];

export default function Totem() {
  const [mensagem, setMensagem] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function emitir(tipo) {
    setEnviando(true); // bloqueia os botões para evitar clique duplo
    setMensagem('Emitindo...');
    try {
      const senha = await api('/senhas', { metodo: 'POST', corpo: { tipo } });
      setMensagem(`Sua senha: ${senha.numero}`);
    } catch (erro) {
      setMensagem(`${erro.message}. Procure a recepção.`);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1>Retire sua senha</h1>
      {OPCOES.map(([tipo, nome]) => (
        <button key={tipo} className="grande" disabled={enviando} onClick={() => emitir(tipo)}>
          {nome}
        </button>
      ))}
      {/* aria-live: leitores de tela anunciam a mudança (acessibilidade) */}
      <p className="destaque" aria-live="polite">{mensagem}</p>
    </>
  );
}
