# Importação da aba "Vendas" da planilha de controle de estoque

Data: 2026-09-13
Fonte: `import/PLANILHA CONTROLE DE ESTOQUE.xlsx`, aba `Vendas` (linhas 3–62)

## Objetivo

Carregar no banco os 60 registros de venda da planilha, criando o cadastro de
vendedores (tabela nova) e populando clientes, formas de pagamento, vendas,
itens de venda e contas a receber, com os vínculos corretos entre as tabelas.

## Estado inicial do banco

| Tabela | Registros |
|---|---|
| `produtos` | 82 |
| `users` | 1 |
| `clientes`, `formas_pagamento`, `vendas`, `venda_itens`, `contas_receber` | 0 |

## Formato da planilha

Nível **item**: cada linha é um produto vendido. 13 colunas — VENDEDORA,
CÓDIGO DO PRODUTO, DESCRIÇÃO DO PRODUTO, CLIENTE, QUANTIDADE, FORMA DE PG,
VALOR PAGO, VALOR A PAGAR, PREÇO UNITÁRIO, DESCONTO, CUSTO DO ITEM,
LUCRO DO ITEM, PAGAMENTO.

Não há coluna de data.

## Decisões

1. **Tabela `vendedores` nova**, e `vendas.vendedor_id` deixa de apontar para
   `users.id` (text) e passa a apontar para `vendedores.id` (uuid). `vendas`
   está vazia, então a migração é limpa. `vendedores.usuario_id` liga o
   vendedor ao usuário do sistema quando houver correspondência.
2. **Uma venda por linha** da planilha (leitura literal), cada uma com um
   único item. 60 vendas, 60 itens.
3. **Os 8 produtos sem código são cadastrados** em `produtos`, com
   `codigo_ean` nulo, `preco_custo` 0 e `estoque_atual` 0.
4. **Clientes entre parênteses viram clientes próprios.** `Lena (Renata)` →
   cliente Renata, com "Lena" registrado em `observacoes` como intermediária.
   Idem `Valentina (lena)`, `Rayssa (lena)`, `Lena (Sirley)`.
5. **`data_emissao` = 2026-09-01** para todas as vendas.
6. **Status mapeado + contas a receber geradas.** PAGO → `VENDA`/`FATURADA`.
   A RECEBER e PAGO PARCIALMENTE → `VENDA`/`APROVADA`. Toda venda com valor
   > 0 gera um título em `contas_receber` cobrindo o valor total, com
   `valor_pago` e `saldo_devedor` refletindo a planilha.
7. **`valor_total` = VALOR PAGO + VALOR A PAGAR.** O PREÇO UNITÁRIO vai para
   o item e a diferença vira desconto ou acréscimo no cabeçalho.
8. **Linhas 58, 61 e 62 entram com valor zero**, com a origem registrada em
   `observacoes`. Os clientes `RETIRADA` e `Grazi` são criados.
9. **O estoque não é tocado** — nem `produtos.estoque_atual`, nem
   `movimentacoes_estoque`. O saldo da planilha já é posterior a estas vendas.

### Premissas assumidas

- `Mãe Luana` e `Mae da Luana` são a mesma pessoa (diferença só de acento e
  preposição) — unificadas em um cliente. `Sogra Luana` fica separada.
- `Alline` e `Alline Damasceno` ficam como clientes separados.
- `Adriana` e `ADRIANA` são a mesma vendedora.

## Schema

### Tabela nova: `vendedores`

```
id                   uuid    PK default random
codigo               int     identity, unique
nome                 text    NOT NULL
apelido              text
usuario_id           text    FK → users.id  ON DELETE SET NULL
cpf                  varchar(14)
telefone             varchar(20)
email                text
comissao_percentual  numeric(8,4) default 0
observacoes          text
ativo                bool    NOT NULL default true
created_at           timestamptz NOT NULL default now()
updated_at           timestamptz NOT NULL default now()
```

### Alteração: `vendas`

`vendedor_id` passa de `text` (FK → `users.id`) para `uuid`
(FK → `vendedores.id`, ON DELETE SET NULL). `vendedor_nome` permanece como
snapshot de texto.

## Transformação dos dados

### `vendedores` — 3 registros

| Nome | Linhas |
|---|---|
| Maria Gabriella | 30 |
| Grazi | 27 |
| Adriana | 3 |

`usuario_id` fica nulo (só existe um usuário no sistema, e não há
correspondência confiável por nome).

### `produtos` — +8 (82 → 90)

DECANTE YARA TOUS (34) · BODY SPLASH ATHEERI (130) · BODY SPLASH AFEEF (140) ·
CREME AFEEF (160) · CREME SABAH (160, derivado do valor pago — a planilha não
traz preço unitário) · BLOODY MARY (250) · BODY SPLASH (140) ·
FELICITA IS BELLE (350).

Os demais 32 EANs da planilha já existem em `produtos` e são casados por
`codigo_ean`.

### `formas_pagamento` — 6 registros

| Nome | Tipo | Variantes na planilha | Linhas |
|---|---|---|---|
| PIX | PIX | `Pix`, `pix`, `pix 05/09`, `pix dia 08/09`, `pix entrada` | 8 |
| Cartão de Crédito | Cartão Crédito | `Cartão`, `cartão`, `cartão 2x`, `cartão 3x`, `Cartão 4x` | 20 |
| PIX e Cartão | Misto | `Pix e Cartão` | 10 |
| Entrada + Parcelado | Crediário | `entrada dia 05 + 3x`, `entrada + 3x` | 15 |
| Dinheiro | Dinheiro | `Dinheiro` | 2 |
| Link de Pagamento | Outros | `Link de pagamento` | 1 |

