# Testes — nassauTickets

Registro dos testes executados em **29/11/2026** com o sistema completo rodando localmente: banco MySQL real, API Node.js + Express e frontend React + Vite.

## Ambiente

| Item | Versão |
| :--- | :--- |
| Sistema operacional | Windows |
| Node.js / npm | 26.13.1 / 11.20.0 |
| MySQL | 8.4.11 LTS (compatível com o MySQL 8.0 exigido) |
| Express / mysql2 | 5.3.0 / 3.24.6 |
| React / Vite | 19.3.1 / 7.3.8 |
| Navegador | Chromium |
| Configuração | `IGNORAR_EXPEDIENTE=true` (permite testar fora das 7h–17h) |

## Verificações iniciais do ambiente

Registradas pelos testadores no início do projeto: Node.js, MySQL 8.0, execução do projeto e conexão com o banco de dados. Na época também foi verificado o Java JDK, usado pelo primeiro protótipo em Spring Boot, que depois foi substituído pela API Node.js + Express.

## 1. Banco de dados

| Verificação | Resultado |
| :--- | :--- |
| `backend/database/schema.sql` executado no MySQL sem erros (banco `laboratorio`, 4 tabelas, guichês 1 a 3) | ✅ |
| `npm run usuarios` criou os usuários `gestor` e `atendente` com senha em hash | ✅ |
| API conectou ao banco com um usuário MySQL próprio (permissões só no banco `laboratorio`) | ✅ |

## 2. Testes automatizados das regras de negócio

```bash
cd backend
npm test
```

| # | Teste (`backend/test/regras.test.js`) | Resultado |
| :--- | :--- | :--- |
| 1 | Alterna SP com as demais, preferindo SE | ✅ |
| 2 | Sem SP, não repete o mesmo tipo se houver outro | ✅ |
| 3 | Repete o tipo quando é a única fila com gente | ✅ |
| 4 | Filas vazias não geram chamada | ✅ |
| 5 | Numeração e limites da sequência (001 a 999) | ✅ |
| 6 | Limites do expediente (06:59:59 fora, 07:00 e 16:59:59 dentro, 17:00 fora) | ✅ |
| 7 | Máquina de estados | ✅ |
| 8 | Formato de data e hora para o MySQL | ✅ |

**Resultado: 8 de 8 aprovados.**

## 3. Testes funcionais (sistema completo, MySQL real)

| # | Cenário | Resultado esperado | Resultado obtido |
| :--- | :--- | :--- | :--- |
| F01 | Emitir senhas SP, SE e SG no totem | Códigos no formato `YYMMDD-PPSSS` | ✅ `261129-SP001`, `261129-SE001`, `261129-SG001` |
| F02 | Login do atendente no guichê 1 e do gestor no guichê 2 | Acesso liberado; gestor vê a área do gestor | ✅ |
| F03 | Login com senha errada | Mensagem "Login ou senha incorretos" | ✅ (resposta 401 da API) |
| F04 | Ordem de chamada com uma senha de cada tipo | SP, depois SE, depois SG (RN02) | ✅ |
| F05 | "Chamar novamente" | Painel mostra "Última chamada" (RF03, RN05) | ✅ |
| F06 | "Não compareceu" após a 2ª chamada | Senha encerrada como `NAO_COMPARECEU` | ✅ |
| F07 | Iniciar e finalizar atendimento | Senha `ATENDIDA` com horários de início e fim (RF06) | ✅ |
| F08 | Tempo até a chamada aparecer no painel | Menos de 1 segundo (RNF03) | ✅ 0,11 s |
| F09 | Alerta visual de nova chamada | Painel pisca 3 vezes a cada chamada nova (RF05) | ✅ |
| F10 | Campainha e voz após "Ativar som" | Sem erros no navegador ao anunciar a chamada (RF05) | ✅ |
| F11 | Painel com histórico | Senha atual em destaque e chamadas anteriores na lateral, com o aviso "Última chamada" (RF04) | ✅ |
| F12 | Resumo da fila no guichê | Contagem por tipo correta, atualizada após cada ação e a cada 3 s (RF02) | ✅ nova senha apareceu na fila do guichê em até 4 s |
| F13 | Novo login com senha em aberto | O guichê recupera a senha em andamento | ✅ |
| F14 | Relatórios do gestor para o dia | 6 relatórios: geral, por prioridade, detalhado, TM, desempenho e auditoria | ✅ |
| F15 | Concorrência: dois guichês chamando ao mesmo tempo, 4 rodadas | Nunca a mesma senha para os dois (RNF04) | ✅ 7 senhas distintas; com a fila vazia, o segundo recebeu "Não há senhas aguardando" |
| F16 | Painel sem dados pessoais | Só código da senha e guichê (RNF02) | ✅ |

## Como repetir os testes funcionais

1. Suba o sistema conforme a seção **Como Executar** do [README](../../README.md).
2. Abra o totem (`#totem`), o painel (`#painel`) e o guichê (`#atendente`) em janelas lado a lado.
3. Emita senhas dos três tipos no totem e conduza os atendimentos pelo guichê, observando o painel e o resumo da fila.
4. Entre como `gestor` e gere o relatório do dia (`AAAA-MM-DD`).
