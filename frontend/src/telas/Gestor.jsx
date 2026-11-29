// GESTOR: cadastros e relatórios
import { useState } from 'react';
import { api } from '../servicos/api.js';
import Tabela from '../componentes/Tabela.jsx';

const TITULOS = {
  geral: 'Quantitativo geral', porTipo: 'Por prioridade', detalhado: 'Senhas detalhadas',
  tempoMedio: 'Tempo médio (TM)', desempenho: 'Desempenho', auditoria: 'Auditoria',
};

export default function Gestor({ token }) {
  const [relatorio, setRelatorio] = useState(null);
  const [aviso, setAviso] = useState('');

  // Lê os campos do formulário e envia para a API
  async function cadastrar(evento, caminho) {
    evento.preventDefault();
    const form = evento.target;
    try {
      await api(caminho, { metodo: 'POST', token, corpo: Object.fromEntries(new FormData(form)) });
      form.reset();
      setAviso('Cadastro realizado');
    } catch (e) {
      setAviso(e.message);
    }
  }

  async function buscar(evento) {
    evento.preventDefault();
    const periodo = new FormData(evento.target).get('periodo').trim();
    setRelatorio(null);
    try {
      setRelatorio(await api(`/relatorios?periodo=${encodeURIComponent(periodo)}`, { token }));
      setAviso('');
    } catch (e) {
      setAviso(e.message);
    }
  }

  return (
    <section>
      <h2>Área do gestor</h2>
      <p role="alert">{aviso}</p>

      <form onSubmit={(e) => cadastrar(e, '/usuarios')}>
        <h3>Novo atendente</h3>
        <label>Nome <input name="nome" required /></label>
        <label>Login <input name="login" required /></label>
        <label>Senha <input name="senha" type="password" minLength={8} required /></label>
        <button>Cadastrar</button>
      </form>

      <form onSubmit={(e) => cadastrar(e, '/guiches')}>
        <h3>Novo guichê</h3>
        <label>Número <input name="numero" type="number" min="1" required /></label>
        <button>Cadastrar</button>
      </form>

      <form onSubmit={buscar}>
        <h3>Relatórios</h3>
        <label>Dia (AAAA-MM-DD) ou mês (AAAA-MM) <input name="periodo" required /></label>
        <button>Gerar</button>
      </form>

      {relatorio && Object.entries(TITULOS).map(([chave, titulo]) => (
        <Tabela key={chave} titulo={titulo} linhas={relatorio[chave]} />
      ))}
    </section>
  );
}
