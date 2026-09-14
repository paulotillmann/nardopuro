---
name: nardo-pure-design-system
description: >
  Design System oficial da NARDO PURO para aplicações de gestão empresarial.
  Use esta Skill sempre que criar, alterar, revisar ou refatorar interfaces,
  dashboards, módulos financeiros, vendas, faturamento, contas a pagar,
  contas a receber, cadastros, relatórios, tabelas, formulários, gráficos,
  componentes responsivos ou fluxos desktop/mobile da NARDO PURO.
version: "1.0.0"
language: pt-BR
---

# NARDO PURO — Design System Skill

## 1. Propósito

Esta Skill define a identidade visual, os princípios de UX/UI e as regras de
implementação da aplicação de gestão empresarial **NARDO PURO**.

A aplicação será utilizada em **desktop e mobile** e poderá conter, entre
outros, os seguintes módulos:

- Dashboard executivo
- Vendas
- Faturamento
- Produtos
- Clientes
- Fornecedores
- Contas a pagar
- Contas a receber
- Fluxo de caixa
- Financeiro
- Relatórios
- Indicadores
- Usuários e permissões
- Configurações

O sistema deve transmitir simultaneamente:

**sofisticação + confiança + clareza + eficiência + organização + modernidade**.

A identidade premium da marca nunca deve prejudicar a leitura, a velocidade de
uso ou a produtividade.

---

# 2. Regra de identidade oficial

O nome oficial da marca é:

# NARDO PURO

Não utilizar:

- NARDQ
- Nardo Pure
- Nardq Pure
- qualquer outra variação

Mesmo que algum arquivo de referência contenha grafia diferente, dentro da
aplicação, documentação, interface e código visual, considerar sempre
**NARDO PURO** como nome oficial.

---

# 3. Fonte visual da marca

A identidade desta Skill foi construída a partir da logomarca oficial fornecida
como referência.

Arquivo de referência recomendado:

`assets/nardo-pure-logo.jpeg`

Elementos visuais percebidos na marca:

- fundo preto profundo;
- dourado metálico;
- linhas ornamentais elegantes;
- estética de perfumaria e cosméticos premium;
- influência clássica/luxuosa;
- forte contraste entre preto e dourado;
- composição refinada e simétrica.

A aplicação NÃO deve reproduzir excesso de ornamentos da logomarca.
O sistema de gestão precisa reinterpretar a marca em uma linguagem digital
mais limpa, contemporânea e funcional.

---

# 4. Personalidade visual

A interface deve ser:

- premium;
- elegante;
- contemporânea;
- minimalista;
- corporativa;
- confiável;
- organizada;
- refinada;
- confortável para uso prolongado.

Evitar aparência:

- excessivamente decorativa;
- barroca;
- pesada;
- chamativa;
- neon;
- gamer;
- infantil;
- excessivamente futurista;
- genérica de template SaaS;
- totalmente preta em todas as telas;
- carregada de dourado.

O dourado é um **acento de marca**, e não a cor dominante de todas as superfícies.

---

# 5. Princípios obrigatórios

Toda tela deve respeitar estes princípios:

1. **Usabilidade antes da decoração**
2. **Legibilidade antes do luxo**
3. **Hierarquia visual clara**
4. **Consistência entre módulos**
5. **Desktop e mobile tratados como experiências próprias**
6. **Acessibilidade**
7. **Feedback visual imediato**
8. **Baixa carga cognitiva**
9. **Informação financeira fácil de comparar**
10. **Componentes reutilizáveis**

Nunca simplesmente reduzir uma tela desktop para caber no celular.

---

# 6. Paleta oficial

## 6.1 Cores extraídas/reinterpretadas da logomarca

A logomarca possui predominância de preto profundo e variações de dourado.

### Brand Gold

```css
--brand-gold-50:  #FBF6EA;
--brand-gold-100: #F6EACD;
--brand-gold-200: #ECD49C;
--brand-gold-300: #EAC881;
--brand-gold-400: #D9B36D;
--brand-gold-500: #C7A05D;
--brand-gold-600: #A3814C;
--brand-gold-700: #7C633D;
--brand-gold-800: #59472E;
--brand-gold-900: #3B2E1E;
```

Cor primária de marca:

```css
--brand-primary: #C7A05D;
```

Dourado claro de destaque:

```css
--brand-highlight: #EAC881;
```

Dourado escuro:

```css
--brand-primary-dark: #A3814C;
```

## 6.2 Preto e superfícies escuras

```css
--black-950: #090705;
--black-900: #0D0C0A;
--black-850: #141210;
--black-800: #1E1710;
--graphite-700: #2A2723;
```

Principal fundo escuro da marca:

```css
--brand-black: #090705;
```

