// Função única para conversar com o backend
export async function api(caminho, { metodo = 'GET', corpo, token } = {}) {
  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: corpo && JSON.stringify(corpo),
      signal: AbortSignal.timeout(5000), // desiste após 5 segundos
    });
  } catch {
    throw new Error('Sem conexão com o sistema');
  }
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || dados === null) {
    const erro = new Error(dados?.erro ?? 'Sistema temporariamente indisponível');
    erro.status = resposta.status;
    throw erro;
  }
  return dados;
}
