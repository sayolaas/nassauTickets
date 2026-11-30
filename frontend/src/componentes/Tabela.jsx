// TABELA dos relatórios do gestor: as colunas vêm dos próprios dados
export default function Tabela({ titulo, linhas }) {
  if (!linhas.length) return <p>{titulo}: sem dados.</p>;
  const colunas = Object.keys(linhas[0]);
  return (
    <div className="rolagem">
      <table>
        <caption>{titulo}</caption>
        <thead><tr>{colunas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {linhas.map((linha, i) => (
            <tr key={i}>{colunas.map((c) => <td key={c}>{linha[c]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