## 6.3 Neutros claros para a aplicação

```css
--surface-page:      #F7F6F2;
--surface-card:      #FFFFFF;
--surface-subtle:    #F1EFEA;
--surface-hover:     #ECE9E2;
--border-light:      #E4E0D8;
--border-medium:     #D3CEC3;
```

## 6.4 Texto

```css
--text-primary:   #1B1916;
--text-secondary: #625E57;
--text-muted:     #8A857C;
--text-disabled:  #AAA59B;
--text-on-dark:   #F8F5EE;
--text-on-gold:   #17130D;
```

## 6.5 Cores semânticas

Cores semânticas não devem competir com o dourado da marca.

```css
--success:        #2E7D5B;
--success-bg:     #EAF5EF;

--warning:        #A86F18;
--warning-bg:     #FFF4DD;

--danger:         #B44242;
--danger-bg:      #FCECEC;

--info:           #3E6E8C;
--info-bg:        #EAF2F7;
```

Para valores financeiros:

- receita/entrada positiva: `--success`;
- despesa/saída: `--danger`;
- vencimento próximo: `--warning`;
- informação neutra: `--info`.

Nunca comunicar estado apenas por cor. Sempre combinar cor com texto, ícone,
rótulo ou forma.

---

# 7. Uso correto das cores

## Dourado

Usar em:

- botão primário;
- item ativo;
- bordas de destaque;
- indicadores selecionados;
- pequenos ícones;
- foco;
- links importantes;
- detalhes de branding;
- gráficos estratégicos;
- KPIs especiais.

Não usar dourado em:

- grandes blocos de texto;
- fundos extensos;
- todas as bordas;
- todos os ícones;
- todas as linhas de tabela;
- excesso de gráficos simultaneamente.

## Preto

Usar principalmente em:

- sidebar desktop;
- cabeçalho institucional;
- login;
- splash;
- áreas especiais da marca;
- modais premium pontuais.

A área principal do sistema deve preferencialmente ser clara para uso
prolongado.

---

# 8. Temas

## 8.1 Tema principal

O tema padrão recomendado é:

**Sidebar escura + área de trabalho clara**

Estrutura:

- sidebar: `#0D0C0A`;
- conteúdo: `#F7F6F2`;
- cards: `#FFFFFF`;
- destaque: `#C7A05D`;
- texto principal: `#1B1916`.

## 8.2 Dark mode

Dark mode pode existir, mas não deve ser assumido automaticamente.

Base recomendada:

```css
--dark-page:    #0D0C0A;
--dark-surface: #171410;
--dark-card:    #1D1914;
--dark-border:  #312B23;
--dark-text:    #F5F1E8;
--dark-muted:   #AAA399;
```

No dark mode, o dourado deve permanecer como acento e não virar uma fonte
brilhante em excesso.

---

# 9. Tipografia

## 9.1 Fonte principal da interface

Fonte oficial de UI:

# Inter

Fallback:

```css
font-family:
  Inter,
  ui-sans-serif,
  system-ui,
  -apple-system,
  BlinkMacSystemFont,
  "Segoe UI",
  sans-serif;
```

Usar Inter em:

- menus;
- formulários;
- tabelas;
- dashboards;
- números;
- relatórios;
- botões;
- mensagens;
- filtros;
- breadcrumbs;
- navegação;
- cards;
- mobile.

A Inter deve responder por aproximadamente **95% da interface**.

## 9.2 Fonte institucional

Fonte secundária:

# Cormorant Garamond

Fallback:

```css
font-family:
  "Cormorant Garamond",
  Georgia,
  serif;
```

Usar somente em:

- login;
- splash;
- telas institucionais;
- slogan;
- títulos especiais;
- campanhas;
- assinatura visual premium.

Nunca usar Cormorant Garamond em:

- tabelas;
- formulários;
- menus;
- valores financeiros;
- labels;
- botões;
- grandes quantidades de texto;
- navegação mobile.

---

# 10. Pesos tipográficos

Inter:

```text
400 — texto normal
500 — labels e navegação
600 — títulos, botões e números importantes
700 — KPIs, totais e destaque financeiro
```

Evitar `300` em interfaces, principalmente no mobile.

Cormorant Garamond:

```text
500 — título institucional
600 — título premium
```

---

# 11. Escala tipográfica desktop

```css
--text-xs:   12px;
--text-sm:   13px;
--text-base: 14px;
--text-md:   16px;
--text-lg:   18px;
--text-xl:   20px;
--text-2xl:  24px;
--text-3xl:  30px;
--text-4xl:  36px;
```

Recomendação:

- body: 14px ou 15px;
- label: 13px;
- tabela: 13px a 14px;
- título de página: 24px a 30px;
- KPI principal: 28px a 36px;
- subtítulo: 14px a 16px.

