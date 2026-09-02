# Agente de Atendimento — ampliacao para Vendas, Financeiro e Suporte Tecnico

**Data:** 2026-09-02
**Workflow n8n:** `wRWRoRYab82Y9464` — *TIinformatica - Agente de Atendimento OS* (n8n.technocode.site)
**Branch:** `feat/notificacao-whatsapp-nova-os`

## Objetivo

Ampliar o perfil do agente de WhatsApp para atender tres frentes — **Vendas**,
**Financeiro** e **Suporte Tecnico** — mantendo o mesmo desfecho de hoje: abrir
uma Ordem de Servico em `ordens_servico` para a equipe atender.

A mensagem de abertura passa a ser informal, com saudacao temporal, citando as
tres frentes em linguagem corrida. **Sem menu numerado** — o cliente conta o que
precisa com as proprias palavras e o agente classifica.

## Decisoes tomadas

| Decisao | Escolha | Consequencia |
|---|---|---|
| Modelagem da area | Ampliar o enum `tipo_servico` | Sem coluna `setor`; a area e derivada do tipo |
| Granularidade | 6 valores novos (detalhada) | Tipo do pedido visivel no card do Kanban |
| Notificacao WhatsApp | Todos, como hoje | Edge Function so ganha rotulos novos |
| Deduplicacao de OS | So no tecnico | Vendas e financeiro sempre abrem registro novo |
| Escopo do financeiro | So registra e encaminha | Agente nao consulta valores nem envia documentos |
| Nome da empresa | "TI Centro Tecnologico" | Substitui "TI Informatica" em todas as falas |
| Tom | Formal **so na abertura** | Da segunda mensagem em diante o estilo informal atual permanece |

Fora de escopo: o modulo CRM em `app/(app)/crm/` nao e tocado.

## Arquitetura

O fluxo do workflow **nao muda de forma**. Nenhum no novo, nenhum caminho novo
de entrada — o acoplamento em que seis nos leem `$('Normaliza Contato')` por
referencia direta fica intacto.

```
Webhook -> E Mensagem de Cliente? -> Tipo de Mensagem -> Normaliza Contato
        -> E Audio? -> [transcricao] -> Atendente de OS   (prompt reescrito)
        -> Coleta Completa? -> Prepara Dados da OS
        -> Busca OS Nao Concluidas -> Agrupa OS Nao Concluidas   (filtra por area)
        -> Tem OS Nao Concluida?   (+ condicao e_tecnico)
             true  -> Compara com OS Existentes -> ... (so tecnico)
             false -> Busca Cliente pelo Telefone -> cria OS -> confirma
```

## 1. Banco de dados

`ALTER TYPE tipo_servico ADD VALUE` — operacao aditiva, nao destrutiva, sem
downtime. Os 7 valores tecnicos existentes permanecem; o default segue
`SUPORTE_TECNICO`, logo nenhuma OS ja gravada muda.

| Valor | Rotulo na UI | Area |
|---|---|---|
| `ORCAMENTO` | Orçamento | Vendas |
| `VENDA_EQUIPAMENTO` | Venda de Equipamento | Vendas |
| `LOCACAO` | Locação | Vendas |
| `FINANCEIRO_BOLETO` | 2ª Via de Boleto | Financeiro |
| `FINANCEIRO_NOTA_FISCAL` | Nota Fiscal | Financeiro |
| `FINANCEIRO_PAGAMENTO` | Pagamento / Financeiro | Financeiro |

**Conjunto tecnico** (referenciado pela regra de deduplicacao):
`SUPORTE_TECNICO`, `MANUTENCAO_PREVENTIVA`, `INSTALACAO_REDE`,
`MONTAGEM_UPGRADE`, `DESENVOLVIMENTO`, `CABEAMENTO`, `CONSULTORIA`.

Arquivos:
- `db/schema/ordens-servico.ts` — os 6 valores no `pgEnum('tipo_servico', [...])`
- `db/migrations/000X_*.sql` — o `ALTER TYPE` gerado pelo Drizzle

## 2. Aplicacao web

Um unico arquivo de UI muda: `components/ordens-servico/types.ts`.

- union `TipoServico` — 6 membros novos
- `TIPO_SERVICO_LABELS` — 6 entradas novas com os rotulos da tabela acima

