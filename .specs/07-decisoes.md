# 07 — Log de decisões

> Memória viva. Toda decisão de arquitetura/didática entra aqui, **datada**. É também um exemplar
> de SDD para os alunos (dogfooding — ver [`05-trilha-ia-sdd.md`](05-trilha-ia-sdd.md)).

## 2026-06-23 — Setup do projeto e fundação da `.specs/`
1. **Projeto criado:** material do curso *Java de Mercado: Arquitetura Orientada a Eventos & AWS*
   (Programa AI, continuidade do Fullstack). 12 sábados, 3 blocos. `ROADMAP.md` já existia na pasta
   e é o resumo executivo; a `.specs/` é a versão operacional.
2. **Alta referência de engenharia/design:** `../novo-material-fullstack` e
   `../programacao-iniciantes-v2`. Reaproveitar o **motor** (design system `shared/`, Motion via
   CDN, Remotion pré-renderizado, máquinas didáticas page-local com fallback offline, padrão
   olhinho, ligaduras OFF). **Trocar o registro** para sênior.
3. **Decisão de registro — ADAPTAR PARA SÊNIOR** (pergunta ao prof, 2026-06-23): manter o motor
   visual e o rigor, mas o público é experiente e a competência é **julgamento**. "Máquina
   didática" → **simulador de decisão/arquitetura**; BugZilla → **🔍 Anti-pattern do dia**; olhinho
   esconde a **refatoração/argumento-modelo**; labs são **Dirigir / Revisar PR / Defender-Refutar**.
   Tom adulto, sem gírias. Detalhe em [`02-padroes-didaticos.md`](02-padroes-didaticos.md).
   > Isso **inverte localmente** a regra global do workspace ("os alunos são iniciantes") — vale
   > só para `java-avancado/`. Registrado no `CLAUDE.md` do projeto.
4. **Escopo desta 1ª sessão — só a fundação `.specs/`** (pergunta ao prof): planejar antes de
   escrever HTML. `shared/` (fork dos irmãos com paleta Java/AWS) e o Cap 1 ficam para as próximas
   sessões.
5. **Dogfooding explícito — SIM** (pergunta ao prof): a própria `.specs/`/`CLAUDE.md` deste material
   viram artefato de aula (exemplo real de SDD). Escrever os docs como exemplares. Ver `05`.
6. **Estrutura de pastas planejada** e mapa dos 12 sábados em
   [`04-conteudo-curso.md`](04-conteudo-curso.md): 1 capítulo = 1 sábado, slugs definidos.
7. **Paleta:** definidas vars de marca (Java/Spring/RabbitMQ/Kafka/AWS + serviços) em
   [`01-design-system.md`](01-design-system.md). `--kafka` e cores de serviço AWS são *escolhas*
   (algumas marcas não publicam cor) — validar/ajustar ao montar o `shared/`.
8. **Diagramas de arquitetura** como novo eixo visual (SVG inline animável > imagem chapada): o
   aluno precisa ver a mensagem *andar* pelo sistema. É a versão sênior da máquina didática.

## 2026-06-23 (tarde) — Build inicial: nome novo, shared/, hub e Cap 1
1. **Nome do curso mudou** (pedido do prof, p/ vender mais): inclui **"Agentes de IA"**.
   Título curto: *Java de Mercado: Eventos, AWS & Agentes de IA*. Completo: *Arquitetura Orientada a
   Eventos, AWS & Desenvolvimento com Agentes de IA*. Propagado em ROADMAP, README, 00-overview,
   CLAUDE.md, hub e Cap 1. O eixo IA virou destaque comercial além de pedagógico.
2. **`shared/` forkado** do `../novo-material-fullstack/shared/` (styles, components, animations,
   scripts, motion-fx) — verbatim, só a **paleta** do `styles.css` foi adaptada: marcas Java/Spring/
   RabbitMQ/Kafka/AWS+serviços/Claude, orbs (java/claude/spring) e barra de progresso temáticas.
   `--kafka:#4e9c8f` e cores de serviço AWS são escolhas (validar se o prof quiser).
   > NÃO forkado: playground.js/css e tag-forge.js (não usados no registro sênior). Trazer depois se preciso.
3. **SVGs:** reaproveitados java/spring/aws/docker/postgresql/git/vscode do Fullstack. **Criados à mão:**
   `kafka.svg` (5 nós conectados em K), `rabbitmq.svg` (plug branco em quadrado laranja), `claude.svg`
   (burst clay 12 raios). Faltam ícones de serviço AWS (Lambda/SQS/SNS/DynamoDB/S3) — criar ao montar Blocos 3.
4. **`index.html` (hub) construído** — landing de venda: hero c/ logos, gancho da **inversão** (mock
   "revise o PR do agente" mostrando violação de SRP), fluxo SDD animado (`data-seq`), trilha de IA,
   3 blocos com 12 cards de sábado (só Sáb 1 ativo, resto `em-breve`), professor, CTA.
5. **Cap 1 construído** (`01-so-do-senior-e-java-moderno/`) no registro sênior: provocação (quiz de
   julgamento sobre imutabilidade), SDD (flow + spec-exemplo + CLAUDE.md + contexto + dogfooding),
   Java moderno (records+cópia defensiva, sealed+switch exaustivo, Optional/enum rico, **simulador
   "Record cabe aqui?"** page-local), **🔍 Anti-pattern do dia** (Anemic Model, olhinho c/ refatoração),
   **Lab** (🧭 Dirigir spec de ContaBancaria + 🔬 Revisar PR com violações no olhinho), resumo+gancho Sáb 2.
6. **Verificação OK:** `<pre>` 1/1 (hub) e 10/10 (cap), zero `</content>`, scan Python confirmou
   **zero seta-Unicode e zero `<`/`>` cru dentro de `<pre>`**; `→`/`-->` restantes são decorativos
   (botões, separadores de fluxo, comentários HTML). SVGs validados por parser XML. Aviso de IDE sobre
   `-&gt;` incluído no Cap 1 (1ª lambda/switch).

## 2026-06-23 (fim do dia) — Carrossel de divulgação + ⚠️ 8 vs 12 sábados
1. **Carrossel criado** em `divulgacao/index.html` — standalone, autoexplicativo (setas, dots, swipe,
   teclado, autoplay c/ barra de progresso, deep-link por `#n`, respeita prefers-reduced-motion).
   7 slides: capa → a inversão → eventos (Rabbit/Kafka) → nuvem (AWS) → agentes de IA (Claude) →
   professor (foto `assets/prof/image.png`, recorte circular) → CTA "EM BREVE". Usa os SVGs das logos
   e frases de impacto. Linka de volta pro hub ("site do curso ↗"). Verificado por screenshot headless.
2. **⚠️ DISCREPÂNCIA EM ABERTO — 8 vs 12 sábados.** O prof pediu o carrossel dizendo **"formação
   completa em 8 sábados"**; usei **8** na peça de divulgação (como pedido). Mas ROADMAP/.specs/hub/Cap 1
   estão modelados em **12 sábados** (3 blocos de 5+3+4). **PENDENTE decidir:** o curso virou 8 sábados
   (re-planejar conteúdo/blocos) ou o "8" é só enquadramento comercial? Não propaguei o 8 pro resto até
   o prof confirmar — só o carrossel usa 8. Provável ligação com a conversa de agenda (set/out + nov).
3. Foto do prof: 649×668 px, quase quadrada — recorte circular funcionou bem.
4. **Cards estáticos verticais p/ Instagram/WhatsApp** gerados a partir do mesmo conteúdo:
   `divulgacao/cards.html` é um **gerador parametrizável** (`?s=1..7&fmt=feed|story`); renderizado em
   headless (DSF=2) para `assets/divulgacao/feed-4x5/` (1080×1350 → PNG 2160×2700) e
   `story-9x16/` (1080×1920 → 2160×3840). 7 cards cada: capa, inversão (mock PR), eventos, nuvem, ia,
   professor (foto), cta "EM BREVE / 8 sábados". Rodapé de marca + "arraste →" (1–6) p/ virar carrossel de feed.
   ⚠️ `zsh` indexa arrays a partir de 1 — usar `bash` explícito ao nomear arquivos em loop (bug corrigido).