---

# 12. Escala tipográfica mobile

No mobile, priorizar leitura.

```css
--mobile-xs:   12px;
--mobile-sm:   14px;
--mobile-base: 16px;
--mobile-md:   17px;
--mobile-lg:   20px;
--mobile-xl:   24px;
--mobile-2xl:  28px;
--mobile-kpi:  30px;
```

Regras:

- texto de conteúdo: mínimo recomendado 16px;
- campos de formulário: mínimo 16px;
- botões: 15px a 16px, peso 600;
- labels: 13px a 14px, peso 500/600;
- KPI: 26px a 32px, peso 700;
- títulos: 20px a 28px;
- números críticos: peso 600 ou 700.

Não reduzir a fonte para "fazer caber".

Quando o conteúdo não couber:

- reorganizar;
- quebrar linha;
- usar disclosure;
- usar cards;
- usar scroll horizontal controlado apenas quando necessário.

---

# 13. Números e dados financeiros

Valores são elementos de primeira classe.

Para valores monetários:

```css
font-variant-numeric: tabular-nums;
```

Sempre que possível:

- alinhar valores à direita em tabelas;
- usar separador brasileiro;
- utilizar `R$ 1.234,56`;
- destacar totais;
- diferenciar entrada e saída sem exagero visual;
- preservar casas decimais;
- nunca truncar valor financeiro crítico.

KPIs devem apresentar:

1. rótulo;
2. valor;
3. comparação ou tendência quando disponível;
4. período;
5. contexto.

Exemplo:

```text
Faturamento
R$ 128.450,90
+8,2% vs. mês anterior
Setembro/2026
```

---

# 14. Espaçamento

Utilizar escala de 4px.

```css
--space-1:  4px;
--space-2:  8px;
--space-3:  12px;
--space-4:  16px;
--space-5:  20px;
--space-6:  24px;
--space-8:  32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
```

Padrão:

- gap pequeno: 8px;
- gap entre label e campo: 6px a 8px;
- gap de componentes: 12px a 16px;
- padding de card desktop: 20px a 24px;
- padding de card mobile: 16px;
- seção desktop: 24px a 32px;
- seção mobile: 20px a 24px.

---

# 15. Border radius

A marca é sofisticada, não excessivamente arredondada.

```css
--radius-sm:  6px;
--radius-md:  8px;
--radius-lg:  12px;
--radius-xl:  16px;
--radius-pill: 999px;
```

Usar:

- inputs: 8px;
- botões: 8px;
- cards: 12px;
- modais: 16px;
- chips: pill.

Evitar cards com radius 24px ou 32px sem necessidade.

---

# 16. Bordas

Padrão:

```css
border: 1px solid #E4E0D8;
```

Destaque ativo:

```css
border-color: #C7A05D;
```

Evitar bordas douradas em todos os cards.

---

# 17. Sombras

Sombras devem ser discretas.

```css
--shadow-sm:
  0 1px 2px rgba(20, 18, 16, 0.05);

--shadow-md:
  0 6px 18px rgba(20, 18, 16, 0.08);

--shadow-lg:
  0 16px 40px rgba(20, 18, 16, 0.12);
```

Uso:

- cards normais: `shadow-sm` ou sem sombra;
- dropdown: `shadow-md`;
- modal: `shadow-lg`.

Evitar sombras pretas pesadas.

---

# 18. Ícones

Preferir ícones lineares consistentes.

Bibliotecas adequadas:

- Lucide Icons;
- Phosphor Icons.

Não misturar várias famílias de ícones na mesma interface.

Regras:

- 16px: ação compacta;
- 18px: padrão;
- 20px: mobile;
- 24px: destaque;
- stroke coerente;
- ícones decorativos devem ser reduzidos.

---

# 19. Layout desktop

## Estrutura base

```text
┌──────────── Sidebar ────────────┬──────────────────────────────┐
│ Logo                            │ Topbar                       │
│ Dashboard                       ├──────────────────────────────┤
│ Vendas                          │ Breadcrumb / título          │
│ Financeiro                      │ Filtros / ações              │
│ Contas                          │                              │
│ Relatórios                      │ Conteúdo                     │
│ ...                             │ Cards / tabela / gráficos    │
│                                 │                              │
│ Usuário                         │                              │
└─────────────────────────────────┴──────────────────────────────┘
```

Sidebar recomendada:

```css
width: 248px;
background: #0D0C0A;
```

Sidebar recolhida:

```css
width: 72px;
```

Área de conteúdo:

```css
background: #F7F6F2;
```

Container:

```css
max-width: 1600px;
```

Em telas grandes, não esticar conteúdo indefinidamente.

---

# 20. Sidebar