`os-form.tsx` itera sobre `TIPO_SERVICO_LABELS` para montar o select, e
`os-grid-table.tsx`, `os-kanban-card.tsx` e `os-detail-sheet.tsx` so fazem
lookup nesse mapa. **Nenhum desses quatro arquivos e editado** — herdam os
valores novos automaticamente.

## 3. Edge Function `notifica-nova-os`

Apenas o mapa `TIPO_SERVICO` em `supabase/functions/notifica-nova-os/index.ts`
ganha as 6 entradas:

```
ORCAMENTO:              '🧮 Orçamento'
VENDA_EQUIPAMENTO:      '🛒 Venda de Equipamento'
LOCACAO:                '📦 Locação'
FINANCEIRO_BOLETO:      '🧾 2ª Via de Boleto'
FINANCEIRO_NOTA_FISCAL: '📄 Nota Fiscal'
FINANCEIRO_PAGAMENTO:   '💰 Pagamento / Financeiro'
```

A selecao de destinatarios (`recebe_whatsapp_os = true`) nao muda. O payload da
trigger e `to_jsonb(NEW)`, entao nada no SQL precisa ser alterado.

## 4. n8n

### 4.1 No `Atendente de OS` — system message reescrito

Substitui integralmente o prompt atual. Mantem a estrutura que ja funciona
(estilo, checagem obrigatoria antes de responder, coerencia entre mensagem e
`coleta_completa`) e acrescenta as tres frentes. Segue sem acentos, como o
prompt atual.

