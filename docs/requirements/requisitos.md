# Especificação de Requisitos - nassauTickets

Base: documento **Sistema para controle de atendimento** (especificação do laboratório) e roteiro da atividade.

**Agentes:** AS (Agente Sistema) = API + banco de dados; AA (Agente Atendente) = atendente no guichê, incluindo o gestor; AC (Agente Cliente) = cliente que usa o totem e acompanha o painel.

## 1. Requisitos Funcionais (RF)

- **[RF01] Emissão Anonimizada de Senhas (Totem):** O sistema deve permitir que um cliente escolha o tipo de atendimento (`SP`, `SE` ou `SG`) sem solicitar dados pessoais.
- **[RF02] Chamada de Senhas (Guichê):** O atendente deve visualizar a fila e clicar em "Chamar Próxima Senha", respeitando a regra de prioridades.
- **[RF03] Rechamada de Senha:** O atendente deve possuir o botão "Chamar Novamente". Na segunda chamada, a interface deve exibir/alertar "Última chamada".
- **[RF04] Painel de Visualização (TV):** O painel deve exibir em destaque a última senha chamada e o histórico das 5 últimas senhas chamadas.
- **[RF05] Alerta Sonoro e Visual:** O painel deve piscar e emitir um sinal sonoro (campainha) ao chamar uma nova senha e anunciar por voz a prioridade, o número e o guichê; na rechamada, o áudio começa com "Última chamada".
- **[RF06] Gestão de Atendimento:** O atendente deve registrar o início e a finalização de cada atendimento para computar métricas de tempo.
- **[RF07] Autenticação de Atendentes/Gestores:** Acesso restrito via login e senha para gerenciar o painel e relatórios.
- **[RF08] Não Comparecimento:** Após a segunda chamada, o atendente deve poder registrar que o cliente não compareceu; a senha é considerada abandonada e o próximo atendimento segue a regra de prioridade.
- **[RF09] Relatórios Diário e Mensal:** O gestor deve gerar, por dia (`AAAA-MM-DD`) ou mês (`AAAA-MM`):
  - quantitativo geral de senhas emitidas e atendidas;
  - quantitativo de senhas emitidas e atendidas por prioridade;
  - relatório detalhado: número, tipo, data e hora da emissão, data e hora do atendimento e guichê (em branco quando não atendida);
  - tempo médio de atendimento (TM) por tipo;
  - desempenho por atendente: quantidade de atendimentos, espera média e duração média;
  - auditoria: atendente, guichê, senha, 1ª chamada, 2ª chamada (se houver), início e finalização do atendimento.
- **[RF10] Cadastros do Gestor:** O gestor deve cadastrar novos atendentes (senha com no mínimo 8 caracteres) e novos guichês.
- **[RF11] Encerramento do Expediente:** Às 17h o sistema deve descartar as senhas que ainda aguardam; os atendimentos em andamento continuam até o atendente finalizá-los.

## 2. Requisitos Não Funcionais (RNF)

- **[RNF01] Acessibilidade:** O painel e o totem devem possuir alto contraste, fontes visíveis à distância e suporte a leitor/alerta sonoro. Referências: Lei Brasileira de Inclusão (Lei nº 13.146/2015) e WCAG 2.1 nível AA.
  - Contraste mínimo de 4,5:1 para texto (3:1 para texto grande), conferido em [`docs/branding`](../branding/README.md).
  - Mensagens importantes em regiões `aria-live`, lidas por leitores de tela.
  - Navegação por teclado com contorno de foco visível.
  - O alerta visual pisca menos de 3 vezes por segundo e respeita a opção "reduzir movimento".