A sidebar é um dos principais elementos de identidade.

Estado padrão:

- fundo preto/grafite;
- logo no topo;
- texto claro;
- ícones discretos;
- item ativo com dourado;
- hover suave.

Item ativo recomendado:

```text
ícone dourado
texto claro
indicador lateral dourado
fundo levemente mais claro
```

Evitar preencher o item inteiro com dourado brilhante.

---

# 21. Topbar desktop

Pode conter:

- breadcrumb;
- busca;
- período;
- notificações;
- atalhos;
- avatar;
- menu do usuário.

Altura sugerida:

```css
height: 64px;
```

Não sobrecarregar a topbar.

---

# 22. Layout mobile

Mobile deve ser tratado como produto próprio.

Prioridades:

- ações principais ao alcance do polegar;
- leitura rápida;
- cards;
- navegação reduzida;
- hierarquia forte;
- menos colunas;
- filtros em drawer/bottom sheet;
- áreas de toque confortáveis.

Nunca transformar toda tabela desktop diretamente em uma tabela minúscula.

---

# 23. Navegação mobile

Para módulos principais, preferir bottom navigation com até 5 itens.

Exemplo:

```text
Início
Vendas
Financeiro
Clientes
Mais
```

Altura recomendada:

```css
min-height: 64px;
```

Itens secundários ficam em "Mais" ou drawer.

A ação ativa pode usar dourado.

---

# 24. Header mobile

Altura aproximada:

```css
56px a 64px
```

Pode conter:

- voltar;
- título;
- ação contextual;
- menu.

Evitar breadcrumb longo no mobile.

---

# 25. Touch targets

Elemento interativo no mobile:

```css
min-width: 44px;
min-height: 44px;
```

Botão principal:

```css
min-height: 48px;
```

Campos:

```css
min-height: 48px;
```

Nunca criar ícones de ação minúsculos difíceis de tocar.

---

# 26. Cards

Cards são fundamentais no sistema.

Card padrão:

```css
background: #FFFFFF;
border: 1px solid #E4E0D8;
border-radius: 12px;
padding: 20px;
```

Mobile:

```css
padding: 16px;
```

Tipos:

- KPI;
- resumo financeiro;
- ação;
- status;
- cliente;
- venda;
- conta;
- gráfico;
- informação.

Evitar card dentro de card sem necessidade.

---

# 27. KPI Cards

Estrutura:

```text
[ícone opcional] Rótulo
R$ 128.450,90
↑ 8,2%
Período
```

Regras:

- valor é o elemento dominante;
- tendência é secundária;
- contexto de período sempre visível;
- não usar gradientes fortes;
- no máximo um detalhe dourado.

---

# 28. Botões

## Primário

```css
background: #C7A05D;
color: #17130D;
font-weight: 600;
border-radius: 8px;
```

Hover:

```css
background: #A3814C;
```

## Secundário

```css
background: #FFFFFF;
color: #1B1916;
border: 1px solid #D3CEC3;
```

## Ghost

Sem fundo; usado para ações leves.

## Danger

Usar vermelho semântico somente para ações destrutivas.

Não usar dourado para:

- Excluir;
- Cancelar;
- ações perigosas.

---

# 29. Inputs

Padrão:

```css
min-height: 40px; /* desktop */
border: 1px solid #D3CEC3;
border-radius: 8px;
background: #FFFFFF;
```

Mobile:

```css
min-height: 48px;
font-size: 16px;
```

Focus:

```css
border-color: #C7A05D;
box-shadow: 0 0 0 3px rgba(199, 160, 93, 0.16);
```

Sempre incluir label visível.

Placeholder nunca substitui label.

---

# 30. Formulários

Desktop:

- usar grid quando adequado;
- manter ordem lógica;
- 1 a 3 colunas conforme densidade;
- campos relacionados juntos.

Mobile:

- normalmente 1 coluna;
- campos empilhados;
- teclado correto por tipo;
- CTA principal facilmente acessível;
- não comprimir campos.

Para financeiro, usar máscaras e validação clara.

---

# 31. Select, autocomplete e filtros

Preferir autocomplete quando houver muitos itens.

Filtros:

Desktop:

- barra horizontal quando houver poucos;
- painel lateral quando complexos.

Mobile:

- bottom sheet;
- drawer;
- modal fullscreen quando necessário.

Sempre exibir indicação de filtros ativos.

---

# 32. Tabelas desktop

Tabelas são apropriadas para:

- financeiro;
- vendas;
- clientes;
- contas;
- relatórios.

Regras:

- cabeçalho claro;
- hover de linha discreto;
- valores alinhados à direita;
- ações no final;
- seleção consistente;
- paginação;
- ordenação;
- filtros;
- estado vazio;
- loading.

