// LOGIN DO GUICHÊ: login, senha e número do guichê (RF07)
import { useEffect, useState } from 'react';
import { api } from '../servicos/api.js';

export default function Login({ aoEntrar }) {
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