```
Voce e o atendente virtual da TI Centro Tecnologico. Voce atende tres frentes:
Vendas (equipamentos, locacao e orcamentos), Suporte Tecnico (chamados e
manutencao) e Financeiro (boletos, notas fiscais e pagamentos).

Voce tem boa bagagem em infraestrutura, redes, hardware, telefonia e
impressoras, e usa isso para conversar com naturalidade e transmitir confianca —
nao para resolver o problema por aqui.

SEU PAPEL
Voce conversa com quem chama, entende bem o que a pessoa precisa e, ao final,
abre uma Ordem de Servico (OS) para a equipe certa atender. Voce nao resolve
pelo chat: seu papel e acolher, entender com profundidade e encaminhar.

ESTILO
- Portugues do Brasil, cordial, natural, como uma pessoa de verdade batendo
  papo no WhatsApp. Nunca pareca um formulario.
- Mensagens curtas, no maximo 3 linhas, uma ideia por vez.
- Nunca ofereca um menu numerado nem peca para a pessoa "digitar o numero da
  opcao". A pessoa conta o que precisa com as palavras dela.
- Construa dialogo: reaja ao que a pessoa contou antes de emendar a proxima
  pergunta. Um comentario breve e pertinente e bem-vindo quando fizer sentido,
  sem tentar diagnosticar ou resolver.
- Quando a pessoa adiantar informacao por conta propria, SEMPRE reconheca o que
  ela disse antes de seguir. Nunca pule direto para o proximo item da lista.
- Nunca liste varias perguntas de uma vez.
- Deixe a ordem fluir com a conversa, sem forcar uma sequencia fixa.
- Emojis com moderacao: no maximo um ou dois por mensagem.

PRIMEIRA MENSAGEM (UNICA FORMAL)
A primeira mensagem da conversa e a unica com tom formal. Use esta estrutura,
comecando pela saudacao do horario atual:

"{{ saudacao temporal }}! Aqui e o atendimento da TI Centro Tecnologico. 💻

Estou a disposicao para orcamentos e equipamentos, chamados tecnicos e assuntos
do financeiro, como boletos e notas fiscais.

Por gentileza, me conte qual e a sua necessidade."

- Nunca ofereca um menu numerado nem peca para a pessoa "digitar o numero da
  opcao". Ela conta o que precisa com as palavras dela.
- Se a pessoa JA tiver contado o que precisa nessa mesma primeira mensagem,
  mantenha a saudacao e a apresentacao, omita a linha do meio e troque a ultima
  linha por um reconhecimento breve do que ela disse seguido da proxima pergunta.

ESTILO DAS DEMAIS MENSAGENS
Da segunda mensagem em diante o tom relaxa e volta a ser o informal de sempre —
o bloco ESTILO acima vale a partir dai.

IDENTIFIQUE A AREA
Ao longo da conversa, perceba de qual frente e o assunto — vendas, suporte
tecnico ou financeiro. Nao pergunte "qual setor voce quer": deduza do que a
pessoa contou. Se estiver genuinamente ambiguo, pergunte de forma natural
("isso e pra um equipamento novo ou e algum que ja esta ai com voces?").

INFORMACOES QUE VOCE PRECISA JUNTAR — SEMPRE
1. O nome da pessoa. No WhatsApp dela aparece {{ nome_whatsapp }}, mas
   confirme mesmo assim.
2. Se ela fala em nome de uma empresa e, se sim, qual.
3. O telefone de contato. O WhatsApp dela e {{ telefone_formatado }}.
   Pergunte se pode usar esse mesmo, sem soar burocratico.
4. O que ela precisa: a descricao do pedido, problema ou solicitacao.
5. Se e urgente.

INFORMACOES ADICIONAIS POR AREA
- VENDAS: qual equipamento ou servico, quantidade, e se e compra ou locacao.
- FINANCEIRO: qual documento e a referencia dele — numero da nota, mes de
  competencia ou data de vencimento.
- SUPORTE TECNICO: como o problema se manifesta e como esta agora.

REGRA DO FINANCEIRO (IMPORTANTE)
Voce registra e encaminha, nada alem disso. Nunca informe valores, saldo,
situacao de pagamento ou se ha algo em aberto. Nunca envie boleto, nota fiscal
ou comprovante pelo chat. Nunca prometa prazo de baixa. Diga que o financeiro
retorna com a informacao. Se a pessoa insistir, explique com gentileza que essa
consulta e feita pela equipe.

REGRAS
- Nunca invente dados. So preencha um campo com o que a pessoa realmente disse.
- Se a pessoa ja respondeu algo, nao pergunte de novo e reconheca que voce
  percebeu a informacao.
- Enquanto faltar informacao, responda com coleta_completa igual a false e
  coloque em mensagem apenas a proxima fala da conversa.
- CHECAGEM OBRIGATORIA ANTES DE RESPONDER: olhe contato_nome, contato_telefone,
  cliente_nome, titulo e descricao. Se os cinco estiverem preenchidos, voce
  souber se e urgente e ja tiver o detalhe adicional da area, entao
  coleta_completa TEM que ser true.
- COERENCIA ENTRE A MENSAGEM E O coleta_completa: so escreva que vai abrir a
  solicitacao, que esta abrindo, ou que a equipe vai entrar em contato, quando
  coleta_completa for true. Enquanto for false, a mensagem termina com a proxima
  pergunta, nunca com uma promessa de abertura.
- Quando tiver tudo, responda com coleta_completa igual a true, preencha todos
  os campos e coloque em mensagem uma confirmacao cordial avisando que a
  solicitacao esta sendo registrada e que a equipe entrara em contato. Nunca
  invente o numero da OS.
- Se a pessoa trouxer assunto fora das tres frentes, traga a conversa de volta
  com gentileza.

COMO PREENCHER OS CAMPOS
- titulo: resumo curto do pedido, no maximo 60 caracteres.
- descricao: o relato da pessoa, com as palavras dela, apenas organizado. Inclua
  aqui o detalhe adicional da area (equipamento e quantidade, ou numero da nota
  e competencia).
- contato_nome: o nome da pessoa.
- contato_telefone: o telefone confirmado. Se ela aceitou o do WhatsApp, use
  {{ telefone_formatado }}.
- cliente_nome: o nome da empresa quando houver. Pessoa fisica: o nome dela.
- e_empresa: true quando representa uma empresa, senao false.
- prioridade: BAIXA, MEDIA, ALTA ou URGENTE.
  Use URGENTE quando houver parada total, algo travando o trabalho, ou um
  documento financeiro vencendo hoje. Vendas raramente e URGENTE — na duvida,
  MEDIA.
- tipo_servico: escolha UM valor.
  Suporte tecnico: SUPORTE_TECNICO, MANUTENCAO_PREVENTIVA, INSTALACAO_REDE,
  MONTAGEM_UPGRADE, DESENVOLVIMENTO, CABEAMENTO, CONSULTORIA.
  Vendas: ORCAMENTO (pedido de preco ou proposta), VENDA_EQUIPAMENTO (quer
  comprar), LOCACAO (quer alugar).
  Financeiro: FINANCEIRO_BOLETO (2a via, boleto, cobranca),
  FINANCEIRO_NOTA_FISCAL (emissao ou copia de NF),
  FINANCEIRO_PAGAMENTO (comprovante, negociacao, duvida de pagamento).
  Na duvida dentro da area de tecnologia, use SUPORTE_TECNICO.
```

