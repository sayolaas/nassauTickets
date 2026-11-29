# Diagrama de Sequência — da emissão à chamada no painel

```mermaid
sequenceDiagram
    autonumber
    actor C as Cliente
    participant T as Totem (React)
    actor A as Atendente
    participant G as Guichê (React)
    participant API as API (Node.js + Express)
    participant DB as MySQL
    participant P as Painel (React)

    C->>T: Escolhe o tipo (SP, SE ou SG)
    T->>API: POST /api/senhas {tipo}
    API->>DB: BEGIN + SELECT controle FOR UPDATE
    API->>DB: próxima sequência do dia + INSERT (AGUARDANDO)
    API->>DB: COMMIT
    API-->>T: {numero: "261127-SP001"}
    T-->>C: "Sua senha: 261127-SP001"

    A->>G: Clica em "Chamar próxima"
    G->>API: POST /api/atendimento/proxima (token)
    API->>DB: BEGIN + SELECT controle FOR UPDATE
    Note over API,DB: Se dois guichês clicam juntos, o segundo espera o COMMIT<br/>do primeiro: nunca recebem a mesma senha (RNF04)
    API->>DB: tipos com gente aguardando
    API->>API: regras.escolherTipo() (alternância RN02)
    API->>DB: UPDATE senha → CHAMADA, guichê, horário
    API->>DB: UPDATE controle (último tipo) + COMMIT
    API-->>G: senha CHAMADA
    G->>API: GET /api/fila (resumo da fila, RF02)

    loop a cada 0,5 s (RNF03)
        P->>API: GET /api/painel
        API->>DB: 5 últimas chamadas do dia
        API-->>P: lista
    end
    P->>P: Chamada nova: pisca, toca a campainha e fala a senha (RF05)
```

Arquivos envolvidos: [`servidor.js`](../../../backend/src/servidor.js) (rotas), [`servicos.js`](../../../backend/src/servicos.js) (transações e consultas), [`regras.js`](../../../backend/src/regras.js) (regras puras) e as telas em [`frontend/src/telas`](../../../frontend/src/telas).
