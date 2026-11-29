// RESUMO DA FILA no guichê (RF02): só contagens, nenhum dado do cliente

// Ordem e nomes exibidos
const FILAS = [['SP', 'Prioritária'], ['SE', 'Exames'], ['SG', 'Geral']];

export default function ResumoFila({ fila }) {
  return (
    <p className="fila">
      <strong>Aguardando na fila:</strong>{' '}
      {fila ? FILAS.map(([tipo, nome]) => `${nome} ${fila[tipo]}`).join(' · ') : '...'}
    </p>
  );
}
