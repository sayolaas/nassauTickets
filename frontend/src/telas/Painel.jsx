// PAINEL: mostra as 5 últimas chamadas e fala cada chamada nova
import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

const NOMES = { SP: 'prioritária', SG: 'geral', SE: 'retirada de exames' };

function falar(s) {
  const prefixo = s.ultimaChamada ? 'Última chamada. ' : '';
  const fala = new SpeechSynthesisUtterance(
    `${prefixo}Senha ${NOMES[s.tipo]}, número ${s.sequencia}, guichê ${s.guiche}`);
  fala.lang = 'pt-BR';
  window.speechSynthesis.speak(fala); // o navegador enfileira as falas
}

export default function Painel() {
  const [chamadas, setChamadas] = useState([]);
  const [falhou, setFalhou] = useState(false);
  const [somAtivo, setSomAtivo] = useState(false);
  const somRef = useRef(false);
  const jaVistas = useRef(null); // null = primeira leitura

  useEffect(() => {
    let ativo = true;
    let timer;

    async function atualizar() {
      try {
        const lista = await api('/painel');
        if (!ativo) return;
        // A chave muda na 2ª chamada, por isso o áudio é repetido
        const chave = (s) => `${s.id}-${s.ultimaChamada}`;
        if (jaVistas.current && somRef.current) {
          lista.filter((s) => !jaVistas.current.has(chave(s))).reverse().forEach(falar);
        }
        // Guarda tudo o que já apareceu, para não repetir falas antigas
        jaVistas.current = new Set([...(jaVistas.current ?? []), ...lista.map(chave)]);
        setChamadas(lista);
        setFalhou(false);
      } catch {
        if (ativo) setFalhou(true); // mantém a última lista na tela
      }
      if (ativo) timer = setTimeout(atualizar, 2000); // consulta a cada 2s
    }

    atualizar();
    return () => { ativo = false; clearTimeout(timer); };
  }, []);

  // Navegadores só liberam áudio depois de um clique na página
  function ativarSom() {
    somRef.current = true;
    setSomAtivo(true);
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(''));
  }

  return (
    <TelaPainel chamadas={chamadas} falhou={falhou} somAtivo={somAtivo} ativarSom={ativarSom} />
  );
}

// "261128-SP001" vira "SP001", para ficar bem grande na TV
const codigoCurto = (numero) => numero.split('-')[1];
const guicheTexto = (n) => `Guichê ${String(n).padStart(2, '0')}`;

// Cuida apenas do VISUAL do painel (a lógica fica na função Painel, acima)
export function TelaPainel({ chamadas, falhou, somAtivo, ativarSom }) {
  // A primeira da lista é a atual; as outras 4 completam as 5 últimas
  const [atual, ...anteriores] = chamadas;

  return (
    <div className="tv">
      <section className="tv-atual">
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