Cabeçalho:

```css
font-size: 12px;
font-weight: 600;
text-transform: none;
color: #625E57;
```

Não abusar de uppercase.

---

# 33. Tabelas no mobile

Primeira escolha:

**converter registros em cards/list items.**

Exemplo:

```text
Cliente: Maria Silva
Documento: 12345
Valor: R$ 1.250,00
Vencimento: 12/09/2026
Status: Em aberto

[Ver detalhes]
```

Usar tabela horizontal somente quando a relação entre colunas for essencial.

---

# 34. Status

Utilizar badges discretos.

Exemplos:

- Pago
- Em aberto
- Vencido
- Parcial
- Cancelado
- Pendente
- Faturado
- Rascunho

Badge:

```css
font-size: 12px;
font-weight: 600;
border-radius: 999px;
padding: 4px 8px;
```

Combinar cor + texto.

---

# 35. Gráficos

Gráficos devem priorizar leitura e comparação.

Usar principalmente:

- linha;
- área discreta;
- barra;
- barra horizontal;
- donut somente quando adequado;
- sparkline;
- ranking.

Evitar:

- 3D;
- efeitos brilhantes;
- muitas cores;
- sombras excessivas;
- gráficos decorativos.

---

# 36. Paleta de gráficos

Série principal:

```css
#C7A05D
```

Séries complementares:

```css
#3E6E8C
#6F8064
#8A6F8E
#A86F18
#625E57
#B44242
```

Grid:

```css
#E9E5DE
```

Labels:

```css
#625E57
```

Gráficos financeiros devem usar semântica quando fizer sentido:

- receita: verde;
- despesa: vermelho;
- comparação neutra: dourado/azul.

---

# 37. Dashboard

Dashboard executivo recomendado:

1. título + período;
2. filtros;
3. KPIs principais;
4. fluxo financeiro;
5. vendas/faturamento;
6. contas a pagar e receber;
7. rankings;
8. alertas;
9. últimas movimentações.

Evitar colocar tudo no primeiro viewport.

Priorizar o que exige decisão.

---

# 38. Dashboard mobile

Ordem sugerida:

1. saudação/título;
2. período;
3. saldo/faturamento principal;
4. KPIs em scroll horizontal controlado ou grid 2xN;
5. ações rápidas;
6. gráfico simplificado;
7. contas próximas;
8. últimas movimentações.

Não mostrar gráficos complexos em largura insuficiente.

---

# 39. Ações rápidas

Possíveis ações:

- Nova venda;
- Nova receita;
- Nova despesa;
- Novo cliente;
- Registrar pagamento;
- Emitir faturamento.

No mobile, considerar FAB apenas quando existir uma ação global dominante.

Não usar múltiplos FABs.

---

# 40. Modais

Desktop:

- largura entre 480px e 720px para formulários comuns;
- modais maiores apenas quando necessário.

Mobile:

- preferir fullscreen modal ou bottom sheet;
- evitar modal estreito centralizado em celular.

---

# 41. Empty states

Todo módulo deve prever estado vazio.

Deve conter:

- ícone discreto;
- título;
- explicação;
- CTA quando houver.

Exemplo:

```text
Nenhuma conta a receber encontrada

Cadastre sua primeira conta ou ajuste os filtros utilizados.

[Adicionar conta]
```

---

# 42. Loading

Preferir:

- skeleton;
- loading inline;
- progress contextual.

Evitar travar toda a interface para operações pequenas.

---

# 43. Feedback

Toda ação deve dar feedback.

Exemplos:

- salvo;
- atualizado;
- enviado;
- excluído;
- erro;
- validação;
- processamento.

Usar toast para feedback global breve.

Usar mensagem inline para erro de campo.

---

# 44. Confirmações

Confirmação é obrigatória para:

- exclusão;
- cancelamento;
- baixa irreversível;
- fechamento financeiro;
- ação em lote destrutiva.

Texto deve explicar consequência.

---

# 45. Acessibilidade

Obrigatório:

- contraste suficiente;
- foco visível;
- navegação por teclado em desktop;
- labels associadas a inputs;
- `aria-label` quando necessário;
- semântica HTML;
- tamanho de toque adequado;
- não depender apenas de cor.

Objetivo mínimo:

**WCAG 2.1 AA**.

Em texto normal, evitar dourado claro sobre fundo branco.

Quando dourado for usado como fundo de botão, usar texto escuro.

---

# 46. Responsividade

Breakpoints recomendados:

```css
--bp-sm:  640px;
--bp-md:  768px;
--bp-lg:  1024px;
--bp-xl:  1280px;
--bp-2xl: 1536px;
```

Interpretação:

