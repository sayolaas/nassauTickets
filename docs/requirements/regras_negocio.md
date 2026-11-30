# Regras de Negócio - nassauTickets

## RN01 - Classificação e Tipos de Senha
- **SP (Senha Prioritária):** Gestantes, idosos, PCD e autistas.
- **SE (Senha de Exames):** Retirada de resultados ou entregas rápidas.
- **SG (Senha Geral):** Atendimento convencional.

## RN02 - Priorização no Atendimento
Conforme a especificação, a cada novo atendimento é chamada uma senha de prioridade diferente da anterior, no modelo:

`[SP] -> [SE|SG] -> [SP] -> [SE|SG]`

- `SP` tem a maior prioridade e é chamada sempre que houver uma na fila, intercalada com as demais.
- `SE` tem "prioridade operacional especial": ocupa a vaga depois de uma `SP`, quando houver `SE` aguardando.
- `SG` tem a menor prioridade: é chamada quando não há `SE` aguardando para aquela vaga.
- Se uma fila estiver vazia, o sistema decide o próximo atendimento pelas mesmas regras: sem `SP`, `SE` e `SG` se alternam; se só uma fila tiver gente, ela é chamada em sequência.
- Dentro de cada tipo vale a ordem de chegada, e a alternância recomeça a cada dia.
- Qualquer guichê pode atender qualquer tipo de senha.

Implementação: `escolherTipo()` em `backend/src/regras.js`, coberta pelos testes de `backend/test/regras.test.js`.

## RN03 - Padronização dos Códigos das Senhas
- **Formato:** `YYMMDD-PPSQ` (Exemplo: `261001-SP001`)
  - `YYMMDD`: Data atual (ex: 01/10/2026).
  - `PP`: Sigla do tipo (`SP`, `SE`, `SG`).
  - `SQ`: Sequencial diário com 3 dígitos (`001`, `002`), zerado diariamente às 00:00.

## RN04 - Horário de Funcionamento e Descarte
- O sistema emite senhas entre **07h00 e 17h00**.
- Senhas que ainda aguardavam no encerramento do expediente são marcadas como `DESCARTADA`.
- Senhas já chamadas ou em atendimento às 17h podem ser concluídas normalmente.

## RN05 - Descarte por Ausência (Abandono)
- Uma senha pode ser chamada no máximo **2 vezes**.
- Se após o 2º chamado o cliente não comparecer, a senha é marcada como `NÃO_COMPARECEU`.
- Ao registrar o não comparecimento, a senha é considerada abandonada e o sistema passa para a próxima prioridade.

## RN06 - Tempo Médio de Atendimento (TM)
- A especificação descreve os tempos esperados:

  | Tipo | TM esperado | Variação |
  | :--- | :--- | :--- |
  | `SP` | 15 min | ± 5 min, distribuição uniforme |
  | `SG` | 5 min | ± 3 min, distribuição uniforme |
  | `SE` | menos de 2 min | 1 min em 95% dos casos e 5 min em 5% |

- O sistema **mede o TM real**: tempo entre "Iniciar atendimento" e "Finalizar atendimento", com a média por tipo exibida no relatório de TM. Por isso o valor muda conforme a variação natural dos atendimentos, como prevê a especificação.

## RN07 - Senhas Não Atendidas (cerca de 5%)
- Pelos dados históricos da especificação, cerca de 5% das senhas emitidas não são atendidas, por responsabilidade do cliente. Essas senhas são descartadas sem que o atendimento aconteça.
- No sistema, elas terminam como:
  - `NAO_COMPARECEU`: o cliente não apareceu após as duas chamadas (RN05);
  - `DESCARTADA`: a senha ainda aguardava no fim do expediente (RN04).
- Os relatórios mostram emitidas e atendidas, por dia, mês e prioridade, o que permite acompanhar essa taxa. Nos dois casos não há início de atendimento, e no relatório detalhado os campos de atendimento ficam em branco.

## RN08 - Painel de Chamadas
- Exibe as 5 últimas senhas chamadas no dia: a atual em destaque e as anteriores ao lado.
- Nunca exibe a próxima senha, porque uma nova emissão pode mudar a ordem entre o fim de um atendimento e a próxima chamada.

## RN09 - Guichês e Atendentes
- Cada atendente entra informando o guichê em que está.
- Um atendente só pode ter uma senha em aberto por vez, e um guichê também.

## RN10 - Perfis de Acesso
- Só os atendentes fazem login; o cliente usa o totem anonimamente.
- Existe um único atendente com o perfil adicional de gestor, responsável pelos cadastros e relatórios. O banco de dados impede um segundo gestor.

## RN11 - Concorrência
- Se dois ou mais atendentes pedem a próxima senha ao mesmo tempo, os pedidos são atendidos um de cada vez (trava da fila). Cada senha vai para um único atendente e guichê, e o seguinte recebe a próxima da fila ou o aviso "Não há senhas aguardando".
