// ATENDENTE: login, chamada e atendimento. O gestor vê também a área de gestão.
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Gestor from './Gestor.jsx';

function Login({ aoEntrar }) {
  const [guiches, setGuiches] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api('/guiches').then(setGuiches).catch((e) => setErro(e.message));
  }, []);

  async function entrar(evento) {
    evento.preventDefault(); // não recarrega a página
    const corpo = Object.fromEntries(new FormData(evento.target));
    try {
      aoEntrar(await api('/login', { metodo: 'POST', corpo }));
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <form onSubmit={entrar}>
      <h1>Entrar</h1>
      <label>Login <input name="login" required /></label>
      <label>Senha <input name="senha" type="password" required /></label>
      <label>Guichê
        <select name="guicheId" required>
          {guiches.map((g) => <option key={g.id} value={g.id}>{g.numero}</option>)}
        </select>
      </label>
      <button>Entrar</button>
      <p role="alert">{erro}</p>
    </form>
  );
}

// Quais botões ficam liberados em cada estado ('LIVRE' = sem senha)
const BOTOES = [
  ['proxima', 'Chamar próxima', ['LIVRE']],
  ['chamar-novamente', 'Chamar novamente', ['CHAMADA']],
  ['iniciar', 'Iniciar atendimento', ['CHAMADA', 'CHAMADA_NOVAMENTE']],
  ['nao-compareceu', 'Não compareceu', ['CHAMADA_NOVAMENTE']],
  ['finalizar', 'Finalizar atendimento', ['EM_ATENDIMENTO']],
];

// Ordem e nomes exibidos no resumo da fila
const FILAS = [['SP', 'Prioritária'], ['SE', 'Exames'], ['SG', 'Geral']];

export default function Atendente() {
  const [sessao, setSessao] = useState(null);
  const [senha, setSenha] = useState(null);
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [fila, setFila] = useState(null);

  // Resumo da fila: busca ao entrar, depois de cada ação (senha muda) e a cada 3s
  useEffect(() => {
    if (!sessao) return undefined;
    let ativo = true;
    const buscar = () => api('/fila', { token: sessao.token })
      .then((dados) => { if (ativo) setFila(dados); })
      .catch(() => {}); // é só informativo; erros de sessão aparecem nas ações
    buscar();
    const timer = setInterval(buscar, 3000);
    return () => { ativo = false; clearInterval(timer); };
  }, [sessao, senha]);

  async function pedir(caminho, metodo = 'GET', token = sessao.token) {
    setOcupado(true);
    try {
      const { senha: atual } = await api(caminho, { metodo, token });
      // Depois de finalizar ou registrar ausência, o atendente fica livre
      setSenha(['ATENDIDA', 'NAO_COMPARECEU'].includes(atual?.estado) ? null : atual);
      setAviso('');
    } catch (e) {
      if (e.status === 401) setSessao(null); // sessão expirou
      setAviso(e.message);
    } finally {
      setOcupado(false);
    }
  }

  function aoEntrar(nova) {
    setSessao(nova);
    setSenha(null);
    pedir('/atendimento', 'GET', nova.token); // recupera atendimento em aberto
  }

  if (!sessao) return <Login aoEntrar={aoEntrar} />;
  const estado = senha?.estado ?? 'LIVRE';

  return (
    <>
      <h1>Olá, {sessao.usuario.nome}</h1>
      <p className="destaque" aria-live="polite">
        {senha ? `${senha.numero} — ${estado}` : 'Guichê livre'}
      </p>
      <p className="fila">
        <strong>Aguardando na fila:</strong>{' '}
        {fila ? FILAS.map(([tipo, nome]) => `${nome} ${fila[tipo]}`).join(' · ') : '...'}
      </p>
      {BOTOES.map(([acao, texto, estados]) => (
        <button key={acao} disabled={ocupado || !estados.includes(estado)}
          onClick={() => pedir(`/atendimento/${acao}`, 'POST')}>
          {texto}
        </button>
      ))}
      {/* Se a rede cair no meio de uma ação, este botão busca o estado real */}
      <button disabled={ocupado} onClick={() => pedir('/atendimento')}>Atualizar</button>
      <p role="alert">{aviso}</p>
      {sessao.usuario.gestor && <Gestor token={sessao.token} />}
    </>
  );
}