O texto original da célula vai para `vendas.condicao_pagamento` quando
carrega informação além do nome da forma (parcelas, datas). Quatro linhas não
têm forma de pagamento (células vazias ou `*`) e ficam com
`forma_pagamento_id` nulo.

### `clientes` — 31 registros

(34 grafias distintas na planilha; viram 31 clientes após desmembrar os
parênteses e unificar `Mãe Luana` / `Mae da Luana`.)

Todos `tipo_pessoa = PF`, apenas o nome preenchido (a planilha não traz CPF,
telefone nem endereço). Clientes derivados de parênteses recebem
`observacoes` com a intermediária.

### `vendas` — 60 registros

```
tipo          = VENDA
status        = FATURADA  se PAGAMENTO = PAGO ou vazio
                APROVADA  se A RECEBER ou PAGO PARCIALMENTE
data_emissao  = 2026-09-01
valor_total   = VALOR PAGO + VALOR A PAGAR
subtotal      = PREÇO UNITÁRIO × QUANTIDADE  (ou valor_total quando o preço
                unitário está ausente)
desconto_valor = subtotal − valor_total   quando subtotal > valor_total
acrescimo      = valor_total − subtotal   quando subtotal < valor_total
```

`data_faturamento` preenchida nas FATURADA, `data_aprovacao` nas APROVADA.

A coluna DESCONTO da planilha mistura fração (`0,1` = 10%) e valor absoluto
(`43` = R$ 43) e por isso **não entra no cálculo** — é registrada em
`observacoes`. O desconto efetivo é o derivado da fórmula acima.

### `venda_itens` — 60 registros

Um por venda. `quantidade` da planilha (sempre 1, ou 0 nas linhas 61-62),
`preco_unitario` da planilha, `produto_descricao` como snapshot.

### `contas_receber` — 57 registros

Uma por venda com `valor_total > 0`, cobrindo o valor **total** da venda —
não só o saldo em aberto.

```
documento       = VDA-{numero da venda}/01
valor_original  = valor_total da venda
valor_pago      = VALOR PAGO da planilha
saldo_devedor   = VALOR A PAGAR da planilha
status          = LIQUIDADO          quando saldo_devedor = 0
                  LIQUIDADO_PARCIAL  quando pagou parte
                  ABERTO             quando não pagou nada
data_liquidacao = data_emissao nos LIQUIDADO; nulo nos demais
categoria       = Venda
data_vencimento = data_emissao nos LIQUIDADO (à vista);
                  2026-09-30 (último dia de setembro) em todo título que
                  ficou em aberto
```

Distribuição: 31 LIQUIDADO (R$ 9.635,00 pagos) · 2 LIQUIDADO_PARCIAL
(R$ 287,00 pagos, R$ 273,00 em aberto) · 24 ABERTO (R$ 8.710,00).

**Por que o título cobre o total e não só o saldo.** `getVendasAction`
deriva o status de pagamento exibido na tela a partir dos títulos da venda,
e trata "venda sem título" como A Receber
(`app/actions/vendas.ts`, ramo final do cálculo de `statusPagamento`). O
fluxo nativo do app (`gerarContasReceberVendaAction`) cria título para
qualquer venda com valor > 0, inclusive à vista — a venda passa a constar
como paga quando o título é liquidado. Gerar título só do saldo em aberto
deixaria as 33 vendas quitadas sem título nenhum, e todas apareceriam como
"A Receber" na tela. Além disso, os R$ 9.922,00 já recebidos não teriam
registro em lugar nenhum do financeiro.

As 3 vendas de valor zero (linhas 58, 61 e 62) não geram título — nem aqui
nem no fluxo nativo do app — e por isso continuam exibidas como "A Receber"
na tela de vendas.

### Linhas com tratamento especial

| Linha | Conteúdo | Tratamento |
|---|---|---|
| 58 | Grazi → cliente "Grazi", sem forma de pagamento nem valores, PAGO | Venda de valor 0, FATURADA, observação de uso próprio |
| 61-62 | ADRIANA → cliente "RETIRADA", sem quantidade/valor/status | Vendas de valor 0, FATURADA, observação de retirada de estoque |
| 49 | Adriana → Luciana Manoukian, pago 160, sem "a pagar" nem preço unitário | `valor_total` = 160, `subtotal` = 160 |

## Totais esperados

- 60 vendas / 60 itens / 57 títulos
- Valor pago: R$ 9.922,00
- Valor a receber: R$ 8.983,00
- Valor total: R$ 18.905,00

Status de pagamento exibido na tela de vendas: 31 PAGO · 2 PARCIAL ·
27 A RECEBER (24 títulos em aberto + as 3 vendas de valor zero).

## Mudanças de código

- `db/schema/vendedores.ts` — novo
- `db/schema/index.ts` — exporta o novo schema
- `db/schema/vendas.ts` — `vendedorId` vira uuid → `vendedores.id`
- `db/migrations/` — migration gerada por `drizzle-kit generate`
- `app/actions/vendas.ts` — `criarVendaAction` resolve o vendedor pelo
  usuário logado via `vendedores.usuario_id`; sem correspondência, grava
  `vendedor_id` nulo e mantém `vendedor_nome`
- `scripts/import-vendas-planilha.ts` — script de carga, transação única,
  idempotente, com modo `--dry-run`

Fora de escopo: tela de CRUD de vendedores.

## Verificação

Após a carga, conferir por query:

- contagem de linhas em cada tabela contra a tabela de totais acima
- `SUM(valor_total)` de `vendas` = 18905,00
- `SUM(saldo_devedor)` de `contas_receber` = 8983,00
- nenhuma venda com `vendedor_id` nulo
- nenhum `venda_itens` órfão
- `produtos` = 90, `estoque_atual` inalterado em relação ao estado inicial
