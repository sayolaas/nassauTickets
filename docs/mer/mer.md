# Modelo Entidade-Relacionamento (MER) — nassauTickets

Banco **MySQL 8**, criado pelo script [`backend/database/schema.sql`](../../backend/database/schema.sql) (banco `laboratorio`, charset `utf8mb4`).

![MER do nassauTickets](mer.png)

```mermaid
erDiagram
    USUARIOS |o--o{ SENHAS : "atende"
    GUICHES |o--o{ SENHAS : "recebe"
    USUARIOS {
        INT id PK
        VARCHAR(100) nome
        VARCHAR(50) login UK
        VARCHAR(200) senha_hash "hash scrypt, nunca a senha"
        BOOLEAN gestor
        TINYINT gestor_unico UK "gerada: 1 se gestor, senão NULL"
    }
    GUICHES {
        INT id PK
        INT numero UK
    }
    SENHAS {
        INT id PK
        VARCHAR(15) numero UK "ex.: 261127-SP001"
        ENUM tipo "SP, SE, SG"
        DATE data
        SMALLINT sequencia "1 a 999 por dia e tipo"
        ENUM estado "máquina de estados"
        DATETIME(3) emitida_em
        DATETIME(3) chamada1_em
        DATETIME(3) chamada2_em
        DATETIME(3) inicio_em
        DATETIME(3) fim_em
        INT usuario_id FK
        INT guiche_id FK
    }
    CONTROLE {
        TINYINT id PK "linha única (id = 1)"
        ENUM ultimo_tipo "SP, SE, SG"
        DATE ultima_data
    }
```

## Relacionamentos

| Relacionamento | Cardinalidade | Explicação |
| :--- | :--- | :--- |
| `usuarios` → `senhas` | 1 : 0..N | Um atendente atende várias senhas. A senha só ganha `usuario_id` quando é chamada (antes disso fica `NULL`). |
| `guiches` → `senhas` | 1 : 0..N | Um guichê recebe várias senhas. `guiche_id` também é preenchido na chamada. |
| `controle` | — | Tabela de uma linha só, sem relacionamentos. Funciona como "cadeado" da fila (`SELECT ... FOR UPDATE`) e guarda o último tipo chamado no dia, usado na alternância de prioridade (RN02). |

## Dicionário de dados

### `usuarios` — atendentes e gestor

| Coluna | Tipo | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador |
| `nome` | VARCHAR(100) | NOT NULL | Nome exibido na tela do guichê |
| `login` | VARCHAR(50) | NOT NULL, UNIQUE | Usuário de acesso |
| `senha_hash` | VARCHAR(200) | NOT NULL | `sal:hash` gerado com scrypt; a senha em texto puro nunca é gravada |
| `gestor` | BOOLEAN | NOT NULL, padrão FALSE | Indica se o usuário tem acesso à área do gestor |
| `gestor_unico` | TINYINT | GERADA (STORED), UNIQUE | Vale 1 para o gestor e NULL para os demais; como é UNIQUE, garante **um único gestor** |

### `guiches`

| Coluna | Tipo | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador |
| `numero` | INT | NOT NULL, UNIQUE | Número exibido no painel (ex.: Guichê 01) |

### `senhas` — cada senha emitida no totem

| Coluna | Tipo | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador |
| `numero` | VARCHAR(15) | NOT NULL, UNIQUE | Código `YYMMDD-PPSSS` (RN03), ex.: `261127-SP001` |
| `tipo` | ENUM('SP','SE','SG') | NOT NULL | Prioritária, Retirada de exames ou Geral (RN01) |
| `data` | DATE | NOT NULL | Dia da emissão; a sequência recomeça a cada dia |
| `sequencia` | SMALLINT | NOT NULL | Número do dia dentro do tipo (1 a 999) |
| `estado` | ENUM(...) | NOT NULL | `EMITIDA`, `AGUARDANDO`, `CHAMADA`, `CHAMADA_NOVAMENTE`, `EM_ATENDIMENTO`, `ATENDIDA`, `NAO_COMPARECEU`, `DESCARTADA` |
| `emitida_em` | DATETIME(3) | NOT NULL | Data e hora da emissão no totem |
| `chamada1_em` | DATETIME(3) | NULL | 1ª chamada pelo atendente |
| `chamada2_em` | DATETIME(3) | NULL | 2ª chamada ("Última chamada", RN05) |
| `inicio_em` | DATETIME(3) | NULL | Início do atendimento |
| `fim_em` | DATETIME(3) | NULL | Fim do atendimento ou registro de "não compareceu" |
| `usuario_id` | INT | FK → `usuarios.id`, NULL | Atendente que chamou a senha |
| `guiche_id` | INT | FK → `guiches.id`, NULL | Guichê onde a senha foi chamada |

Restrições extras: `UNIQUE (data, tipo, sequencia)` impede senhas repetidas no mesmo dia, e o índice `idx_fila (data, estado, tipo, sequencia)` acelera a busca da próxima senha.

### `controle` — cadeado da fila

| Coluna | Tipo | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | TINYINT | PK | Sempre 1 (linha única criada pelo script) |
| `ultimo_tipo` | ENUM('SP','SE','SG') | NULL | Último tipo chamado no dia |
| `ultima_data` | DATE | NULL | Dia a que `ultimo_tipo` se refere; em um novo dia a alternância recomeça |

## LGPD

Nenhuma tabela guarda dados pessoais do cliente: a senha é anônima (só tipo, número e horários). Os únicos dados pessoais são os dos funcionários (nome e login), com a senha protegida por hash.
