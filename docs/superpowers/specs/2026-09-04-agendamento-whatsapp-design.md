# Agendamento pelo WhatsApp e lembrete de 30 minutos

Data: 2026-09-04
Status: aprovado para implementação

## Problema

A agenda (`/crm/agenda`) só recebe lançamentos pela tela web. Quem está na rua
não tem como registrar um compromisso, e nada avisa o dono do evento quando a
hora se aproxima.

## Escopo

Duas peças, ligadas apenas pela tabela `agenda_eventos`:

1. Um ramo novo no workflow n8n `TIinformatica - Agente de Atendimento OS` que
   reconhece um funcionário pelo telefone e grava o compromisso que ele ditar
   por texto ou áudio.
2. Uma Edge Function `lembrete-agenda`, acionada por `pg_cron`, que manda um
   WhatsApp 30 minutos antes de cada evento.

Fora de escopo: cancelar ou remarcar pelo WhatsApp, consultar a agenda pelo
WhatsApp, adiar a partir do lembrete, vínculo do evento com cliente ou OS.

## Decisões

Cada uma destas foi uma bifurcação real, decidida pelo dono do produto:

**Identificação do funcionário — pelo telefone de origem.** Ele fala do
WhatsApp pessoal para o número da empresa, então a mensagem chega com
`fromMe = false`, no mesmo ramo de um cliente. O que o separa é uma consulta em
`users` por `whatsapp` com `recebe_whatsapp_os = true`. As alternativas
descartadas foram usar o aparelho da empresa (`fromMe = true`, que não diz
*qual* funcionário mandou) e provisionar uma segunda instância Evolution.

**Fallback — o agente de agenda atende tudo.** Quem tem a flag ligada passa a
falar sempre com o agente de agenda; se a mensagem não for de agendamento, ele
responde dizendo o que sabe fazer. Isso significa que um funcionário com a flag
ligada não consegue mais abrir OS pelo WhatsApp do número pessoal — é o preço
de não precisar de um classificador de intenção a cada mensagem.

**Lembrete — fixo em 30 minutos antes de `data_inicio`.** O campo `lembrar_em`
não é consultado. Como consequência, o campo "Lembrar em" sai do formulário da
tela web: manter um controle que não muda nada seria uma promessa falsa. A
coluna permanece no banco, sem uso, para não exigir migration destrutiva.

**Sem turno de confirmação.** O agente grava o evento assim que tem os dados,
sem repetir "confirma?" antes. Risco aceito: uma transcrição de áudio errada
entra na agenda direto. Se incomodar, acrescentar o turno é uma alteração
pequena e isolada no prompt e no IF.

## Parte A — ramo da agenda no n8n

### Onde entra

Depois da checagem de pausa (`/pausar` também silencia o agente de agenda) e
depois de o texto estar final — isto é, no ponto onde texto direto e áudio
transcrito convergem.

```
Tipo de Mensagem ──texto──┐
                          ├─> Mensagem Final ─> Busca Usuario Interno
Texto Transcrito ─────────┘                            │
                                              E Usuario Interno?
                                        TRUE ──┴── FALSE
                                          │           └─> Atendente de OS
                                  Agente de Agenda        (fluxo atual)
                                          │
                                Agendamento Completo?
                                 TRUE ─┴─ FALSE
                                   │       └─> Continua Conversa da Agenda
                            Prepara Evento
                                   │
                          Cria Evento na Agenda ─> agenda_eventos
                                   │
                          Confirma Agendamento
                                   │
                         Limpa Memoria da Agenda
```

### Nós

| Nó | Tipo | Papel |
|---|---|---|
| `Mensagem Final` | Set | Convergência única de texto e áudio. Os dois caminhos já entregam os mesmos 7 campos; este nó dá um nome estável para o resto do ramo referenciar com `$('Mensagem Final')`. |
| `Busca Usuario Interno` | Supabase | `users` onde `whatsapp` eq `telefone_formatado` e `recebe_whatsapp_os` eq `true`, limit 1, `alwaysOutputData` |
| `E Usuario Interno?` | IF | `id` não vazio |
| `Agente de Agenda` | AI Agent | Prompt próprio; resolve datas relativas com `$now.setZone('America/Sao_Paulo')` |
| `Memoria da Agenda` | Redis Chat | `sessionKey: agenda:{{telefone_digitos}}` — namespace separado da memória de OS, que usa o telefone puro |
| `Formato da Agenda` | Output Parser | `{ mensagem, agendar, titulo, detalhes, tipo, local, pessoa, data_inicio, data_fim }` |
| `Agendamento Completo?` | IF | `output.agendar === true` |
| `Prepara Evento` | Code | `data_fim` padrão de início + 1 h; carrega `usuario_id` do lookup |
| `Cria Evento na Agenda` | Supabase | insert em `agenda_eventos` |
| `Confirma Agendamento` | Evolution | confirmação com a data formatada |
| `Continua Conversa da Agenda` | Evolution | resposta enquanto falta informação |
| `Limpa Memoria da Agenda` | Redis delete | zera o contexto após gravar |

