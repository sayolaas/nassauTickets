# Telas do Sistema — Totem, Painel e Guichê

Capturas das telas do frontend React com dados de exemplo. Todas as telas ficam em [`frontend/src/telas`](../../frontend/src/telas) e são abertas pelo final do endereço (`#totem`, `#painel`, `#atendente`).

## 1. Totem — `#totem`

![Totem](totem.png)

O cliente escolhe **Prioritária (SP)**, **Geral (SG)** ou **Retirada de exames (SE)** e recebe o código da senha (`YYMMDD-PPSSS`). Não pede nenhum dado pessoal (RF01, RNF02). Botões ocupam a largura toda para facilitar o toque, e a mensagem é lida por leitores de tela (`aria-live`).

## 2. Painel da TV — `#painel`

![Painel](painel.png)

À esquerda, a senha chamada agora, bem grande, com o guichê em âmbar. À direita, as chamadas anteriores, completando as **5 últimas** (RF04), com o aviso "Última chamada" na 2ª chamada (RF03). A cada chamada nova o lado esquerdo **pisca em âmbar** e, depois do clique em "Ativar som", toca uma **campainha** e a senha é falada (RF05). O painel consulta a API a cada 0,5 s, então a chamada aparece em menos de 1 segundo (RNF03). Se a conexão cair, mantém a última lista e mostra um aviso (RNF05).

## 3. Guichê: entrada — `#atendente`

![Login do guichê](login.png)

Atendente e gestor entram com login, senha e o número do guichê (RF07).

## 4. Guichê: atendimento

![Guichê](guiche.png)

Mostra a senha em atendimento e o estado dela, o **resumo da fila** por tipo, atualizado a cada 3 s e após cada ação (RF02), e só libera os botões válidos para aquele estado (máquina de estados). "Chamar novamente" vira "Última chamada" no painel; depois dela, o atendente pode iniciar o atendimento ou registrar "Não compareceu" (RN05).

## 5. Área do gestor

![Área do gestor](gestor.png)

O usuário gestor vê, abaixo dos botões do guichê, o cadastro de atendentes e guichês e os relatórios diário (`AAAA-MM-DD`) ou mensal (`AAAA-MM`): quantitativo geral, por prioridade, senhas detalhadas, tempo médio (TM), desempenho por atendente e auditoria.