- **[RNF02] Conformidade com LGPD:** NENHUM dado sensível de paciente/cliente deve ser armazenado ou exibido no Totem ou Painel público (Lei nº 13.709/2018). A senha é anônima; os únicos dados pessoais guardados são nome e login dos funcionários.
- **[RNF03] Tempo de Resposta:** A atualização no Painel após a chamada no Atendente deve ocorrer em menos de 1 segundo (tempo real). O painel consulta a API a cada 0,5 s.
- **[RNF04] Concorrência:** O sistema deve tratar requisições simultâneas para garantir que dois guichês não chamem a mesma senha ao mesmo tempo. Toda emissão, chamada e mudança de estado acontece em transação que trava a linha da tabela `controle` (`SELECT ... FOR UPDATE`): o segundo pedido espera o primeiro terminar.
- **[RNF05] Resiliência:** Caso haja queda de conexão temporária, a interface do painel deve reconectar automaticamente sem perder a senha atual.
- **[RNF06] Segurança:**
  - senhas dos usuários guardadas só como hash scrypt com sal aleatório;
  - sessão por token aleatório de 32 bytes, que expira em 10 horas;
  - rotas do guichê exigem login e as do gestor exigem o perfil de gestor;
  - o banco garante um único gestor;
  - todas as consultas SQL usam parâmetros (sem concatenar dados do usuário);
  - o corpo das requisições é limitado a 10 KB;
  - mensagens de erro não expõem detalhes internos.
- **[RNF07] Auditoria:** Cada mudança de estado da senha grava data e hora com milissegundos, o atendente e o guichê responsáveis, formando o relatório de auditoria (RF09).
- **[RNF08] Disponibilidade e Recuperação de Desastres:** Falhas da API ou do banco não podem corromper dados nem deixar as telas travadas (ver seção 3).
- **[RNF09] Desempenho:**
  - a busca da próxima senha usa o índice `idx_fila (data, estado, tipo, sequencia)`;
  - o painel lê só as 5 últimas chamadas do dia;
  - as requisições do frontend desistem após 5 segundos.
- **[RNF10] Tecnologia:** MySQL 8.0, backend em Node.js LTS 22 com Express e frontend em React 19, conforme a infraestrutura informada pelo laboratório.

## 3. Estratégia de Recuperação de Desastres

| Falha | O que acontece | Comportamento das telas |
| :--- | :--- | :--- |
| Banco de dados fora do ar | A API responde `503 Sistema temporariamente indisponível`; transações incompletas sofrem *rollback*, então nenhuma senha fica pela metade | **Totem:** mostra a mensagem e "Procure a recepção". **Guichê:** mostra o aviso; o botão **Atualizar** busca o estado real quando o banco volta. **Painel:** mantém a última lista e mostra "Sem conexão. O painel pode estar desatualizado." |
| API fora do ar ou rede caída | O frontend desiste após 5 s | Mesmas mensagens acima. O painel tenta de novo a cada 0,5 s e volta sozinho quando a API responde |
| API reiniciada | As sessões ficam em memória e são perdidas | O guichê volta para a tela de login; ao entrar de novo, recupera a senha que estava em andamento. Ao iniciar, a API refaz o descarte das senhas de dias anteriores |
| Clique duplo ou dois guichês ao mesmo tempo | Trava da fila (RNF04) | Cada senha vai para um único guichê; o totem bloqueia os botões enquanto emite |

**Recomendações para produção**, ainda não automatizadas no projeto:
- backup diário do banco (`mysqldump laboratorio`);
- executar a API como serviço que reinicia sozinho em caso de queda;
- manter o MySQL em servidor separado, com réplica.

## 4. Rastreabilidade dos desafios da especificação

| Desafio da especificação | Onde é atendido |
| :--- | :--- |
| Login só para o AA, com um único gestor | RF07, RF10, RNF06 |
| Dois ou mais AA chamando ao mesmo tempo | RNF04 |
| Quantificar e acompanhar o desempenho | RF09 (relatório de desempenho) |
| Áudio com prioridade, sequencial e guichê | RF05 |
| Botão "Chamar Novamente" com "Última chamada" | RF03, RF05 |
| Máquina de estados da senha | [`docs/models/uml/maquina_estados.md`](../models/uml/maquina_estados.md) |
| Recuperação de desastres | RNF05, RNF08 e seção 3 |
