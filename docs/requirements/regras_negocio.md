# Regras de Negócio - nassauTickets

## RN01 - Classificação e Tipos de Senha
- **SP (Senha Prioritária):** Gestantes, idosos, PCD e autistas.
- **SE (Senha de Exames):** Retirada de resultados ou entregas rápidas.
- **SG (Senha Geral):** Atendimento convencional.

## RN02 - Priorização no Atendimento
O sistema intercala a fila `SP` com as demais: `SP -> (SE ou SG) -> SP -> (SE ou SG)`.
- Depois de uma `SP`, chama-se a `SE`; a `SG` é chamada quando não há `SE` aguardando.
- Se a fila `SP` estiver vazia, `SE` e `SG` se alternam.
- Se só uma fila tiver gente, ela é chamada em sequência.
- Dentro de cada tipo vale a ordem de chegada, e a alternância recomeça a cada dia.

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