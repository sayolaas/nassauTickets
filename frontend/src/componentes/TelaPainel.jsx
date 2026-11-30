// VISUAL DO PAINEL DA TV: senha atual, últimas chamadas e alertas (a lógica fica em telas/Painel.jsx)

// "261128-SP001" vira "SP001", para ficar bem grande na TV
const codigoCurto = (numero) => numero.split('-')[1];
const guicheTexto = (n) => `Guichê ${String(n).padStart(2, '0')}`;

export default function TelaPainel({ chamadas, falhou, somAtivo, ativarSom, piscar = 0 }) {
  // A primeira da lista é a atual; as outras 4 completam as 5 últimas
  const [atual, ...anteriores] = chamadas;

  return (
    <div className="tv">
      <section className="tv-atual">
        {/* Camada que pisca atrás do texto; a "key" nova reinicia a animação */}
        {piscar > 0 && <div key={piscar} className="tv-piscar" aria-hidden="true" />}
        <h1>Senha chamada</h1>
        <div aria-live="polite" aria-atomic="true">
          {atual ? (
            <>
              <p className="tv-codigo">{codigoCurto(atual.numero)}</p>
              <p className="tv-guiche">{guicheTexto(atual.guiche)}</p>
              <p className="tv-completo">
                {atual.numero}
                {Boolean(atual.ultimaChamada) && ' · Última chamada'}
              </p>
            </>
          ) : (
            <p className="tv-guiche">Nenhuma chamada</p>
          )}
        </div>
        <p className="tv-rodape">Aguarde a sua chamada</p>
      </section>

      <aside className="tv-lateral">
        <h2>Bem-vindo</h2>
        <h3>Últimas chamadas</h3>
        <ol>
          {anteriores.map((s) => (
            <li key={s.id}>
              {codigoCurto(s.numero)} · {guicheTexto(s.guiche)}
              {Boolean(s.ultimaChamada) && <small>Última chamada</small>}
            </li>
          ))}
        </ol>
        <p>Informação para<br />uma espera tranquila.</p>
        {falhou && (
          <p role="alert" className="alerta">
            Sem conexão. O painel pode estar desatualizado. Aguarde orientação da recepção.
          </p>
        )}
        {!somAtivo && <button onClick={ativarSom}>Ativar som</button>}
      </aside>
    </div>
  );
}