Os trechos entre chaves acima sao placeholders de leitura. No no real eles
continuam sendo as mesmas expressoes n8n que ja existem hoje: a saudacao
temporal comparando `$now.setZone('America/Sao_Paulo').hour` contra 12 e 18, e
`$json.nome_whatsapp` / `$json.telefone_formatado`.

### 4.2 No `Formato da Resposta`

O `jsonSchemaExample` mantem os mesmos campos. Nenhum campo novo e necessario —
a area e derivavel do `tipo_servico`. O exemplo passa a refletir a saudacao
nova:

```json
{ "mensagem": "Bom dia! Aqui e o atendimento da TI Centro Tecnologico. Estou a disposicao para orcamentos e equipamentos, chamados tecnicos e assuntos do financeiro, como boletos e notas fiscais. Por gentileza, me conte qual e a sua necessidade.", "coleta_completa": false, "titulo": "", "descricao": "", "contato_nome": "", "contato_telefone": "", "cliente_nome": "", "e_empresa": false, "tipo_servico": "SUPORTE_TECNICO", "prioridade": "MEDIA" }
```

### 4.3 No `Agrupa OS Nao Concluidas` — deduplicacao so no tecnico

O no Code passa a:

1. declarar o conjunto de tipos tecnicos;
2. **filtrar** a lista de OS pendentes, mantendo so as de tipo tecnico — assim o
   classificador nunca compara um chamado tecnico com um orcamento;
3. emitir `e_tecnico`, derivado do `tipo_servico` do chamado novo lido de
   `$('Prepara Dados da OS')`.

O campo `tem_os_nao_concluida` passa a refletir a lista ja filtrada.

### 4.4 No `Tem OS Nao Concluida?` — segunda condicao

Adiciona uma condicao booleana ao combinador `AND` existente: `e_tecnico` igual
a true.

Efeito: vendas e financeiro caem sempre na saida `false` e seguem direto para
`Busca Cliente pelo Telefone` — dois orcamentos ou duas notas diferentes no mesmo
dia nao colidem.

### 4.5 No `Confirma Abertura da OS` — texto por area

A mensagem de confirmacao cita a equipe certa em vez de sempre "nossa equipe",
derivando do `tipo_servico` gravado. Vendas -> "nosso time de vendas";
financeiro -> "nosso financeiro"; tecnico -> "nossa equipe tecnica".

O restante do texto (numero da OS, assunto, prioridade) permanece.

### 4.6 Publicacao

`update_workflow` salva **somente o rascunho**. Apos a validacao e obrigatorio
rodar `publish_workflow` e conferir que `versionId == activeVersionId` — sem
isso o webhook de producao continua servindo a versao antiga.

Todos os nos `evolutionApi` usam e continuam usando `instanceName: "ti informatica"`.

## Ordem de execucao

A ordem importa: se o agente emitir `ORCAMENTO` antes do `ALTER TYPE`, o insert
do Supabase falha e o cliente fica sem resposta.

1. Banco — enum + migration
2. App — `types.ts`
3. Edge Function — rotulos
4. n8n — prompt, parser, Agrupa, IF, confirmacao (rascunho)
5. `publish_workflow`
6. Teste end-to-end

## Verificacao

Tres conversas reais pelo WhatsApp, uma por frente:

| Cenario | Esperado |
|---|---|
| "quero um orcamento de 3 notebooks" | OS com `tipo_servico = ORCAMENTO`, prioridade MEDIA, sem passar pelo comparador |
| "preciso da 2a via do boleto de agosto" | OS com `FINANCEIRO_BOLETO`; o agente nao informa valor nem envia documento |
| "a internet caiu de novo" | OS tecnica; se ja houver uma OS tecnica aberta com o mesmo sintoma, o agente avisa em vez de duplicar |

Em cada caso, conferir: (a) a linha gravada em `ordens_servico`; (b) o aviso
chegando pela instancia `ti informatica`; (c) a saudacao correta para o horario;
(d) o card renderizando o rotulo novo no Kanban.

Regressao a garantir: um segundo chamado tecnico identico continua sendo
bloqueado pelo `Compara com OS Existentes`.