O `Modelo OpenAI` existente (gpt-5.4-mini) é reaproveitado por conexão.

### Contrato do agente

Campos obrigatórios antes de `agendar: true`: `titulo`, `tipo` e `data_inicio`.
`tipo` é um de `COMPROMISSO`, `REUNIAO`, `ANOTACAO`, `TAREFA`. `local`, `pessoa`
e `detalhes` são opcionais. `data_inicio` e `data_fim` saem em ISO 8601 com
offset `-03:00`.

## Parte B — lembrete

```
pg_cron (* * * * *)
  └─> net.http_post ──> Edge Function lembrete-agenda
                            ├─ SELECT agenda_eventos
                            │    ativo = true
                            │    lembrete_enviado_em IS NULL
                            │    data_inicio > now()
                            │    data_inicio <= now() + 30 min
                            ├─ join users → whatsapp
                            ├─ envia pelo Evolution (instância `ti informatica`)
                            ├─ UPDATE lembrete_enviado_em = now()
                            └─ INSERT agenda_notificacoes
```

A condição de tempo é uma **janela aberta**, não uma faixa de 29 a 31 minutos.
Um evento criado dez minutos antes da própria hora ainda recebe aviso na hora,
em vez de cair no vão entre duas execuções do cron.

O cron roda **de minuto em minuto**. Com aviso fixo de 30 minutos, um intervalo
de 5 faria o lembrete chegar em qualquer ponto entre 30 e 25 minutos antes.

`lembrete_enviado_em` é o que garante idempotência: sem essa coluna, um cron de
minuto em minuto manda a mesma mensagem trinta vezes.

Autenticação idêntica à `notifica-nova-os`: header `x-webhook-secret` com o
valor no Vault e `verify_jwt = false` no `config.toml`.

### Helpers compartilhados

`normalizaTelefone`, `enviaWhatsapp` e `formataData` passam a viver em
`supabase/functions/_shared/`. `normalizaTelefone` carrega a sutileza de só
remover o `55` inicial quando sobram dígitos suficientes — duplicar isso em
duas funções é garantir que uma das cópias vai divergir. Exige redeploy da
`notifica-nova-os` junto.

## Banco (migration 0005)

```sql
CREATE EXTENSION pg_cron;
ALTER TABLE agenda_eventos ADD COLUMN lembrete_enviado_em timestamptz;
CREATE INDEX ... ON agenda_eventos (data_inicio)
  WHERE lembrete_enviado_em IS NULL AND ativo;
CREATE TABLE agenda_notificacoes (...);  -- espelha os_notificacoes
SELECT cron.schedule('lembrete-agenda', '* * * * *', $$ ... net.http_post ... $$);
```

`agenda_notificacoes` repete a forma de `os_notificacoes`: `evento_id`,
`usuario_id`, `telefone`, `status` (`ENVIADO` | `ERRO` | `SEM_TELEFONE`),
`erro`, `provider_id`, `created_at`.

### Pré-requisito por ambiente, não versionável

```sql
select vault.create_secret('https://<ref>.supabase.co/functions/v1/lembrete-agenda',
       'edge_lembrete_agenda_url', 'URL da Edge Function do lembrete da agenda');
select vault.create_secret('<64 hex aleatorios>',
       'edge_lembrete_agenda_secret', 'Header x-webhook-secret da lembrete-agenda');
```

O mesmo valor do segundo segredo vai no secret `LEMBRETE_AGENDA_SECRET` do
projeto. O nome é próprio, e não `WEBHOOK_SECRET`, porque secrets de Edge
Function no Supabase são definidos por projeto e visíveis a todas as funções —
reaproveitar o nome faria `lembrete-agenda` e `notifica-nova-os` dividirem o
mesmo segredo, e rotacionar um rotacionaria os dois.

## Riscos conhecidos

**Telefone como string formatada.** O match usa `(34) 98832-2462`. Um cadastro
salvo sem máscara deixa de ser reconhecido e o funcionário cai no atendente de
OS. Mesma fragilidade que `Busca Cliente pelo Telefone` já tem.

**Funcionário perde o atendimento de OS pelo número pessoal.** Decorre da
decisão de fallback e vale para os dois usuários com a flag hoje ligada.

**Transcrição de áudio sem confirmação.** Decorre da decisão de não incluir o
turno de confirmação.

## Verificação

- `pnpm typecheck` e `pnpm build` limpos
- migration aplicada e `cron.job` com a entrada `lembrete-agenda`
- workflow n8n **publicado**, não apenas salvo como rascunho
- um evento de teste a 30 minutos no futuro produz uma linha em
  `agenda_notificacoes` com status `ENVIADO`
