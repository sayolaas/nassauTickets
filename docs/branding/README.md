# Identidade Visual — nassauTickets

![Logo do nassauTickets](logo.svg)

Arquivos: [`logo.svg`](logo.svg) (vetorial, use sempre que possível) e [`logo.png`](logo.png) (fundo transparente).

O símbolo é um **bilhete de senha** com os recortes laterais e a linha picotada, mostrando um código no formato usado pelo sistema (`SP 001`). O nome usa azul-marinho em "nassau" e verde-petróleo em "Tickets".

## Paleta de cores

As cores são as mesmas definidas em [`frontend/src/estilos/estilo.css`](../../frontend/src/estilos/estilo.css).

| Cor | Hex | Papel | Onde aparece |
| :--- | :--- | :--- | :--- |
| Verde-petróleo | `#0b6369` | Cor principal | Botões, títulos, metade esquerda do painel |
| Azul-marinho | `#0b1930` | Texto e fundo escuro | Texto do sistema, lateral do painel |
| Areia | `#f3efe9` | Fundo claro | Fundo do totem, do guichê e da área do gestor |
| Âmbar | `#f2b544` | Destaque | Número do guichê e "Última chamada" no painel, alerta visual de nova chamada, foco no painel |
| Ferrugem | `#a34d00` | Foco | Contorno de foco do teclado nas telas claras |
| Amarelo-claro | `#fff1b8` | Aviso | Mensagem de falta de conexão no painel |
| Cinza | `#666666` | Desabilitado | Botões que não podem ser usados no estado atual |
| Branco | `#ffffff` | Texto sobre cor | Texto dos botões e do painel |

## Contraste (acessibilidade — RNF01)

Calculado pela fórmula de luminância da WCAG 2.1. Mínimos: **4,5:1** para texto normal, **3:1** para texto grande (a partir de 24 px, ou 18,7 px em negrito) e para contornos e ícones.

| Combinação | Contraste | Resultado |
| :--- | :--- | :--- |
| Texto `#0b1930` sobre `#f3efe9` | 15,33:1 | AAA |
| Títulos `#0b6369` sobre `#f3efe9` | 6,11:1 | AA |
| Botão: `#ffffff` sobre `#0b6369` | 6,99:1 | AA |
| Botão desabilitado: `#ffffff` sobre `#666666` | 5,74:1 | AA |
| Painel: `#ffffff` sobre `#0b1930` | 17,56:1 | AAA |
| Painel: `#ffffff` sobre `#0b6369` | 6,99:1 | AA |
| "Última chamada": `#f2b544` sobre `#0b1930` | 9,59:1 | AAA |
| Guichê no painel: `#f2b544` sobre `#0b6369` | 3,82:1 | AA para texto grande (o texto tem de 1,8 a 6 rem, em negrito) |
| Aviso: `#111111` sobre `#fff1b8` | 16,66:1 | AAA |
| Foco: `#a34d00` sobre `#f3efe9` | 5,07:1 | Passa (mínimo 3:1 para contornos) |
| Foco no painel: `#f2b544` sobre `#0b1930` | 9,59:1 | Passa |

## Tipografia

- Fonte: **DejaVu Sans**, com Verdana e a fonte sem serifa do sistema como alternativas. São fontes abertas, largas e bem legíveis de longe.
- O painel usa tamanhos que acompanham a tela (`clamp()`): o código da senha chega a 15 rem para ser lido do outro lado da sala de espera.
- Maiúsculas ficam reservadas ao painel da TV (títulos e número do guichê), para leitura à distância.

## Componentes e regras de uso

- **Botões**: verde-petróleo com texto branco, cantos de 6 px, área de toque grande. No totem eles ocupam a largura toda (`.grande`).
- **Estados**: botão cinza significa "não disponível agora". O guichê só libera os botões válidos para o estado da senha.
- **Alerta de chamada**: o painel pisca em âmbar 3 vezes em 1,8 s (abaixo do limite de 3 piscadas por segundo) e toca uma campainha. Quem configura "reduzir movimento" no sistema vê um destaque suave só.
- **Foco**: todo elemento recebe um contorno de 4 px afastado 2 px do botão, para quem navega pelo teclado.
- **Logo**: manter a proporção, usar sobre fundo claro (`#f3efe9` ou branco) e não trocar as cores.
