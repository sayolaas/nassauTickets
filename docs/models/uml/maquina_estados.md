# Diagrama de Máquina de Estados da Senha

```mermaid
stateDiagram-v2
    [*] --> EMITIDA : Cliente retira a senha no Totem
    EMITIDA --> AGUARDANDO : Entra na fila do banco de dados
    AGUARDANDO --> CHAMADA : Atendente clica em "Chamar Próxima"
    AGUARDANDO --> DESCARTADA : Fim do expediente (17h) sem ser chamada

    CHAMADA --> CHAMADA_NOVAMENTE : Cliente não aparece (1ª rechamada)
    CHAMADA --> EM_ATENDIMENTO : Cliente comparece ao guichê

    CHAMADA_NOVAMENTE --> EM_ATENDIMENTO : Cliente comparece
    CHAMADA_NOVAMENTE --> NAO_COMPARECEU : Cliente ausente após 2º chamado

    EM_ATENDIMENTO --> ATENDIDA : Atendente finaliza o serviço
    NAO_COMPARECEU --> [*]
    ATENDIDA --> [*]
    DESCARTADA --> [*]
```

## Estados

São os 7 estados pedidos na especificação (`EMITIDA` a `NAO_COMPARECEU`) mais `DESCARTADA`, que representa a regra "caso sobrem senhas, estas deverão ser descartadas" no fim do expediente.

| Estado | Significado | Botão / evento que leva a ele |
| :--- | :--- | :--- |
| `EMITIDA` | Senha gerada no totem | Toque em Prioritária, Geral ou Retirada de exames |
| `AGUARDANDO` | Na fila, esperando ser chamada | Automático, logo após a emissão |
| `CHAMADA` | Exibida no painel com o guichê | **Chamar próxima** |
| `CHAMADA_NOVAMENTE` | 2ª e última chamada; o painel mostra "Última chamada" (RN05) | **Chamar novamente** |
| `EM_ATENDIMENTO` | Cliente no guichê | **Iniciar atendimento** |
| `ATENDIDA` | Atendimento concluído | **Finalizar atendimento** |
| `NAO_COMPARECEU` | Cliente não apareceu após a 2ª chamada | **Não compareceu** |
| `DESCARTADA` | Não foi chamada até o fim do expediente (RN04) | Rotina do servidor que roda ao iniciar e a cada minuto |

As transições permitidas ficam no objeto `TRANSICOES` de [`backend/src/regras.js`](../../../backend/src/regras.js); qualquer outra mudança de estado é recusada pela API.