5. **Redesign dos cards (pedido do prof):** **P&B moderno/clean**, acento único **laranja Java** (#f89820),
   **fontes/logos/nome BEM maiores** (legível em mobile), **menos cara de IA** (sem robôs, sem roxo neon —
   slide de IA virou "Você dirige. A IA digita." + fluxo `spec→plan→execute→review`), e **sem** o kicker
   "continuidade do Fullstack". Logos monocromáticas via `filter:brightness(0) invert(1)` (brancas). ⚠️ esse
   filtro destrói logos de fundo preenchido — criado **`rabbitmq-mono.svg`** (só o plug, fundo transparente)
   p/ uso nos cards; o `rabbitmq.svg` colorido segue no hub/carrossel. Foto do prof em grayscale + anel laranja.
   Re-renderizado: 14 PNGs (feed-4x5 + story-9x16). Pendências: @ do Instagram no rodapé, formato 1:1 se quiser.
6. **Revisão grande dos cards (pedido do prof):** (a) tirado "UNIESP"; (b) nome agora **"Java Avançado &
   Dev com Agentes de IA"**; (c) **logo da programa AI** (`assets/svg/logo-full.svg`) no canto sup. esquerdo;
   (d) badge destacado **"Presencial ou Remoto via Zoom"** no canto sup. direito; (e) **novo slide de
   ENTREVISTA** ("cadê o SOLID nesse código?" + mock de pergunta de Strategy) — viés de mercado; (f) +ênfase
   em **mercado** (decide a vaga); (g) **slide dedicado a Claude Code/agentes** com chips specs/contexto/
   plan-execute/review/skills; (h) **fotos recortadas sobrepostas** (cutouts) a partir do slide 1; (i) fontes
   ainda maiores. 8 slides agora (capa, mercado, entrevista, claude-code, eventos, nuvem, professor, cta).
7. **Remoção de fundo das fotos:** instalado **rembg[cpu]** (py3.13 OK; baixou modelo u2net ~176MB). Recortes
   `assets/prof/cut-prof{1,2,3}.png` (alpha) a partir das fotos novas (`prof1..4.png`, renomeadas de "image copy*").
   Fundos das fotos já eram escuros → combinam no preto do slide com máscara de fade só embaixo. Fallback no
   `cards.html`: se cutout faltar, usa a foto original. prof4 (sala c/ alunos) ainda não usada — candidata a fundo.
   ⚠️ Sobreposição texto×foto fica levemente apertada em 1–2 slides (professor/claude) — aceitável, ajustável.
8. **Capa remodelada e APROVADA pelo prof** ("ficou perfeito"): foto colorida (P&B não funcionou na
   capa), grande e valorizada embaixo/direita sem disputar com o texto; bio "+200 devs formados em
   cursos presenciais"; "Dev com Agentes de IA" e "8 sábados" destacados; logos coloridas; badge
   invertido (**Presencial** em destaque > remoto via Zoom). Estilo congelado em **[09-divulgacao-cards.md]**
   (guia de estilo: tokens, formatos, render 2×, receita da capa) — usar como referência nas próximas imagens.
9. **Slide 2 remodelado** no padrão da capa: frase escolhida pelo prof **"A IA não vai te substituir. /
   Quem orquestra IA, vai."** (cut-prof3 colorida grande). Criado mecanismo **reutilizável**
   `colorFig:true`+`bodyCls` → `.colorfig .figure` (foto colorida estilo capa em slide de conteúdo, texto
   sem disputar). Documentado no [09]. Arquivo `02-mercado.png` (nome mantido p/ não mexer na numeração).
10. **Slide 3 remodelado** (sem foto): tema "não existe entrevista de vibe coding" + **padrões de projeto**.
    Copy: título *"Não existe entrevista de vibe coding."*, mock de pergunta *"Strategy × over-engineering"*,
    fecho *"Vibe coding faz o protótipo. Engenharia passa na entrevista."* (classe nova `.punch-mini` p/
    fechos fortes). Arquivo `03-entrevista.png`.
11. **Slide 4 — "muito top" (Claude Code / engenharia de contexto):** criado **mascote do Claude Code**
    (`assets/svg/claude-code-mascot.svg` — robôzinho clay com burst do Claude na antena). Diagrama
    **radial**: mascote no centro + 7 nós orbitando (`.specs · CLAUDE.md · context · MCP · skills · RAG ·
    harness`) ligados por linhas tracejadas laranja. Copy: *"Não é prompt. É orquestrar o agente."* +
    *"Você monta o contexto. A IA entrega de verdade."*. **Fundo sutil** da sala (`prof4.png`,
    opacity .12 + grayscale + blur + máscara radial) via campo `bg` no slide → elemento `#s4bg`. Arquivo
    `04-claude-code.png`. Mecanismos reutilizáveis: `.orbit`/`.onode`, `bg:`, mascote.
12. **Slides 5–8 alinhados ao padrão** (mudança mínima, pedido do prof "só pra ter o padrão"):
    bigicons agora **coloridos** (removido `brightness(0) invert(1)` → RabbitMQ laranja, AWS smile laranja,
    Kafka); slide 7 (professor) passou a **foto colorida** (`colorFig`) com `cut-prof2` (varia da capa que
    usa cut-prof1); `.stats` entrou no `max-width` do `has-fig` p/ não brigar com a foto; slide 8 só
    re-renderizado (badge "Presencial" é global). **Conjunto completo: 8 slides × 2 formatos no mesmo estilo.**
13. **Slide 4 refinado:** prof subiu o **mascote OFICIAL** do Claude Code (`assets/prof/claudecode.png`,
    bichinho pixelado clay) → usado no lugar do meu SVG. **Itens do orbital corrigidos por precisão técnica**
    (o prof questionou, com razão): saíram `RAG` (não é o modelo agêntico do Claude Code) e `harness`
    (jargão abstrato); entraram `subagents` e `hooks`. Set final: CLAUDE.md · .specs · context · MCP ·
    skills · subagents · hooks. (Exemplo de "julgamento" — o tema do curso aplicado ao próprio material.)

## 2026-09-03 — Replanejamento v2: 8 sábados × 4h, nome novo, sala invertida, domínio Pedidos
Contexto: o site programaai.dev publicou a **Turma 01** com formato diferente do planejado. Sessão de
planejamento com o prof (só `.specs/`, ROADMAP e CLAUDE.md; **nenhum HTML tocado**).
1. **Discrepância 8 vs 12 resolvida pelo site: são 8.** Encontros de **4h (13h30–17h30), 32h**, não
   12 × 8h (~96h). Datas: 05/09, 19/09, 26/09, 10/10, 17/10, 24/10, 31/10, 07/11. **Presencial ou
   remoto ao vivo via Zoom.** Assinatura **Claude Pro ou ChatGPT Plus obrigatória**. Plataforma
   classcontent.digital (vídeos, resumos, podcast, MonitorIA). A primeira aula é em 2 dias.
2. **Nome comercial:** **Backend Moderno, Agentes de IA e Cloud (Turma 01)**. "Java de Mercado" vira
   codinome interno; a pasta continua `java-avancado/`. Propagado em ROADMAP, README, 00, CLAUDE.md.
   ⚠️ **Pendente propagar no HTML:** hub (`index.html`: título, "12 sábados · ~96h"), Cap 1,
   `divulgacao/index.html` (carrossel ainda diz "Java de Mercado") — os cards já dizem "Java Avançado
   & Dev com Agentes de IA", também desatualizado.
3. **Distribuição 3 + 2 + 3** (decisão do prof entre 3+2+3 / 3+3+2 / 4+2+2): Fundamentos 1–3,
   Eventos 4–5, AWS 6–8. Prioriza o portfólio serverless que o site mais vende. Fusões: (2+3)→Sáb 2,
   (4+5)→Sáb 3, (6+7)→Sáb 4, (9+10)→Sáb 6, (11+½12)→Sáb 7. Slugs novos em `04`.
4. **Sala invertida + tarefa de casa** (decisão do prof): o capítulo é leitura prévia; as 4h em sala
   são labs de julgamento; o artefato evolui em casa com o Claude Pro do aluno. Cada capítulo ganha
   três zonas **📖 Antes / 🏫 Em sala / 🏠 Até o próximo sábado**. Esqueleto de tempo das 4h em `04`.
   Sem isso o capstone não cabe: ele é **planejado em sala no Sáb 7 e construído em casa** até o Sáb 8.
5. **Artefato contínuo = serviço de Pedidos & Pagamentos** (decisão do prof entre ERP estendido /
   novo / nenhum): domínio novo porque o site não vende o curso como continuidade do Fullstack e
   porque Pedido/Pagamento expõe naturalmente idempotência (cobrança dobrada), DLQ, fan-out, S3 (NF).
   Tabela conceito→onde-o-domínio-exige em `04`. **Cap 1 precisa trocar `ContaBancaria` por `Pedido`.**
6. **AWS: conta própria de cada aluno, free tier** (decisão do prof): reflete o mercado e o aluno leva
   o sistema. Exige página de setup com budget alarm, AWS CLI e **AWS SAM** (escolha minha para
   deploy: `template.yaml` legível; alternativa CDK descartada por peso). Conta criada como tarefa
   de casa do Sáb 5.
7. **Cortes para caber em 32h:** Builder/Facade/Decorator/Template Method/Chain → apêndice;
   event sourcing/CQRS, Kafka Streams, RPC em Rabbit → menção; cold start/concorrência de Lambda e
   single-table avançado → notas. Só 4 padrões em profundidade (Strategy, Factory, Adapter, Observer).
8. **Avaliação remapeada** (`06`): Revisar PR (Sáb 2, 3), spec (4, 6), defender/refutar (5),
   capstone (8), tarefa de casa como condição.
9. **Páginas novas previstas:** `setup/` (Sábado 0), `apendices/`, e as zonas nos capítulos.
10. **Codex:** o site aceita ChatGPT Plus. O material segue em Claude Code com nota de equivalência
    na página de setup (não duplicar instruções).

### Próximos passos (ordem sugerida, urgência = sábado 05/09)
1. **Hub:** nome novo, 8 cards com datas, "8 sábados · 32h · presencial ou Zoom", card do Setup.
2. **`setup/index.html`** (Sábado 0): Java 21, IDE, Docker Desktop (compose Rabbit/Kafka/Postgres),
   Claude Code + Claude Pro (nota Codex), Git; seção AWS marcada "só antes do Sáb 6".
3. **Cap 1 v2:** cortar para 4h, zonas 📖/🏫/🏠, lab com `Pedido` em vez de `ContaBancaria`, tarefa de
   casa até 19/09, nome novo.
4. Depois: Cap 2 (19/09) no novo formato como piloto das três zonas; propagar nome no carrossel/cards.
5. Decisões ainda abertas do prof: plantão remoto entre 31/10 e 07/11; tempo por apresentação no
   Sáb 8 (depende do tamanho da turma); se o codinome "Java de Mercado" some do hero ou vira subtítulo.

## 2026-09-03 (tarde) — Build v2 para o dia 05/09: lab-kit, setup, Cap 1 v2, hub v2
1. **`shared/lab-kit.js` + `lab-kit.css` (novo, reutilizável em todos os caps).** Widgets vanilla,
   page-local, offline, persistência em `localStorage` com prefixo `bmaic:`:
   - `[data-note="id"]` caixa 📝 com autosave; `.speclint[data-note]` editor de spec com **lint ao vivo**
     (título, regras, definição de pronto, teste, ≥3 bullets, vocabulário técnico, palavras vagas) + botão
     "copiar pra colar no Claude Code" + esqueleto opcional em `<script type="text/plain">`;
   - `input[data-persist="id"]` checkbox que lembra; `[data-progress="prefixo/"]` barra N/M;
   - `[data-arch="id"]` **canvas de arquitetura** SVG: paleta por grupos (`data-palette="sdd,app,eda,aws"`),
     arrastar, ligar (na ordem em que a mensagem anda), renomear, apagar, **▶ animar a mensagem** pelas setas,
     ✨ exemplo (preset em `<script type="application/json">`), exportar SVG/JSON, importar; `data-readonly`
     = só exibe e anima em loop (usado no hub);
   - **📓 Caderno** flutuante: junta notas/specs de todas as páginas, exporta Markdown, backup/restore JSON
     de tudo (`data-no-caderno` no body desliga; usado no hub).
   - Ligaduras OFF repetidas localmente nas classes mono do kit. ⚠️ `[hidden]` precisa de
     `.classe[hidden]{display:none}` quando a classe define `display:flex` (bug corrigido nas abas da paleta).
2. **Anatomia v2 no HTML:** `.zone-bar` (sticky, 3 âncoras) + `.zone-head.zone-antes/-sala/-casa` +
   **roteiro da sala** `.roteiro > .rt-item` (hora, duração, entregável `.rt-out`, checkbox persistido).
3. **`setup/index.html` (Sábado 0)** criado: como o curso funciona (3 zonas), Java 21, IDE, Git, Docker +
   `docker-compose.yml` (Postgres 16, RabbitMQ management, `apache/kafka:3.9.0` KRaft), Claude Code
   (instalador nativo / PowerShell / npm, login, primeira ordem que já é spec, nota Codex/`AGENTS.md`),
   teste final (Maven + JUnit via agente), Zoom, e AWS (conta própria, MFA, budget US$5, IAM, CLI, SAM)
   marcada "só antes do Sáb 6". Abas por SO com autodetecção. Checklists `setup/core/*`, `setup/aws/*`, `setup/zoom/*`.
4. **Cap 1 v2** reescrito nas três zonas: 📖 (provocação+quiz, SDD com **canvas do fluxo SDD** e o quadro
   "entra/não entra no contexto", **editor de spec do domínio Pedido** com lint e esqueleto-modelo, Java
   moderno agora com exemplos do domínio de Pedidos, anti-pattern anemic); 🏫 roteiro 13:30–17:30 com 8
   blocos e entregáveis; Lab 1 🧭 Dirigir (spec de `Pedido` — substituiu `ContaBancaria`), Lab 2 🔬 Revisar
   PR (`Pedido` anêmico com 7 violações nomeáveis), Lab 3 🏗️ canvas "Serviço de Pedidos hoje"; 🏠 até
   19/09: 6 itens persistidos (repo, domínio, spec `ResultadoPagamento`+`pagar()`, rejeitar sugestão do
   agente no CLAUDE.md, 3 pontos no caderno, leitura do Cap 2). Nome novo em título/rodapé.
5. **Hub v2:** nome novo, badge Turma 01, "8 sábados · 13h30–17h30 · 32h · presencial ou Zoom", cards
   "Comece por aqui" (Setup + Sáb 1), seção sala invertida, **canvas readonly animado do capstone**
   (artefato contínuo), trilha de IA por bloco, **calendário das 8 datas**, 3 blocos com 8 cards datados
   (slugs v2; só Sáb 1 ativo), professor com foto (`cut-prof1.png`), CTA duplo.
6. **Verificação:** `<pre>` balanceados (1/12/10), zero `<`/`>` cru e zero seta Unicode dentro de `<pre>`,
   `lab-kit.js` parseado por Node, zero erro de console nas 3 páginas, persistência confirmada após reload
   (checkbox, nó do canvas, spec, Caderno), abas de SO ok. Servidor local: `.claude/launch.json` →
   `java-avancado` na porta 8770. ⚠️ O screenshot do painel do app fica preto com a página rolada — usar o
   truque `body{transform:translateY(-Y)}` + `.visible` em todas as `.step-section` pra fotografar trechos.
7. **Pendente:** carrossel/cards de divulgação ainda com nome antigo; `sobre/`; Cap 2 (19/09) no formato v2;
   `apendices/`; SVGs de serviço AWS.

## 2026-09-03 (noite) — Feedback do prof no Cap 1 v2 + prancheta estilo draw.io + 3 caminhos
1. **Feedback do prof (não aprovou o Cap 1 v2):** ficou "roteiro seco". Ele quer (a) **teoria aliada à
   prática**, sem ir direto ao ponto em nada (história/porquê/contexto antes de cada conceito, mesmo p/
   sênior); (b) **um grande lab no dia**, com marcação clara de **👥 junto com o prof** e **🧍 sozinho**;
   (c) **desenhar sempre**: cada exercício com sua prancheta de arquitetura ("draw.io"). ⚠️ Isto refina
   [`02-padroes-didaticos.md`](02-padroes-didaticos.md): "tom direto e denso" NÃO significa sem narrativa —
   a densidade é de conteúdo, não de pressa. Atualizar o `02` quando o formato for escolhido.
2. **Prancheta v2 (`lab-kit.js`, classe `Arch` reescrita):** formas livres (caixa, área/camada
   redimensionável que arrasta o que está dentro, texto, nota), cores por nó (swatches), ligar puxando o
   handle ● até o alvo, setas sólidas (síncrono) × tracejadas (assíncrono), rótulo/texto inline (Enter/F2/
   duplo clique), multi-seleção (Shift, Ctrl+A), duplicar (Ctrl+D), undo/redo (Ctrl+Z/Shift+Z), setas do
   teclado movem, zoom (botões, Ctrl+roda) + pan (arrastar fundo) + ajustar, **tela cheia** (⛶/Esc),
   exportar **PNG**/SVG/JSON, importar, snap em grade de 10px. Estado salvo com título/página/data.
   `LabKit.mountArch(el)` monta canvases criados dinamicamente.
3. **`prancheta/index.html` (nova):** ferramenta do curso — prancheta livre em tela + **galeria** de todos
   os desenhos feitos nos capítulos (lidos do localStorage, readonly animados) com "editar uma cópia".
4. **3 caminhos para o Cap 1 publicados como artefato** (link na conversa; cópia da lógica aqui):
   **A · A vida de um pedido** (narrativa do domínio; 5 atos construindo o serviço do zero; 5 pranchetas;
   teoria puxada pela próxima peça) — **recomendada**, com o gancho de B na abertura;
   **B · O PR que chegou errado** (pedir "do jeito errado" ao vivo, refatorar em 5 atos; treina revisar;
   precisa de `pedidos-legado` de referência); **C · Três rodadas** (mesma tarefa 3× com specs melhores;
   oficina de spec; pausas teóricas em bloco). Todas: 13h30–17h30, marcadores 👥/🧍/📖/📐, prancheta por
   passo, revisão cruzada no fim, tarefa até 19/09. **Aguardando escolha do prof** antes de reescrever.
5. **Peças novas previstas na marcação** (a implementar no formato escolhido): marcador de modo por passo
   (`.mode.junto/.sozinho/.teoria/.desenho`), bloco "pausa teórica com história", pedido de desenho ao fim
   de cada passo (`📐 desenhe: …`) ligado a uma prancheta com id próprio.

## 2026-09-03 (noite, 2) — Direção do prof para o Sáb 1 + Cap 0 novo + Cap 1 v3 CONSTRUÍDOS
1. **Direção do prof** (substitui a escolha entre A/B/C): Sáb 1 = **fortalecer SDD**, construir um backend
   simples Java/Spring **100% specs primeiro**, **hexagonal com teoria**, **Postgres no Docker**, teoria boa
   sobre todos os temas da prática, lugar para desenhar e anotar, **teoria forte de CLAUDE.md (Claude Code) e
   AGENTS.md (Codex/Antigravity)**, e um **capítulo teórico forte no pré** sobre LLM/agentes, como o Cap 9
   do `../novo-material-fullstack`.
2. **Cap 0 `00-como-um-agente-pensa/` criado** (fork sênior do Fullstack Cap 9): 5 máquinas com conteúdo
   Java (Próxima Palavra com `@Injected`; Mesa de Contexto com **botão "mover a regra pro CLAUDE.md"** que fixa
   a regra e não cai; Loop do Agente com `./mvnw test` e erro de compilação; Vago × Spec em Spring hexagonal;
   Caça ao Intruso com Lombok no pom, `jakarta.persistence` no domínio e setter em record). Seções novas:
   anatomia do Claude Code (10 peças, quando cada uma entra no curso), CLAUDE.md × AGENTS.md (tabela por
   ferramenta, hierarquia, entra/não entra, `@AGENTS.md`, exemplo do serviço de Pedidos), 5 anti-patterns
   backend, prancheta do loop (preset), quiz de saída e checklist "traga pro Sáb 1" com caixa de rascunho do
   CLAUDE.md. Notas em toda seção.
3. **Cap 1 v3 `01-sdd-na-pratica-spring-hexagonal/` criado** no formato pedido: narrativa (pedido 4711),
   sistema-alvo readonly animado, mapa da tarde com os marcadores, 5 atos + abertura + fechamento com
   `.ato-head` (hora, duração, modos, checkbox), `.teoria-box` (pausa teórica com porquê e caso) dentro de cada
   ato, `.passos` com `.mode.junto/.sozinho`, 4 specs em editores com lint e esqueleto, checklist de revisão do
   Ato 2, hexágono ilustrado (`.hexwrap`) + comparação 3 camadas × hexagonal + árvore de pacotes, `application.yml`,
   curl/psql, pranchetas 1–4 (2 e 3 com preset), notas por ato, tarefa de casa persistida. Slug antigo
   arquivado em `capitulos/_arquivo/01-v2-reprovado-so-do-senior/`.
4. **Kit v3 (`lab-kit.css`):** `.mode.*`, `.teoria-box`, `.desenhe`, `.ato-head`, `.passos/.passo`, `.tree`,
   `.hexwrap/.hexagon/.hex-port`. Marcação documentada na seção lab-kit de `01-design-system.md` (atualizar).
5. **Hub:** card do Cap 0 no Bloco 1 (antes do Sáb 1), "Comece por aqui" agora = Setup + Cap 0, card do Sáb 1
   com título/pills novos, card do Sáb 3 sem "hexagonal" no título. Setup aponta pro slug novo.
6. **Mapa (`04`):** Cap 0 adicionado; Sáb 1 reescrito; hexagonal migrou do Sáb 3 pro Sáb 1; Sáb 3 = padrões +
   Testcontainers + Flyway + port de eventos.
7. **Tom (refina `02`):** "direto e denso" ≠ seco. O prof quer história, porquê e contexto antes de cada
   conceito, mesmo para sênior. A densidade é de conteúdo, não de pressa. O `.teoria-box` é a forma disso.
8. **Pendente:** atualizar `01-design-system.md` (marcação v3) e `02-padroes-didaticos.md` (tom + anatomia
   de ato) formalmente; `apendices/`; nome novo na divulgação; Cap 2 no formato v3.

## Pendências reconhecidas (atualizado 2026-09-03)
- ~~Urgente (05/09): hub, setup, Cap 1 v2~~ **feito** (entrada da tarde de 2026-09-03).
- ~~Cap 1 v3~~ feito (formato do prof). **Cap 2** no mesmo formato (atos, teoria-box, pranchetas).
- **Caps 2–8** nos slugs novos (`04`), cada um com 📖/🏫/🏠. Cap 2 é o piloto do formato v2.
- **Apêndices:** catálogo de padrões (Sáb 3), event sourcing/CQRS (Sáb 4).
- **SVGs de serviço AWS** (Lambda/SQS/SNS/DynamoDB/S3/API Gateway) para o Bloco 3.
- **Nome novo no carrossel e nos cards** de divulgação (hoje "Java de Mercado" / "Java Avançado & Dev
  com Agentes de IA"), e "8 sábados" já está certo lá.
- `sobre/index.html`; validar `--kafka`/hexes AWS.
- **Git:** inicializar repositório independente em `java-avancado/` quando o prof pedir.
- **Imagens/memes:** política em [`08-imagens-e-memes.md`](08-imagens-e-memes.md).

## 2026-09-04 — Cap 0: oficina de falas
- A pedido do professor, o simulador de próxima palavra foi substituído por teatro interativo com Lia, Beto e uma LLM nos bastidores. Três cenas: café da manhã, contexto alterado para chá e código secreto desconhecido.
- Cada ciclo explicita leitura do contexto, possibilidades, escolha e inclusão do pedaço na resposta/contexto. Percentuais e segmentação são ilustrativos; amostragem e limites de factualidade são explicitados.
- Implementação page-local em `llm-teatro.css`/`llm-teatro.js`, sem dependências externas, mantendo HTML/CSS/JS do material. Personagens desenhados em CSS. Reprodução iniciada pelo aluno, pausa, passo manual, reinício, pausa fora da tela e suporte a movimento reduzido.
- Introdução revisada para remover afirmações absolutas sobre velocidade, corpus de treinamento e escolha obrigatória do token mais provável.

### Vozes locais (complemento de 2026-09-04)
- Professor solicitou ElevenLabs: gerador interno Node em `tooling/elevenlabs/`, credencial e IDs de voz via ambiente. Roteiro atual: 33 falas únicas, 1.642 caracteres. Geração pendente de chave/seleção das vozes.
- Player preparado para manifesto local e sequência por término do áudio, cancelamento ao pausar/trocar de cena e controle de som. Arquivos MP3 reutilizados por hash. Nenhuma chamada ao ElevenLabs pelo navegador.

## 2026-09-04 — Oficina de falas com elenco ElevenLabs
- Autorização do professor para gerar e salvar os áudios. Chave consultada no Keychain; nunca enviada ao frontend.
- Elenco brasileiro: Jenifer (Lia), Lax (Beto), Will (Tico/LLM), documentado em `tooling/elevenlabs/cast.json`. Modelo multilingual v2 escolhido pela estabilidade dos trechos curtos.
- Roteiro autoral com 46 falas únicas (2.283 caracteres), incluindo a reação de Lia ao código inventado. Todos os MP3 ficam em `assets/audio/cap00/`, normalizados para alvo -18 LUFS / -1,5 dBTP.
- Manifesto publicado com arquivos, personagens, textos e durações. Sequência avança por término de fala; pausa preserva a posição; troca de cena cancela o áudio; botões de som e passo manual, legendas e destaque do falante.
- Desktop reorganizado para personagens e bancada lado a lado. Não há dependência da API durante a aula.
- Validação final: os 46 MP3 foram decodificados sem erro (2,76 MB); durações de voz por cena: 64,6 s, 54,1 s e 60,9 s. Transcrição local conferiu as três amostras do elenco e as três falas do fechamento do código secreto. Navegador validou reprodução, conclusão, pausa, retomada, troca de cena, mute/reset e largura de 390 px sem overflow no componente.

## 2026-09-04 — Skill reutilizável aprovada
- Professor aprovou a Oficina de falas e pediu sua preservação como skill para Claude e Codex.
- `teatro-didatico-animado` criada em `~/.codex/skills/`, com link em `~/.claude/skills/`.
- Inclui exemplo independente com MP3, orientações de direção didática e player, roteiro de
  integração, scaffold sem sobrescrita e gerador de áudio genérico a partir de JSON.
- Referência registrada nos AGENTS.md/CLAUDE.md do workspace e deste subprojeto.


## 2026-09-04 — Contexto e alucinação: A mesa do Tico
- A pedido do professor, a seção do Cap 0 ganhou narrativa, teatro e aprofundamento prático. O elenco Lia/Beto/Tico volta em três atos: regra que não foi preservada, recuperação por leitura das fontes e configuração plausível mas inexistente.
- A mesa e seu medidor são ilustrativos. Não ensinamos que todo agente descarta automaticamente as mensagens antigas, que compactação sempre perde regras ou que todo erro decorre de falta de contexto.
- Conteúdo distingue treinamento, contexto atual e arquivos persistentes; instruções ausentes, não preservadas ou descumpridas; registro/leitura/verificação; evidências adequadas para API, configuração, regra de negócio e arquitetura. Inclui fontes oficiais, quiz e exercício de diagnóstico.
- Implementação local em `contexto-cenas.js`, `contexto-teatro.js` e `contexto-teatro.css`. Os dois teatros pausam um ao outro ao iniciar a reprodução. Mantida a chave de notas `cap00/contexto`.
- 19 falas ElevenLabs (1.995 caracteres, 142,8 segundos) salvas em `assets/audio/contexto-cap00/audio/`, com o mesmo elenco da Oficina. Produção reproduzível por `tooling/elevenlabs/generate-contexto.mjs`; credencial somente no ambiente/Keychain, nenhuma chamada à API no navegador.
- Validação: 19 MP3 decodificados sem erro, JavaScript válido, recursos locais presentes e IDs sem duplicação. No navegador, primeiro ato reproduzido até o fim; pausa/retomada preservou posição; som, troca de ato, avanço manual e reinício conferidos. Layout inspecionado em desktop e 390 px, sem overflow horizontal do novo componente e sem avisos/erros no console.


## 2026-09-04 — Dois jogos para fixação ao vivo no Cap 0
- Professor pediu jogos nas seções LLM por dentro e Contexto e alucinação. Incluídos `jogo-tokens` (5 rodadas / 50 pontos) e `jogo-detetives` (3 casos / 30 pontos), com orientação para duplas, discussão e duração estimada.
- O primeiro aplica escolha pelo maior valor, mudança de contexto, amostragem por bilhete, atualização da sequência e limites de factualidade. Distribuições e segmentação explicitamente ilustrativas; acerto não depende de sorte nem velocidade.
- O segundo limita a consulta a três fontes entre cinco, depois solicita diagnóstico e ação. Pontua seleção de evidências e julgamento; revela o dossiê de referência somente após a tentativa. Casos: regra presente mas descumprida, política comercial inventada com regra ausente, teste verde insuficiente.
- Implementação em `jogos.js`/`jogos.css`, sem dependências novas, API, áudio adicional ou cadastro. Placar local à partida, sem sincronização ou persistência; reiniciar/recarregar zera os pontos. Não representa multiplayer online.
- Validação pelo navegador: partidas completas 50/50 e 30/30, resposta incorreta, crédito parcial 2/10, limite de três consultas, reinício; componentes sem overflow a 390px e console sem erros. Navegação entre rodadas leva o foco e a rolagem ao novo desafio.


## 2026-09-04 — Cap 0 acessível em Java/Spring, com progressão de decisões
- Professor aprovou ampliar as próximas seções e pediu exemplos de nível iniciante em Java/Spring. Aprofundamento sobre agentes não deve depender de conhecer arquitetura avançada. Orientação registrada em AGENTS.md, CLAUDE.md e 02-padroes-didaticos.md.
- Fio condutor do Cap 0: cadastrar produto, preço inteiro em centavos, recusar negativos e aceitar zero/positivos. Contexto e seu jogo trocaram violação de JPA por validação ausente; o método inventado é conferido na classe do exemplo, sem exigir configuração Hibernate.
- Novo teatro Tico ganha ferramentas: duas histórias, 14 falas locais (98,6 s), leitura/plano/edição/testes/revisão, erro de comparação <= em lugar de < e teste verde insuficiente. Novo jogo de quatro decisões (40 pontos). Planos aprovados são o combinado pedagógico; permissões reais são configuráveis.
- Anatomia passou a revelar peças conforme situações. Instruções ganharam exemplo curto e classificação em cinco cartões. Catálogo de marcas deu lugar a critérios observáveis, sem afirmações de planos/preços ou compatibilidade não verificada.
- SDD ganhou missão com spec de cadastro, plano comentado e revisão interativa de três problemas: condição que bloqueia zero, falta de casos de teste e remoção indevida da listagem. Anti-patterns e prancheta usam o mesmo contexto; recuperação deve preservar mudanças alheias à tarefa.
- Scripts novos: agente-cenas.js, agente-teatro.js, oficina-revisao.js e tooling/elevenlabs/generate-agente.mjs. Foram atualizadas 9 falas do teatro de contexto; as demais foram reutilizadas por hash. Sem credenciais no frontend, sem Java ou API executados pelo aluno nos simuladores.
- Validação: 19 arquivos do manifesto de contexto e 14 do agente decodificados sem erro; referências locais/âncoras presentes e IDs únicos. Primeiro ato do agente concluído com áudio; pausa/retomada preservou posição; troca de cena e som cancelaram a mídia anterior. Jogo do agente 40/40, classificação 5/5, revisão 3/3 e reinício validados pelo navegador. Layout novo e jogos sem overflow horizontal a 390 px.


## 2026-09-04 — Revisão do Cap 0 para iniciantes em IA
- Professor pediu revisão geral da progressão, definição de termos antes do uso, SDD com criação visual de .specs/, treinamento com caminhões e vozes ElevenLabs, além de modo mudo para a sala.
- Abertura agora define IA, modelo, prompt e spec; treinamento vem antes da geração de tokens. Adicionadas explicações locais de contexto, Markdown, pasta .specs/, critérios de aceite, compilação, diff, ferramentas e API. Removidas formulações que pressupunham domínio do vocabulário.
- Laboratório de treinamento em oito passos: garagem Haiku/Sonnet/Opus/Fable, fontes de exemplos, previsão e alvo, ajuste ilustrado de parâmetros, pós-treinamento, avaliação, inferência e revisão. Caminhões/livros não medem corpus ou tamanho interno; nunca afirmar “toda a internet”. Fontes oficiais da Anthropic consultadas em 04/09/2026 (model-report e páginas das quatro famílias); Fable confirmado.
- Laboratório SDD em IDE simulada: mini chat editável em cenário fixo, escolha de pasta, arquivo Markdown, regra verificável, critérios de aceite, leitura do documento, plano e revisão. O estado da árvore e do editor acompanha cada decisão. Erro recebe orientação e permite nova tentativa. A spec final pode ser baixada; nenhum arquivo Java é alterado e nenhuma chamada a IA ocorre no navegador.
- Modo mudo global em cap-audio.js: ativo por padrão, preferência localStorage com fallback em memória, controle no início e flutuante. Governa os três teatros existentes e os dois laboratórios. Mudar para mudo cancela imediatamente a voz e continua a animação silenciosa. Controles de som locais não ultrapassam o mudo global.
- Áudio: 16 novas falas, 2.484 caracteres, 172,6 segundos. MP3 normalizados, manifesto e roteiro locais em assets/audio/laboratorios-cap00/. Gerador reproduzível generate-laboratorios.mjs; chaves somente em ambiente/Keychain.
- Validação: 16 arquivos decodificados, JS válido, IDs únicos, âncoras e recursos locais presentes. Sequência de treinamento com voz chegou a 8/8; pausa/retomada preservou posição. IDE percorreu todas as decisões, erro e reinício; documento final corresponde à spec. Mudo confirmado nos cinco players e persistido após reload; retorno de som produziu uma única voz. Layout inspecionado em desktop e 390 px, sem overflow nos laboratórios, console sem erros.


## 2026-09-04 — Harness, MCP, RAG e fine-tuning no Cap 0
- Professor autorizou incluir os quatro conceitos no nível iniciante. Fine-tuning após treinamento; RAG após contexto; harness após o loop; MCP dentro de anatomia. Índice e quadro final atualizados.
- RAG: atividade de recuperar dois trechos para responder sobre preço/cupom. Fonte vigente produz R$ 90; antiga produz R$ 80 com diagnóstico de vigência; fontes incompletas impedem afirmar o preço. Os trechos aparecem no contexto antes da resposta. Recuperação manual é a representação didática, não uma exigência de implementação.
- Harness: ciclo modelo → coordenação/controles → leitura → retorno ao contexto → próxima proposta, com escolha de acesso permitido ou bloqueado. A ferramenta executa; o modelo solicita; o harness coordena. Não há leitura real de arquivos.
- MCP: conexão, descoberta de ferramenta, consulta de produto e desconexão. Aplicação/cliente/servidor/fonte diferenciados, dados fixos. Conexão não concede acesso universal; ferramentas podem existir sem MCP e MCP não é requisito para RAG.
- Fine-tuning: comparar consulta de informação atual com exemplos de classificação e treinamento adicional. Parâmetros podem ser ajustados diretamente ou por parâmetros adicionais; avaliar dados separados e comparar antes com prompting. Não prometer treinamento disponível para todo modelo nem garantir melhoria.
- Fontes: arquitetura oficial MCP, Anthropic Managed Agents/Contextual Retrieval e documentação Google Cloud de tuning, consultadas em 04/09/2026. Links junto ao conteúdo.
- Recursos novos pecas-ia.{js,css}, pecas-ia-cenas.js e generate-pecas-ia.mjs. 19 falas ElevenLabs, 2.785 caracteres, 185,8 s, salvas localmente em assets/audio/pecas-ia-cap00/. Sem chamadas externas no navegador e respeitando CAP_AUDIO/teatro:play.
- Validação: 19 MP3 decodificados; sintaxe JS, IDs, âncoras e recursos locais conferidos. Browser validou RAG com fonte antiga/vigente, bloqueio do harness, MCP desconectado/conectado e comparação/avaliação do ajuste. Ciclo completo do harness com voz, pausa/retomada, mudo global e layout de 390 px sem overflow nos quatro componentes; console sem erros.

## 2026-09-04 — Fluxo didático do Cap 0 consolidado como skill
- Professor aprovou e pediu reutilizar o ciclo **fundamentação teórica → teatro/simulação → quiz/prática** nos próximos materiais.
- A regra central, o caso e o vocabulário atravessam as três camadas: a teoria constrói o modelo mental, a experiência visual revela o estado mudando e o quiz exige aplicar a regra em um caso novo.
- Criada a skill portátil `capitulo-didatico-interativo`, disponível para Codex e Claude Code. Ela complementa `teatro-didatico-animado`, que continua responsável pelos detalhes de personagens, player e vozes locais.
- O padrão mantém exemplos acessíveis a iniciantes no tema e preserva julgamento técnico avançado, inclui limite/erro plausível, feedback explicativo e validação sem áudio ou internet essencial.

## 2026-09-05 — Cap 1 no nível didático do Cap 0
- O Cap 1 passa a abrir com o Pedido 4711 em dois universos: uma ordem vaga produz defaults e retrabalho; instruções do projeto + spec + plano aprovado produzem código, testes e diff revisáveis. O “uau” é produtividade com direção humana, não volume de código.
- Fundamentação separa prompt atual, `CLAUDE.md`/`AGENTS.md` e `.specs/`. O texto explicita que `.specs/` é convenção do curso e só entra no contexto quando o ritual manda ler. Referências oficiais da Anthropic e do Codex ficam junto ao conteúdo.
- Teatro interativo em três histórias, com Lia, Beto e Tico, mostra contexto, plano, execução, testes, diff e evolução do projeto. São 19 falas ElevenLabs (143,5 s), salvas em `assets/audio/cap01-ai/`; o navegador não chama a API. Gerador reproduzível em `tooling/elevenlabs/generate-cap01-ai.mjs`.
- A oficina de `.specs/` simula uma IDE em oito etapas: projeto vazio, pedido no chat, criação da pasta, README, spec verificável, plano, execução/testes e revisão. Arquivos aparecem progressivamente na árvore.
- Dois jogos fixam onde cada informação mora e a ordem produtiva: instruções → spec → inspeção → plano → OK → edição → testes → diff. Um fluxo adicional leva o Pedido 4711 por cliente, Controller, ports, caso de uso, domínio e adapter JPA/Postgres.
- O capítulo inicia mudo e compartilha essa preferência entre os players. Controles manuais, legendas, pausa, reinício, movimento reduzido e layout responsivo permanecem disponíveis sem áudio.
- Validação: JS válido, HTML sem IDs repetidos, recursos locais presentes, 19 MP3 decodificados, console sem alertas. No navegador, uma história com voz chegou a 5/5; os jogos chegaram a 5/5 e 8/8; `.specs/` e o hexágono avançaram corretamente; layout inspecionado em 390 px e viewport restaurado ao fim.

## 2026-09-05 — Caderno livre nos Caps 0 e 1
- O Cap 11 de `novo-material-fullstack` foi adotado como referência para uma folha livre de aula: texto pautado em branco, área de desenho e controles de persistência/exportação.
- O motor foi compartilhado em `shared/caderno.js` e `shared/caderno.css`; `html2canvas` fica versionado localmente em `shared/vendor/`, sem CDN ou rede durante a aula.
- Cap 0 e Cap 1 têm páginas e configurações próprias. Os IDs `backend-moderno-cap00` e `backend-moderno-cap01` isolam seus dados no `localStorage`.
- O acesso aparece na sidebar, na abertura visual do capítulo e dentro do Caderno guiado existente. O drawer do `lab-kit` foi preservado para notas ligadas às atividades.
- Recursos disponíveis: salvamento automático, nome do aluno, desenho com três cores, desfazer/limpar, impressão, backup e restauração em JSON, exportação em PNG e reinício com confirmação.
- Validação visual em desktop e 390 px: papel responsivo, sem overflow horizontal; recursos locais e controles acessíveis carregados sem erros no console.

## 2026-09-05 — Cap 1 como oficina integral no IntelliJ
- Por pedido do professor, a prática passa a ocupar as quatro horas e usa uma única bancada: projeto mínimo gerado no Spring Initializr, aberto no IntelliJ, com Claude Code, Codex CLI ou Google Antigravity CLI no terminal embutido.
- Requisitos visíveis no início: Java 21, IntelliJ, Git/GitHub, Docker Desktop e um agente CLI autenticado. Maven vem pelo Wrapper e Postgres pelo Docker; o aluno não instala os dois nem digita comandos Maven durante o lab.
- `AGENTS.md` é o contrato comum para Codex e Antigravity. `CLAUDE.md` importa `@AGENTS.md`, evitando três versões divergentes das regras.
- O material inclui oito prompts prontos para o professor: contrato, spec do domínio, implementação do domínio, explicação de hexagonal, núcleo de aplicação, adapters, prática AdicionarItem e auditoria final. Cada prompt declara limites, ponto de pausa e evidência.
- Hexagonal foi reescrita de dentro para fora: regra de negócio, aplicação, adapters de entrada, ports, adapters de saída e direção das dependências. Inclui analogia com limite, roteiro visual em seis passos, viagem do Pedido 4711, quiz e Java mínimo.
- Cronograma ajustado para 240 minutos: 15 + 35 + 35 + 15 de intervalo + 55 + 45 + 30 + 10. O agente executa Maven, Docker e cenários HTTP; o humano revisa permissões, plano, testes e diff.
- Fontes oficiais consultadas em 05/09/2026: JetBrains (terminal embutido), Spring (Initializr/Docker), Anthropic (Claude Code), OpenAI (Codex CLI), Google (Antigravity CLI) e o artigo original de Alistair Cockburn.
- Validação final: HTML sem IDs duplicados ou recursos locais ausentes; JavaScript válido; cópia integral de prompt conferida; fluxo do IntelliJ, roteiro do hexágono e quiz 6/6 exercitados; largura de 390 px sem overflow horizontal; `git diff --check` limpo.

## 2026-09-05 — Skill laboratorio-visual-didatico aplicada aos Caps 0 e 1
- O Cap 0 preserva as bancadas existentes e explicita a transformação em seus dois laboratórios principais. Cada um dos oito estados agora mostra antes, ação, depois, forma de provar e pergunta de previsão. A narração local existente continua opcional; nenhum áudio novo foi gerado.
- O Cap 1 substitui o destaque abstrato de sete caixas por uma bancada de tradução. O artefato percorre as mesmas etapas e muda visualmente de HTTP/JSON para DTO, contrato de entrada, caso de uso, objeto de domínio, contrato de saída e entidade persistida.
- A bancada do Pedido 4711 marca a fronteira atual, a tecnologia presente e o detalhe deixado para trás. No último passo, uma linha do Postgres surge como evidência da persistência.
- Todos os passos são derivados apenas do índice atual, por isso voltar e reiniciar remontam o estado sem depender da animação anterior. Reprodução automática pausa ao sair da tela, ocultar a página ou iniciar outro teatro.
- A atividade do Cap 1 é silenciosa e acompanha a voz do professor. Mantidos controles manuais, texto equivalente, foco de teclado, movimento reduzido e rolagem interna em telas estreitas.

## 2026-09-19 — Restauração do Cap 1 anterior à reorganização de 18/09
- Kelson pediu retornar o capítulo ao estado anterior às melhorias de ontem, pois a reorganização perdeu coerência e profundidade.
- Restaurada a versão do commit `ab8afad` (05/09/2026), anterior aos commits `2f4d7a0`, `d520af5` e `f1fc38d`. O histórico mantém as versões descartadas para consulta.
- Restaurados capítulo, scripts associados, configuração do caderno, apresentação no hub e orientações didáticas anteriores. Retirados os arquivos exclusivos da sequência de seis etapas e do roteiro docente criado nessa revisão.
- Esta decisão substitui as orientações de 18/09 sobre a sequência linear do Cap 1. Nenhuma nova reformulação didática foi realizada.

## 2026-09-19 — Fluidez do Cap 1 sem substituir a versão restaurada
- Kelson aprovou aplicar a análise incremental: prompts no ponto de uso, perguntas de negócio antes dos tipos Java, ciclos menores de hexagonal, checkpoints de integração e ajuda progressiva em AdicionarItem.
- Preservadas história, três zonas, atos, teoria, jogos, quatro pranchetas, caderno e teatro narrado. Detalhes de arquitetura continuam disponíveis em aprofundamento. Chaves de armazenamento dos alunos mantidas.
- Roteiro de 240 minutos com 15 minutos de retomada e 15 de fechamento. Revisão aceita evidência de uma decisão correta, sem exigir defeitos artificiais.
- Base em Boot 3.5.16, Java 21, Web/Validation. Data JPA/driver entram no 4B; teste de contexto é preservado como integração explícita. Dados do laboratório alinhados a c-1/CAFE-500/2 × 18.90, com UUID ilustrativo identificado e total derivado.
- Criados seis checkpoints ZIP com fonte legível, Wrapper e RETOMADA.md. Gerador extrai as specs do HTML. Não há implementação pronta de AdicionarItem. Validador cria e remove Postgres 16 isolado em porta aleatória.
- Validação executável: seis ZIPs extraídos em pastas novas compilaram e passaram seus testes (base 1, domínio 5, núcleo 8, banco 8, persistência 7, HTTP 7). Integração dos ZIPs de persistência e HTTP passou, incluindo releitura em nova transação e atualização dos itens pelo adapter.
- HTTP real validado: 201/422/400, recusas sem inserir pedido, UUID e itens preservados após reinício da aplicação e ausência de coluna total. Comparação decimal corrigida no validador para aceitar representação numérica equivalente (37.8/37.80).
- Documentação operacional e decisões: 10-cap1-fluidez-preservando-atos.md e tooling/CAP01.md. Alteração local, sem commit/publicação automática.
- Verificação no navegador: 12 prompts com cópia exata, jogos com acerto/erro/reinício, etapas de spec e hexagonal revisitadas, ajuda por teclado, notas preservadas após reload e três cenas narradas navegáveis. Pausa de voz e mudo global conferidos por estado de reprodução; sem alegação de avaliação auditiva. Download funcional, dependências externas bloqueadas sem impedir a aula, desktop e 390 px sem overflow ou erros JS. Botões de som/caderno separados; ligaduras desativadas. IDs/âncoras/recursos/JSON, manifesto dos ZIPs e preservação das chaves antigas conferidos.

## 2026-09-19 — Cola do professor no Cap 1
- Kelson pediu aplicar `professor-txt` ao capítulo atual e fazer push.
- Criados `professor.txt` (27 pontos, consulta rápida) e `professor-resolucoes.txt`
  (gabaritos, caminhos e classes/testes completos). Sem progresso presumido da turma.
- Marcadores `[01]`–`[27]` seguem a ordem visual, incluindo jogos, simulação e tarefas.
  HTML recebeu somente marcadores e seu estilo; não há links para os TXTs na página.
- Correções de AdicionarItem, pagamento e consulta foram montadas sobre a referência
  HTTP. Decisões adicionais de contrato são identificadas como propostas; não se
  apresentam como implementação existente da turma. ZIPs de retomada preservados.
- Validação: soluções cumulativas dos pontos 22, 26 e 27 compilaram separadamente e
  passaram nos unitários; versão completa passou em 17 testes, incluindo integração
  com Postgres 16 isolado. Código dos TXTs comparado com os arquivos executados.
- Conferidos sequência/títulos dos dois TXTs e 27 marcadores no HTML. Inspeção visual
  em 1440 e 390 px, sem overflow horizontal ou erros JS, com ligaduras desativadas.

## 2026-09-19 — Quatro apresentações para os grupos do Cap 1
- Kelson pediu quatro apresentações completas, com abordagens diferentes, e confirmou slides simples.
- Acrescentados quatro links no fim do capítulo e acesso na sidebar. Cada HTML tem 20 slides: abertura, 18 tópicos comuns e defesa final.
- Narrativas: investigação do Pedido 4711, percurso do café, conselho de arquitetura e clínica de revisão. Conteúdo reformulado em cada grupo, com perguntas orais e apoio recolhido.
- Preservados os conceitos, contratos HTTP e limites do capítulo. Pagamento/consulta aparecem como continuidade de casa. Eventos, e-mail confiável e duplicidade não são apresentados como resolvidos.
- HTML/CSS/JS local, sem framework, áudio ou dependência de rede. Botões, teclado, índice, tela cheia, retorno ao capítulo e impressão. Conteúdo visível sem JavaScript.
- Tempo sugerido ajustável de 10–12 minutos por grupo. A página explica que é necessário reservar um bloco próprio além dos 15 minutos do fechamento original.
- Verificação: 80 slides navegados em desktop e 390 px, sem overflow horizontal ou erros JS. Teclado, notas, hash/reload, tela cheia, links locais e fallback sem JS conferidos. Quatro impressões com 20 páginas cada. Inspeção visual em 1280×720.
- Fonte editorial e gerador em tooling/cap01-slides/. Contrato em 12-cap1-apresentacoes-grupos.md. Checkpoints e Java preservados. Alterações locais, sem commit ou publicação neste pedido.

## 2026-09-19 — Cap 2: OO e SOLID com prática e revisão
- Pedido: iniciar Sábado 02 no padrão didático/técnico do Cap 01 e criar apoio
  docente com professor-txt. Mantidos três momentos e plano de 240 minutos.
- Construção gradual: estado/comportamento/invariante, encapsulamento, cópia
  defensiva, coesão/acoplamento, composição/herança, contratos e cinco princípios.
  Cada princípio parte de uma mudança concreta e termina com decisão e feedback.
- Duas simulações principais e quatro bancadas de mudança, todas silenciosas,
  manuais e com resultados revisitáveis. 18 combinações de guarda/estado/entrada
  e quatro combinações de contrato/implementação. Movimento não é necessário.
- Domínio aprovado do Cap 01 preservado. Defeitos vivem em projeto independente;
  testes de caracterização explicitamente reproduzem falhas conhecidas. Revisão
  A–E tem rubrica, tentativa antes do modelo e aceita sobreposição fundamentada.
- Continuidade: base consolida adicionar/pagar/consultar. Transferência expõe
  cancelar já existente no domínio: 200/404/409, identidade/itens/total preservados,
  recusa sem salvar. Sem nova infraestrutura, estorno ou garantia de concorrência.
- Incluídos quatro ZIPs reproduzíveis, fonte Java, validador, skill revisar-solid
  para o laboratório, caderno livre próprio e duas pranchetas. Cola com 21 pontos
  e resoluções completas; sem links dos TXTs no capítulo. Hub e próximo do Cap 01
  apontam ao novo capítulo disponível localmente.
- Validação de ZIPs em pastas novas: base 12 unitários + 5 integração; cancelamento
  14 unitários + 6 integração; revisão 4 caracterizações; solução 7 testes.
  PostgreSQL 16 temporário em porta aleatória removido ao fim. Código dos TXTs
  comparado às fontes, IDs/âncoras/recursos/pontos e JavaScript conferidos.
- Browser: escolhas corretas/incorretas, reinício, variação das bancadas, cópia de
  prompts, persistência de notas, pranchetas/caderno, teclado e movimento reduzido.
  Recursos externos bloqueados; desktop 1440 e móvel 390 sem overflow de página
  nem erros JS. Diagrama amplo tem rolagem interna indicada e foco por teclado.
- Referências primárias ligadas à teoria: Oracle Java 21, textos de Robert Martin
  para SRP/OCP/LSP/ISP/DIP e documentação Claude Code para skills, consultadas hoje.

## 2026-09-26 — Cap 02 prático: mensageria e pagamentos
- Professor aprovou antecipar RabbitMQ/Pagamentos simulados para o Cap 02 e aprofundar
  OO/SOLID a partir do Cap 03, com explicações úteis também à condução do professor.
- Novo `capitulos/02-pedidos-mensageria/`; anterior OO/SOLID preservado no endereço
  original. Sem apagar/renumerar o conteúdo futuro, cuja sequência requer revisão.
- Marca-texto `mark.hl` do Cap 07 de sistemas-web-python: tinta escura/amarelo,
  trechos curtos de decisão, restrição e aceite. Copiar textContent preserva texto puro.
- Sem pranchetas no novo capítulo; desenhos prontos, oito estados de fluxo HyperFrames
  com controle manual, pausa, reset e movimento reduzido; quiz e simulador de duplicidade.
- Java 21/Boot 3.5.16, duas aplicações, dois bancos, RabbitMQ local. 202 após confirmação
  de publicação e rota; resultado assíncrono; registros persistidos para deduplicação.
- Contrato antigo de aprovação via HTTP removido na conclusão, preservado na base.
- Insomnia importável, base e conclusão em ZIPs, guia de execução; 20 pontos sincronizados
  no HTML/professor.txt/professor-resolucoes.txt. Nenhum link dos TXTs no capítulo.
- Validação executável em tooling/validate-cap02-mensageria.py; evidências e limites
  em tooling/cap02-mensageria/VALIDACAO.json. Não é cobrança real, não tem outbox nem
  garantia global de exactly-once; operações da aula são sequenciais.
- Contrato didático em .specs/13-cap2-mensageria-pagamentos.md. Alterações locais.

## 2026-09-26 — Cap 02 expandido: teoria para iniciantes e seis fluxos HyperFrames
- Professor achou o Cap 02 curto, raso e com poucos desenhos. Pediu nível iniciante para
  todos os públicos, fluxos HyperFrames melhor aproveitados e 4 horas sem sobras.
- Reescrito em 29 pontos com teoria antes de cada prática, desenhos SVG, simuladores e
  quizzes com distratores plausíveis. Detalhe em 13-cap2-mensageria-pagamentos.md.
- Player genérico por postMessage para qualquer composição; texto das paradas no HTML
  também vira versão sem animação. Prompts, apoio, ZIPs e Java inalterados.
- professor.txt e professor-resolucoes.txt renumerados para 29 pontos, com gabaritos novos.
- Verificação: hyperframes check nos seis projetos; âncoras/IDs/JSON; simuladores por JS;
  sem erros de console; 375 px sem overflow horizontal. Sem commit nem publicação.

## 2026-10-09 — Cap 03 = Kafka; OO/SOLID vira Cap 04 (17/10)
- Professor pediu, de véspera, outro capítulo prático "o mais simples possível" para adiar
  OO/SOLID. Recomendado e aprovado: Kafka (continua o Cap 02, já estava no plano do Sáb 5).
- Nova sequência: 10/10 Kafka · 17/10 OO/SOLID (material pronto em 02-oo-de-verdade-e-solid)
  · 24/10 SQS/SNS/Lambda · 31/10 DynamoDB/S3 + kickoff · 07/11 capstone. Testcontainers/
  hexagonal profundo ficam comprimidos no Cap 04 ou fora.
- `capitulos/03-pedidos-kafka/`: 23 pontos, 240 min, três simuladores, seis prompts, Lab A no
  terminal, professor.txt e professor-resolucoes.txt sincronizados. Contrato em 14-cap3-kafka.md.
- Validação: 10 cenários reais (Postgres, RabbitMQ, Kafka, kafka-ui, três apps). Browser:
  simuladores, quizzes, sem erros de console, 375 px sem overflow, ligaduras desligadas.
- Hub: Cap 3 como aula atual; card Sáb 04 → Kafka; Sáb 05 → OO/SOLID (em breve).

## 2026-10-16 — Cap 03: aula de 10/10 cancelada; prática trocada pela Loja Café
- O Cap 03 é dado em 17/10. Professor aprovou a Parte 1 (01–08) e pediu outra prática: os labs
  de terminal eram overkill. Labs antigos apagados a pedido dele.
- Nova prática: sistema React + Spring + Flask montado com o agente, primeiro por HTTP (ver o
  acoplamento: 3 s de espera, 500 e pedido órfão), depois com Kafka (front intocado), e um
  Analytics em Python que chega depois e lê o histórico (o diferencial do Kafka). Mapa da
  arquitetura redesenhado a cada ato. Detalhe e descobertas em 14-cap3-kafka.md.
- Validação: 34 cenários reais do zero (cinco atos + Kafka fora). Browser: mapas, animação,
  quizzes, sem erros de console. Calendário dos caps seguintes a confirmar com o professor.

## 2026-10-27 — Cap 04 novo: OO e SOLID do zero, independente
- Professor pediu um Cap 04 novo, desacoplado dos anteriores, totalmente para iniciantes e
  tranquilo. Criado `capitulos/04-oo-e-solid-do-zero/`; o OO/SOLID de 19/09 fica preservado.
- Domínio Biblioteca do Bairro, Java 21 puro (sem Spring/Docker/banco). Regra central: "uma
  mudança, um lugar". Teoria e prática entrelaçadas: quatro passos com o agente (encapsular, S, O, D).
- Oito simuladores + classificador; sem áudio (geração paga não pedida). Contrato em
  15-cap4-oo-solid-do-zero.md. Validação: 5/5 ZIPs com testes e tempos; browser sem erros,
  375 px sem overflow, ligaduras desligadas. Hub: Cap 4 como aula atual.

## 2026-10-30 — Cap 04 refeito: SOLID na mão, no formato do Kafka
- Professor reprovou a v1 ("muito confuso até pra mim") e pediu o formato do Cap 03 (ideia
  primeiro, depois um sistema que cresce em atos, mesmo teste antes e depois).
- Em seguida: "mais para fazer na mão do que com IA" e "apenas SOLID". Padrões de Projeto:
  fora (overkill numa tarde); só o nome Strategy no fechamento.
- Novo projeto (tags inicio, s, o, l, i, d), um ato por letra, cada um com "quebre de
  propósito" e mensagem real do compilador. Agente só revisa, sem editar (AGENTS.md diz isso).
- 21 pontos, TXTs reescritos. Detalhe e motivos em 15-cap4-oo-solid-do-zero.md.

## 2026-10-30 (noite) — Novo padrão de capítulo: formato Fullstack/Iniciantes
- Professor reprovou também a v2 do Cap 04 (formato Kafka): "tão ruim, até de dar aula…
  bem diferente do material-fullstack, prog iniciantes". Pediu refazer, **virar padrão** e
  deixar "o mais simples possível": prática guiada, só a teoria-chave de cada item.
- Cap 04 v3: 11 pontos em step-section + card, um quiz por letra, sem zonas/partes/horários
  /simuladores. Padrão registrado no topo de 02-padroes-didaticos.md.

## 2026-10-30 (noite) — Vídeos no estilo 3D de brinquedo (não 8-bit)
- Professor trouxe um TikTok de referência e pediu vídeos didáticos e engraçados naquele estilo, com
  ElevenLabs, citando o prof. Kelson e a Programa AI. Recusou o 8-bit para este pedido.
- Feito o vídeo principal do Cap 04 (HyperFrames + Three.js), 16:9 no capítulo e 9:16 disponível.
  Vinhetas por letra só depois da aprovação do estilo. Detalhe em 15-cap4-oo-solid-do-zero.md.

## 2026-10-31 (madrugada) — Cinco vinhetas, cada uma num cenário
- Com o principal aprovado, o prof pediu todas as vinhetas e, no meio, cenários diferentes para não
  ficarem iguais. Feitas S/O/L/I/D (~40 s) com biblioteca, rua, sala de aula, quarto à noite e oficina.

## 2026-11-07 — Cap 04: conceito por letra e bônus Spring + Kafka
- Estudando o capítulo pronto, o professor sentiu falta da teoria de cada letra antes da prática:
  cada letra ganhou o quadro 📖 "O conceito" (componente `analogy`), sem mudar o resto.
- Pediu também uma prática final "simples, mas bem legal e empolgante" com Spring, Kafka e SOLID.
  Escolheu bônus fora do cronograma e Kafka local. A Biblioteca vai para um balcão web e avisa
  multas no Kafka sem abrir a regra: o D do dia aplicado com framework. Detalhe em 15-cap4.

## 2026-11-12 — Cap 05: a Biblioteca vai para a nuvem (AWS serverless)
- Pedido do professor: sistema serverless completo (Lambda, API Gateway, DynamoDB) na conta real de
  cada aluno, repositório no GitHub, chave nos Secrets do Actions, Serverless Framework "no estilo
  da Programa AI e classcontent", explicando serverless, IaC, Actions e CI/CD. Acrescentou: código
  pelos agentes, desenho no draw.io a cada passo, front simples na Vercel e vídeos didáticos.
- **Substitui o Bloco 3 antigo** (SQS/SNS/S3/Streams/capstone) por um capítulo só, com corte natural
  depois do ponto 05 se precisar de dois sábados.
- **Serverless Framework v3 no lugar do SAM** (decisão de 03/09 revista): é o stack de produção do
  professor e a v4 exige login e uma chave a mais por aluno.
- **Java 21 puro** nas Lambdas (o stack do professor é Python; escolha minha para manter o curso em
  Java e ter build + teste na esteira). Domínio: Biblioteca do Bairro, do Cap 04.
- **Exceção ao padrão de 30/10:** aqui o agente escreve o código e o aluno desenha, roda os comandos
  de nuvem e confere. O formato da página continua o Fullstack/Iniciantes.
- Chave de deploy com AdministratorAccess é risco assumido; contenção e o que não foi provado
  (nenhum deploy real) estão em 16-cap5-aws-serverless.md.
- Seção 8 do setup reescrita (usuário `deploy-biblioteca`, serverless@3, Vercel). Hub ganhou o Cap 05;
  os cards "em breve" de DynamoDB+S3 e Capstone ficaram, à espera de decisão do professor.
- Mesmo dia: três vídeos 8-bit (serverless, IaC, CI/CD) com vozes autorizadas, aprovados no preview e
  publicados nos pontos 03, 04 e 07. Detalhe em 16-cap5-aws-serverless.md.

## 2026-11-14 — Cap 05 sem AWS CLI: tudo no console, deploy só pelo Actions
- **Pedido do professor (dia da aula):** "vamos não utilizar nada de aws cli, quero usar 100% no
  console web com eles mesmo". Escolheu, entre três opções, a "chave só no GitHub".
- **Decisão:** ninguém instala AWS CLI, Node ou Serverless no notebook. A access key é criada no
  console (IAM) e colada direto nos Secrets do GitHub; todo deploy sai do GitHub Actions.
- **Consequência na ordem:** a esteira passa para o ponto 05, logo depois da receita (04). No 04 a
  prova é o CloudFormation vazio ("receita não é bolo"); DynamoDB e página viram 06 e 07, publicados
  por push. Desligar vira S3 Empty + CloudFormation Delete (o `serverless remove` saiu).
- ZIPs reordenados e revalidados (4/4); setup seção 8 ficou só com conta AWS + Vercel.


## 2026-11-28 — Cap 05 reforçado: mapa de ligar, máquinas 3D e vídeos peça por peça
- **Pedido do professor:** melhorar sem mudar muito: vídeos no estilo do Fullstack ("das caixinhas"),
  animações 3D didáticas, arquitetura desenhada "apenas ligando as coisas" (como o mapa do curso no
  material novo do ClassContent) e serverless mais mastigado para iniciantes.
- **Desenho:** o draw.io saiu da sala. O aluno liga peças no mapa da página; o mapa vivo antigo foi
  absorvido pelo mesmo componente. Revê a decisão de 12/11 ("draw.io a cada passo").
- **Ponto 03:** teoria do zero (servidor, nuvem, quem cuida de quê) e duas máquinas 3D; ponto 05 ganhou
  a esteira 3D. Os 12 pontos, os prompts e os ZIPs seguem os mesmos (só o AGENTS.md cita
  `docs/arquitetura.png` no lugar do `.drawio`; ZIPs regenerados).
- **Vídeos:** motor "peça por peça" com as vozes já pagas dos 8-bit. Detalhe em 16-cap5-aws-serverless.md.


## 2026-12-04 — Cap 05 ganha o ponto 13: um mini-sistema como desafio extra
- **Contexto:** na aula anterior a turma publicou o Lambda; em 05/12 faltam DynamoDB (06) e página (07).
  O professor quer, no fim do capítulo, um desafio para os alunos treinarem sozinhos, sem preparar
  conteúdo novo nem dar capítulo novo nessa aula.
- **Decisão:** ponto 13, “Desafio extra: um sistema seu”. Achados e Perdidos do bairro num repositório
  novo, clonado ao lado do `biblioteca-serverless`, que o agente lê como molde (só leitura). Níveis
  🟢 API no ar, 🟡 página na Vercel com CORS, 🔴 `DELETE` (o raciocínio do 09). Prompts escritos pelo
  aluno; o modelo do nível 1 fica no olhinho. Começa em sala se sobrar tempo, antes do 11 (desligar);
  o resto é de casa. O desafio 09 (DELETE na Biblioteca) continua igual.
- **Por que um mini-sistema e não um sistema do zero:** depois do 06 e do 07 sobram uns 60 a 90 min. Refazer
  os pontos 04–07 do zero levou ~2 h guiado. Copiar o molde desloca o trabalho para o que muda.
- **Armadilha que o desafio ensina:** `service` copiado igual = mesma pilha do CloudFormation; o push
  apaga as funções e a tabela da Biblioteca. Chave: segunda access key no mesmo usuário (a secreta só
  aparece uma vez e foi direto aos Secrets). Desligar passa a ser de duas pilhas e duas chaves.
- **Depois do Cap 05:** o professor quer um único capítulo novo no curso, o mesmo sistema sem
  serverless, em Java + Spring (serviço da AWS a definir).

## 2026-12-05 — O desafio dos Achados vira um capítulo enxuto (05b)
- **Pedido do professor:** um capítulo “bem enxuto, só com o roadmap e prompts”, para a turma construir
  depois do Cap 05 um sisteminha com back, banco e front na mesma arquitetura.
- **Decisão:** `capitulos/05b-desafio-achados/`, gerado por `tooling/cap05-aws-serverless/montar_desafio.py`
  (reaproveita os componentes do `montar_index.py` e o `cap5.css`). Roteiro, bancada e 5 etapas
  (esteira → banco → página/CORS → DELETE → revisor e desligar), cada uma com objetivo, desenho em uma
  linha, prompt pronto, confira, push e prova. Sem teoria nova, sem mapa de ligar, sem ZIPs nem gabarito
  de código: os critérios de correção ficam no `professor-resolucoes.txt` do Cap 05, ponto [13].
- **Revê a entrada de 04/12:** o ponto 13 do Cap 05 deixou de ter os níveis e o prompt-modelo; virou um
  card com as 5 etapas e o botão para o roteiro. Os prompts agora vêm prontos (antes, o aluno escrevia).
- **Etapa 1 com `GET /achados` devolvendo `[]`:** prova a esteira e o `service` novo antes do banco,
  como o `/ola` fez na Biblioteca. Hub ganhou o card “Desafio · 05”.

