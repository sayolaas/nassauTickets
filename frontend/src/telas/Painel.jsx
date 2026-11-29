// PAINEL: mostra as 5 últimas chamadas; a cada chamada nova pisca, toca a campainha e fala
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

// Campainha de dois toques (RF05), gerada pelo próprio navegador (Web Audio)
function campainha(audio) {
  const inicio = audio.currentTime;
  [880, 660].forEach((frequencia, i) => {
    const t = inicio + i * 0.3;
    const oscilador = audio.createOscillator();
    const volume = audio.createGain();
    oscilador.frequency.value = frequencia;
    volume.gain.setValueAtTime(0.25, t);
    volume.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    oscilador.connect(volume).connect(audio.destination);
    oscilador.start(t);
    oscilador.stop(t + 0.3);
  });
}

export default function Painel() {
  const [chamadas, setChamadas] = useState([]);
  const [falhou, setFalhou] = useState(false);
  const [somAtivo, setSomAtivo] = useState(false);
  const [piscar, setPiscar] = useState(0); // muda a cada chamada nova e reinicia o alerta visual
  const audioRef = useRef(null); // criado no clique em "Ativar som"
  const jaVistas = useRef(null); // null = primeira leitura

  useEffect(() => {
    let ativo = true;
    let timer;

    async function atualizar() {
      try {
        const lista = await api('/painel');
        if (!ativo) return;
        // A chave muda na 2ª chamada, por isso o alerta é repetido
        const chave = (s) => `${s.id}-${s.ultimaChamada}`;
        const novas = jaVistas.current
          ? lista.filter((s) => !jaVistas.current.has(chave(s))).reverse()
          : []; // na primeira leitura nada é anunciado
        if (novas.length) {
          setPiscar((n) => n + 1); // alerta visual (RF05)
          if (audioRef.current) {
            campainha(audioRef.current);
            setTimeout(() => novas.forEach(falar), 700); // fala depois da campainha
          }
        }
        // Guarda tudo o que já apareceu, para não repetir alertas antigos
        jaVistas.current = new Set([...(jaVistas.current ?? []), ...lista.map(chave)]);
        setChamadas(lista);
        setFalhou(false);
      } catch {
        if (ativo) setFalhou(true); // mantém a última lista na tela
      }
      // Consulta a cada 0,5s: a chamada aparece em menos de 1 segundo (RNF03)
      if (ativo) timer = setTimeout(atualizar, 500);
    }

    atualizar();
    return () => { ativo = false; clearTimeout(timer); };
  }, []);

  // Navegadores só liberam áudio depois de um clique na página
  function ativarSom() {
    audioRef.current = new AudioContext();
    setSomAtivo(true);
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(''));
  }

  return (
    <TelaPainel chamadas={chamadas} falhou={falhou} somAtivo={somAtivo}
      ativarSom={ativarSom} piscar={piscar} />
  );
}

// "261128-SP001" vira "SP001", para ficar bem grande na TV
const codigoCurto = (numero) => numero.split('-')[1];
const guicheTexto = (n) => `Guichê ${String(n).padStart(2, '0')}`;

// Cuida apenas do VISUAL do painel (a lógica fica na função Painel, acima)
export function TelaPainel({ chamadas, falhou, somAtivo, ativarSom, piscar = 0 }) {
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
