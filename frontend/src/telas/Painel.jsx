// PAINEL: mostra as 5 últimas chamadas; a cada chamada nova pisca, toca a campainha e fala
import { useEffect, useRef, useState } from 'react';
import { api } from '../servicos/api.js';
import { campainha, falar } from '../servicos/audio.js';
import TelaPainel from '../componentes/TelaPainel.jsx';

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
