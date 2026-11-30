// ÁUDIO DO PAINEL (RF05): voz da chamada e campainha
const NOMES = { SP: 'prioritária', SG: 'geral', SE: 'retirada de exames' };

// Fala a prioridade, o número e o guichê; na 2ª chamada começa com "Última chamada"
export function falar(s) {
  const prefixo = s.ultimaChamada ? 'Última chamada. ' : '';
  const fala = new SpeechSynthesisUtterance(
    `${prefixo}Senha ${NOMES[s.tipo]}, número ${s.sequencia}, guichê ${s.guiche}`);
  fala.lang = 'pt-BR';
  window.speechSynthesis.speak(fala); // o navegador enfileira as falas
}

// Campainha de dois toques (RF05), gerada pelo próprio navegador (Web Audio)
export function campainha(audio) {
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