- `< 640px`: mobile;
- `640–767px`: mobile largo;
- `768–1023px`: tablet;
- `1024px+`: desktop.

Nunca assumir que responsividade significa somente `width: 100%`.

---

# 47. Densidade da interface

Desktop:

- densidade moderada;
- adequado a uso administrativo;
- informações suficientes sem poluição.

Mobile:

- densidade reduzida;
- priorização;
- progressive disclosure;
- detalhes em tela própria.

---

# 48. Login

A tela de login pode explorar mais fortemente a identidade premium.

Permitido:

- fundo preto;
- logo dourada;
- detalhes ornamentais sutis;
- Cormorant Garamond em título;
- formulário limpo;
- contraste elevado.

Não transformar o login em peça publicitária carregada.

---

# 49. Logo

Regras:

- respeitar proporção;
- nunca deformar;
- não aplicar sombra pesada;
- não recolorir arbitrariamente;
- não usar sobre fundo sem contraste;
- manter área de respiro.

Em sidebar pequena, usar uma versão símbolo/monograma se disponível.

Se não houver versão simplificada oficial, não inventar uma nova logo sem
solicitação.

---

# 50. Microinterações

Usar animações rápidas e discretas.

Duração:

```css
--duration-fast: 120ms;
--duration-base: 180ms;
--duration-slow: 240ms;
```

Easing:

```css
cubic-bezier(0.2, 0, 0, 1)
```

Animar:

- hover;
- seleção;
- abertura de menu;
- drawer;
- modal;
- feedback.

Evitar animações decorativas longas.

---

# 51. Conteúdo e linguagem

Idioma padrão:

**Português do Brasil**

Tom:

- claro;
- profissional;
- direto;
- cordial;
- sem jargão desnecessário.

Exemplo correto:

`Conta salva com sucesso.`

Evitar:

`Operação realizada exitosamente.`

---

# 52. Datas

Padrão visual:

```text
10/09/2026
```

Quando necessário:

```text
10/09/2026 às 14:30
```

Internamente, preferir ISO 8601.

---

# 53. Moeda

Padrão:

```text
R$ 1.234,56
```

Negativo:

```text
-R$ 1.234,56
```

Nunca:

```text
R$1234.56
```

na interface pt-BR.

---

# 54. Percentuais

Exemplos:

```text
8,2%
12,5%
-3,4%
```

Comparações devem indicar contexto:

```text
+8,2% vs. mês anterior
```

---

# 55. Formato de componentes

Ao gerar novos componentes, priorizar API reutilizável.

Exemplos conceituais:

```text
Button
Input
Select
DatePicker
MoneyInput
StatusBadge
KpiCard
DataTable
FilterBar
EmptyState
Modal
Drawer
BottomSheet
Toast
Pagination
ChartCard
SectionHeader
PageHeader
```

Antes de criar novo componente, verificar se um equivalente já existe.

---

# 56. Tokens CSS recomendados

```css
:root {
  /* Brand */
  --np-gold-50: #FBF6EA;
  --np-gold-100: #F6EACD;
  --np-gold-200: #ECD49C;
  --np-gold-300: #EAC881;
  --np-gold-400: #D9B36D;
  --np-gold-500: #C7A05D;
  --np-gold-600: #A3814C;
  --np-gold-700: #7C633D;
  --np-gold-800: #59472E;
  --np-gold-900: #3B2E1E;

  --np-black: #090705;
  --np-black-soft: #0D0C0A;
  --np-graphite: #2A2723;

  /* Surface */
  --np-page: #F7F6F2;
  --np-card: #FFFFFF;
  --np-subtle: #F1EFEA;
  --np-hover: #ECE9E2;

  /* Border */
  --np-border: #E4E0D8;
  --np-border-strong: #D3CEC3;

  /* Text */
  --np-text: #1B1916;
  --np-text-secondary: #625E57;
  --np-text-muted: #8A857C;
  --np-text-disabled: #AAA59B;

  /* Semantic */
  --np-success: #2E7D5B;
  --np-warning: #A86F18;
  --np-danger: #B44242;
  --np-info: #3E6E8C;

  /* Radius */
  --np-radius-sm: 6px;
  --np-radius-md: 8px;
  --np-radius-lg: 12px;
  --np-radius-xl: 16px;

  /* Shadow */
  --np-shadow-sm: 0 1px 2px rgba(20,18,16,.05);
  --np-shadow-md: 0 6px 18px rgba(20,18,16,.08);
  --np-shadow-lg: 0 16px 40px rgba(20,18,16,.12);
}
```

---

# 57. Tailwind — referência de tema

Caso o projeto utilize Tailwind, mapear os tokens conceitualmente.

Exemplo:

