# Diagrama de Casos de Uso

```mermaid
flowchart LR
    cliente(["👤 Cliente"])
    atendente(["👤 Atendente"])
    gestor(["👤 Gestor"])
    relogio(["⏰ Sistema (relógio)"])

    subgraph sistema["nassauTickets"]
        uc1(["Retirar senha no totem"])
        uc2(["Acompanhar chamadas no painel"])
        uc3(["Entrar com login e guichê"])
        uc4(["Ver a fila de espera"])
        uc5(["Chamar próxima senha"])
        uc6(["Chamar novamente"])
        uc7(["Iniciar e finalizar atendimento"])
        uc8(["Registrar não comparecimento"])
        uc9(["Cadastrar atendente"])
        uc10(["Cadastrar guichê"])
        uc11(["Gerar relatórios diário e mensal"])
        uc12(["Descartar senhas no fim do expediente"])
    end

    cliente --- uc1
    cliente --- uc2
    atendente --- uc3
    atendente --- uc4
    atendente --- uc5
    atendente --- uc6
    atendente --- uc7
    atendente --- uc8
    gestor -. "também é atendente" .-> atendente
    gestor --- uc9
    gestor --- uc10
    gestor --- uc11
    relogio --- uc12
```

| Ator | O que faz | Tela |
| :--- | :--- | :--- |
| Cliente | Retira a senha sem informar dados pessoais e acompanha a chamada | Totem (`#totem`) e Painel (`#painel`) |
| Atendente | Faz login escolhendo o guichê, vê quantas senhas aguardam e conduz cada atendimento | Atendente (`#atendente`) |
| Gestor | Tudo o que o atendente faz, mais cadastros e relatórios (só existe um gestor) | Atendente (`#atendente`) → Área do gestor |
| Sistema | Marca como `DESCARTADA` quem ainda aguardava às 17h | Rotina do servidor |
