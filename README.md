# nassauTickets 

> **Sistema de Controle de Atendimento para Laboratório de Análises Clínicas**
> 
> Projeto acadêmico desenvolvido para a disciplina de Desenvolvimento Web da UNINASSAU.

---

##  Descrição e Objetivo

O **nassauTickets** é uma solução web desenvolvida para gerenciar, ordenar e otimizar o fluxo de atendimento em um Laboratório de Análises Clínicas. O sistema abrange a organização de senhas por meio de totems de autoatendimento até o controle de filas pelos atendentes, exibição pública de chamadas em painéis e geração de relatórios detalhados de auditoria e desempenho.

O objetivo do projeto é consolidar conhecimentos práticos em desenvolvimento web moderno, arquitetura de software, integração com APIs REST, manipulação de estados em **React**, organização colaborativa no **GitHub** e documentação estruturada.

---

##  Membros

| Nome | Matrícula | Papel |
| :--- | :--- | :--- |
| Fagner Célio Pereira Barreto | 01465577 | **Desenvolvedor** |
| Guilherme José Bezerra Coutinho | 01909302 | **Testador** |
| Heron Bezerra de Melo Santos | 01900978 | **Documentador** |
| Pedro Sayão Valença e Souza | 01897758 | **Scrum Master / Documentador** |
| Polyana Fernanda da Silva Alves | 01809854 | **Testador** |
| Yohanna Vitória Carneiro dos Santos | 01910666 | **Desenvolvedor** |


---

##  Tecnologias Utilizadas

### Frontend
- **React 19** 
- **JavaScript (ES6+)** / **JSX**
- **HTML5 & CSS3** 
- **Vite**
- **Comunicação: API Fetch (consumo da API REST em JSON)**

### Backend & Banco de Dados
- **Node.js 22 LTS com Express 5**
- **MySQL 8.0** (driver `mysql2`)
- **node:test** (testes automatizados das regras de negócio)

### Ferramentas & Versionamento
- **Git & GitHub** 
- **Visual Studio Code**

---

##  Arquitetura e Estrutura do Repositório

O projeto segue a estrutura obrigatória de diretórios exigida no repositório (com o script do banco em `database/` e o vídeo de apresentação na raiz):


```text
nassauTickets/
├── backend/          # API REST em Node.js + Express e regras de negócio
│   ├── src/          # servidor, rotas, serviços da fila, regras, relatórios e segurança
│   └── test/         # testes automatizados das regras (node --test)
├── database/         # schema.sql do MySQL (tabelas, restrições e dados iniciais)
├── docs/             # Documentação técnica e artefatos
│   ├── branding/     # Identidade visual, logos e paleta de cores
│   ├── mer/          # Modelo Entidade-Relacionamento do MySQL
│   ├── mockups/      # Protótipos das telas (Totem, Painel e Guichê)
│   ├── models/       # Modelos do sistema
│   │   └── uml/      # Diagramas UML e Máquina de Estados da Senha
│   └── requirements/ # Requisitos (RF, RNF, Regras de Negócio, LGPD, Acessibilidade)
├── frontend/         # Aplicação React executável (Vite)
│   └── src/telas/    # Totem, Painel, Atendente (guichê) e Gestor
├── apresentacao.mp4  # Vídeo de apresentação (menos de 1 minuto)
├── Testes_mysql.md   # Registro dos testes executados
├── .gitignore        # Padrão Node.js (ignora node_modules, .env, etc.)
├── LICENSE           # Licença MIT
└── README.md         # Documentação principal
```

---

##  Documentação

| Documento | Conteúdo |
| :--- | :--- |
| [Requisitos](docs/requirements/requisitos.md) | Requisitos funcionais (RF) e não funcionais (RNF) |
| [Regras de negócio](docs/requirements/regras_negocio.md) | Tipos de senha, prioridade, numeração, expediente e abandono |
| [MER e dicionário de dados](docs/mer/mer.md) | Tabelas, chaves, relacionamentos e restrições do MySQL |
| [Máquina de estados da senha](docs/models/uml/maquina_estados.md) | Estados e transições permitidas |
| [Casos de uso](docs/models/uml/casos_de_uso.md) | Cliente, atendente, gestor e rotinas do sistema |
| [Diagrama de sequência](docs/models/uml/sequencia_chamada.md) | Da emissão no totem à chamada no painel, com o controle de concorrência |
| [Telas do sistema](docs/mockups/README.md) | Totem, painel, guichê e área do gestor |
| [Identidade visual](docs/branding/README.md) | Logo, paleta, contraste e tipografia |
| [Testes](Testes_mysql.md) | Testes automatizados e roteiro de testes funcionais |

---

##  Vídeo de Apresentação

[▶️ apresentacao.mp4](apresentacao.mp4) — demonstração do sistema funcionando (menos de 1 minuto): totem, atendente, painel da TV e área do gestor.

---

##  Como Executar

A versão em execução usa a **API Node.js + Express** (`backend/src`), o **frontend React + Vite** (`frontend/src`) e o banco **MySQL** (`database/schema.sql`).

### Pré-requisitos
- **Node.js 22.12 ou superior** (o Vite 7 exige 20.19+ ou 22.12+)
- **MySQL 8.0 ou superior**
- **Git**

### 1. Clonar o repositório
```bash
git clone https://github.com/sayolaas/nassauTickets.git
cd nassauTickets
```

### 2. Criar o banco de dados
```bash
mysql -u root -p < database/schema.sql
```
Isso cria o banco `laboratorio`, as tabelas e os guichês 1, 2 e 3.

### 3. Configurar o backend
Crie o arquivo `backend/.env` (ele não vai para o Git):
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_do_mysql
DB_NAME=laboratorio
PORT=3000
# Senha inicial dos usuários "gestor" e "atendente" (mínimo 8 caracteres)
SENHA_INICIAL=defina_uma_senha
# true libera emitir/chamar senhas fora do expediente (7h às 17h), útil para testes
IGNORAR_EXPEDIENTE=false
```

### 4. Iniciar o backend (API na porta 3000)
```bash
cd backend
npm install
npm run usuarios   # apenas na primeira vez: cria os usuários gestor e atendente
npm start
```

### 5. Iniciar o frontend (porta 5173)
Em outro terminal:
```bash
cd frontend
npm install
npm run dev
```
O Vite repassa as chamadas `/api` para `http://localhost:3000`.

### 6. Acessar as telas
| Tela | Endereço | Acesso |
| :--- | :--- | :--- |
| Totem (retirada de senha) | http://localhost:5173/#totem | público |
| Painel da TV | http://localhost:5173/#painel | público (clique em "Ativar som" para ouvir as chamadas) |
| Atendente / Gestor | http://localhost:5173/#atendente | login `atendente` ou `gestor` com a `SENHA_INICIAL` |

Na tela do guichê aparece o resumo da fila por tipo. O login `gestor` também mostra a **Área do gestor**, com cadastro de atendentes e guichês e os relatórios diário/mensal.

### 7. Testes das regras de negócio
```bash
cd backend
npm test
```