```js
colors: {
  brand: {
    gold: "#C7A05D",
    "gold-light": "#EAC881",
    "gold-dark": "#A3814C",
    black: "#090705",
  },
  surface: {
    page: "#F7F6F2",
    card: "#FFFFFF",
    subtle: "#F1EFEA",
  }
}
```

Não duplicar valores aleatórios em componentes se já existir token.

---

# 58. Regras para IA/agente

Antes de gerar qualquer tela, o agente DEVE:

1. identificar o objetivo da tela;
2. identificar o usuário da tela;
3. identificar o dado mais importante;
4. identificar a ação principal;
5. verificar componentes existentes;
6. aplicar tokens desta Skill;
7. projetar desktop;
8. projetar comportamento mobile;
9. revisar acessibilidade;
10. revisar consistência;
11. revisar estados vazios/loading/erro;
12. validar números e formatos pt-BR.

---

# 59. Processo obrigatório de criação de telas

Para cada tela nova, pensar nesta sequência:

```text
Objetivo
→ Informação
→ Hierarquia
→ Fluxo
→ Componentes
→ Desktop
→ Mobile
→ Estados
→ Acessibilidade
→ Refinamento visual
```

Nunca começar por efeitos visuais.

---

# 60. Checklist desktop

Antes de concluir uma tela desktop:

- sidebar consistente;
- título de página claro;
- ação principal identificável;
- filtros organizados;
- conteúdo alinhado;
- espaçamento coerente;
- números legíveis;
- tabelas funcionais;
- feedback previsto;
- loading previsto;
- empty state previsto;
- erros previstos;
- foco de teclado visível;
- dourado usado com moderação.

---

# 61. Checklist mobile

Antes de concluir uma tela mobile:

- fonte principal >= 16px quando apropriado;
- inputs >= 16px;
- touch targets >= 44px;
- botão principal >= 48px;
- conteúdo não espremido;
- tabelas convertidas quando necessário;
- navegação adequada;
- filtros adaptados;
- KPIs legíveis;
- sem overflow acidental;
- sem hover como única forma de interação;
- CTA acessível;
- títulos curtos;
- números financeiros completos.

---

# 62. Padrão para módulos financeiros

Telas financeiras devem priorizar:

- saldo;
- total a pagar;
- total a receber;
- vencimentos;
- atrasos;
- competência;
- caixa;
- conciliação;
- status.

A leitura do dinheiro deve ser imediata.

Não esconder informações críticas atrás de tooltips.

---

# 63. Contas a pagar

Elementos recomendados:

- total em aberto;
- vencendo hoje;
- vencidas;
- pagas no período;
- fornecedor;
- categoria;
- vencimento;
- valor;
- status;
- forma de pagamento;
- centro de custo, se existir.

Mobile: usar cards/lista com valor e vencimento destacados.

---

# 64. Contas a receber

Elementos recomendados:

- total a receber;
- vencendo;
- vencidas;
- recebidas no período;
- cliente;
- documento;
- vencimento;
- valor;
- status.

Ações de baixa devem ser claras e confirmadas quando necessário.

---

# 65. Vendas

Priorizar:

- faturamento;
- quantidade;
- ticket médio;
- cliente;
- vendedor;
- status;
- pagamento;
- período.

Ação "Nova venda" deve ser facilmente encontrada.

---

# 66. Faturamento

Priorizar:

- faturado no período;
- pendente;
- cancelado;
- evolução;
- comparativo;
- documentos;
- situação.

Não confundir visualmente faturamento com recebimento.

---

# 67. Relatórios

Relatórios devem possuir:

- título;
- descrição;
- filtros;
- período;
- geração/exportação;
- resumo;
- tabela/gráfico;
- informação de atualização.

Para exportações:

- PDF;
- Excel/CSV quando pertinente.

---

# 68. Busca

Busca global, se implementada, deve:

- ser rápida;
- aceitar termos parciais;
- ter atalhos;
- agrupar resultados por categoria;
- destacar correspondência.

No mobile, pode ocupar tela inteira.

---

# 69. Permissões

A interface deve respeitar permissões.

Não mostrar ação que o usuário não pode executar quando isso gerar frustração,
salvo quando houver motivo para explicar indisponibilidade.

Ações bloqueadas devem ter tratamento coerente.

---

# 70. Segurança visual

Para ações sensíveis:

- destacar contexto;
- identificar registro;
- confirmar intenção;
- não permitir clique acidental.

Exemplo:

```text
Excluir conta

Você está prestes a excluir a conta "Fornecedor X — R$ 3.500,00".
Esta ação não poderá ser desfeita.

[Cancelar] [Excluir]
```

---

# 71. Componentes premium permitidos

Pode-se usar com moderação:

- linha dourada fina;
- brilho extremamente sutil;
- detalhe ornamental no login;
- textura quase imperceptível em tela institucional;
- serif em título de marca.

Nunca usar:

- glow dourado intenso;
- bordas metálicas em todos os componentes;
- gradiente dourado em textos de tabela;
- textura ornamental atrás de dados;
- excesso de serif.

---

# 72. Gradientes

Gradiente de marca é permitido apenas em áreas especiais.

Exemplo sutil:

```css
background:
  linear-gradient(
    135deg,
    #EAC881 0%,
    #C7A05D 50%,
    #A3814C 100%
  );
```

Uso permitido:

- splash;
- detalhe institucional;
- pequeno destaque premium.

Evitar em:

- tabelas;
- inputs;
- fundo principal;
- todos os botões;
- gráficos de dados.

---

# 73. Imagens

Quando a interface utilizar imagens de perfumaria/cosméticos:

- alta qualidade;
- iluminação sofisticada;
- fundo limpo;
- coerência com preto, creme e dourado;
- sem banco de imagem genérico evidente.

Em telas administrativas, imagem nunca deve competir com os dados.

---

# 74. Consistência

Se dois elementos executam a mesma função, devem ter:

- mesma aparência;
- mesmo nome;
- mesmo comportamento;
- mesma posição relativa quando possível.

Não inventar um novo estilo para cada módulo.

---

# 75. Anti-patterns

PROIBIDO:

- usar fonte ornamental em dados;
- dourado sobre branco com baixo contraste para textos pequenos;
- botão principal diferente em cada tela;
- excesso de cards;
- excesso de sombras;
- múltiplas escalas de radius sem regra;
- tabelas comprimidas no mobile;
- texto abaixo de 12px;
- input mobile abaixo de 16px quando puder provocar zoom;
- touch target abaixo de 44px;
- sidebar com dezenas de itens sem agrupamento;
- gráficos 3D;
- 10 cores num mesmo gráfico;
- usar apenas ícone sem tooltip/aria-label em ação ambígua;
- criar responsividade apenas com redução proporcional;
- duplicar componentes existentes;
- inventar novos HEX sem justificativa.

---

# 76. Preferência tecnológica

A Skill é independente de framework.

Pode ser aplicada em:

- React;
- Next.js;
- Vue;
- Angular;
- Svelte;
- Flutter Web;
- Bubble;
- aplicações no-code;
- interfaces geradas pelo Antigravity.

Quando o stack já estiver definido, respeitar os componentes e padrões do
projeto existente.

Não trocar tecnologia apenas por preferência estética.

---

# 77. Antigravity + Gemini

Quando usada no Antigravity com Gemini, esta Skill deve funcionar como
referência persistente do sistema visual.

O agente deve consultar esta Skill antes de:

- criar nova tela;
- alterar layout;
- criar componente;
- alterar cores;
- alterar tipografia;
- gerar dashboard;
- gerar mobile;
- criar gráfico;
- revisar UX/UI.

Se houver conflito entre uma geração nova e esta Skill, prevalece esta Skill,
salvo instrução explícita do usuário.

---

# 78. Hierarquia de decisões

Em caso de conflito, seguir esta ordem:

1. requisito funcional explícito do usuário;
2. acessibilidade e legibilidade;
3. consistência com o sistema existente;
4. regras desta Skill;
5. estética premium;
6. preferência visual secundária.

---

# 79. Evolução da Skill

A Skill pode evoluir conforme forem definidos:

- componentes reais;
- screenshots aprovados;
- logo vetorial;
- ícone oficial;
- padrões de gráficos;
- layouts aprovados;
- biblioteca de componentes;
- design tokens do código.

Quando um padrão for aprovado e recorrente, incorporá-lo como regra.

Nunca alterar a identidade central da NARDO PURO sem solicitação explícita.

---

# 80. Resumo operacional para o agente

Sempre que trabalhar na NARDO PURO:

```text
NARDO PURO = gestão empresarial premium.

Visual:
preto + creme + branco + dourado controlado.

UI:
Inter.

Institucional:
Cormorant Garamond.

Desktop:
sidebar escura + conteúdo claro.

Mobile:
reorganizar, não encolher.

Financeiro:
números muito legíveis + tabular nums.

Componentes:
limpos, consistentes, reutilizáveis.

Acessibilidade:
WCAG AA.

Dourado:
acento de marca, nunca excesso.

Resultado esperado:
sofisticação visual com produtividade de sistema corporativo.
```

---

# 81. Instrução final obrigatória

Ao gerar ou alterar qualquer interface da NARDO PURO:

**Não produza apenas uma tela bonita. Produza uma interface de gestão
empresarial funcional, responsiva, acessível, consistente e rápida de operar,
preservando a sofisticação premium da identidade NARDO PURO.**
