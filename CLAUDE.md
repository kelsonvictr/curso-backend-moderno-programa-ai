# Instruções para Claude — Backend Moderno, Agentes de IA e Cloud

Material didático do curso **Backend Moderno, Agentes de IA e Cloud** (nome comercial no site
programaai.dev; codinome interno anterior *Java de Mercado*). Programa AI — formação avançada,
**8 sábados × 4h (32h), presencial ou remoto via Zoom, sala invertida** — ver
`.specs/04-conteudo-curso.md`. Site estático modular (HTML/CSS/JS
vanilla, sem build), um capítulo por pasta. Mesma engenharia dos materiais irmãos
(`../novo-material-fullstack`, `../programacao-iniciantes-v2`), **registro adaptado para sênior**.

## Antes de qualquer coisa: leia a `.specs/`
A pasta [`.specs/`](.specs/) é a **memória viva (SDD)** do projeto. Comece por
[`.specs/README.md`](.specs/README.md). Ao aprender/decidir algo novo, **registre lá** —
preferencialmente como entrada datada em [`.specs/07-decisoes.md`](.specs/07-decisoes.md). Esta
pasta é também **artefato de aula** (dogfooding): escreva-a como exemplar de SDD.

## ⚠️ Inversão da regra global do workspace
O `../CLAUDE.md` do workspace diz "os alunos são iniciantes". **Aqui NÃO.** O público é **sênior**
(egressos do Fullstack / devs com Java+Spring sólidos) e a competência avaliada é **julgamento de
engenharia** — o aluno **dirige e critica a IA**, não digita no piloto automático. Tom adulto,
direto, denso. Parta de conceitos acessíveis e explique termos antes de usá-los, mesmo quando a competência final for avançada. Exemplos curtos de Java/Spring não devem exigir arquitetura que ainda não foi ensinada. Detalhe em
[`.specs/02-padroes-didaticos.md`](.specs/02-padroes-didaticos.md).

## Regras inegociáveis (estas valem aqui também)

### 1. Ligaduras OFF (JetBrains Mono)
A fonte reescreve `->`, `!=`, `>=`, `<=`, `=>` como símbolos Unicode — e este material é cheio de
lambdas, generics e streams. No topo do `shared/styles.css`:
```css
pre, code, .code-block pre, .terminal, .terminal-body{
  font-variant-ligatures:none;
  font-feature-settings:"liga" 0,"clig" 0,"calt" 0;
}
```
Toda classe mono nova (simuladores) repete a regra **localmente**. Cheque: `->` vira `-`+`>`?
Se vir `→`/`≠`/`≥`, está ativo.

### 2. Escapar `<` `>` `&` dentro de `<pre>`
Sempre `&lt;` `&gt;` `&amp;`. Vale dobrado: generics (`List<String>` → `List&lt;String&gt;`),
lambdas (`-&gt;`), streams.

### 3. Português do Brasil
Em todo conteúdo do aluno.

### 4. O aluno DIRIGE e CRITICA o agente
Os labs são **🧭 Dirigir** / **🔬 Revisar PR** / **⚖️ Defender-Refutar**, não "digite isto". O
olhinho 👀 esconde a **refatoração/argumento-modelo**, não "a resposta". Ver
[`.specs/03-padrao-olhinho.md`](.specs/03-padrao-olhinho.md).

### 5. WOW visual mantido — agora como simulador de decisão
Cada conceito abstrato (EDA, idempotência, partições) ganha um **simulador interativo** (escolher
input → ver consequência), page-local, **fallback 100% sem internet**. Diagramas de arquitetura em
**SVG inline animável** (ver a mensagem andar pelo sistema), não PNG estático.

### 6. Imagens/memes só com aprovação
Memes IA precisam de OK do prof. Logos em SVG local. Ver
[`.specs/08-imagens-e-memes.md`](.specs/08-imagens-e-memes.md).

## Estrutura
```
ROADMAP.md              resumo executivo do curso (já existe)
.specs/                 memória viva SDD (LEIA primeiro)
index.html              hub: 3 blocos, 8 sábados com data, trilha de IA
setup/index.html        "Sábado 0": Java 21, Docker, Claude Code/Codex, conta AWS
apendices/              leitura de referência (catálogo de padrões etc.)
sobre/index.html        sobre o prof + a inversão pedagógica
capitulos/NN-slug/index.html
shared/                 styles, components, animations, scripts (forkar dos irmãos)
shared/lab-kit.{js,css} widgets: notas, spec-lint, checklists, canvas de arquitetura, Caderno
                        (localStorage). Marcação em .specs/01-design-system.md, seção "lab-kit"
assets/                 svg (logos), video (Remotion), memes
tooling/remotion/       clipes pré-renderizados (se/quando usados)
```
Cada capítulo importa `../../shared/*` por caminho relativo. Sem build, abre direto no navegador.
Mapa de conteúdo: [`.specs/04-conteudo-curso.md`](.specs/04-conteudo-curso.md).

## Git
Este diretório é (ou será) um **repositório git independente**. Comite/pushe aqui, não na raiz do
workspace.

## Teatro didático animado — padrão aprovado

Para criar ou adaptar explicações interativas com personagens, diálogos, bastidores visuais e
vozes locais, use a skill **`teatro-didatico-animado`**. A referência aprovada pelo professor é
a **Oficina de falas** do Cap 0 de Java Avançado (Lia, Beto e Tico), com vozes ElevenLabs.

- Codex: `~/.codex/skills/teatro-didatico-animado/SKILL.md` — invocação `$teatro-didatico-animado`.
- Claude Code: `~/.claude/skills/teatro-didatico-animado/SKILL.md` — invocação `/teatro-didatico-animado`.
- Os dois caminhos usam a mesma versão, por link simbólico. Leia `SKILL.md` antes de aplicar.
- A skill contém exemplo funcional, áudios locais, scaffold e gerador genérico. Adapte o tema e o
  nível do público; não imponha os personagens ou as três cenas a todo conteúdo.
- Preserve o padrão: estado mudando visivelmente, falas curtas, legendas, personagem ativo, pausa/
  retomada, controle de som, avanço manual, layout responsivo e movimento reduzido.
- Áudios são produzidos durante a criação e salvos no projeto; não chame ElevenLabs no navegador
  do aluno. A chave fica no ambiente ou Keychain, nunca no HTML. Novas gerações respeitam o pedido
  atual; a aprovação deste exemplo não autoriza cobranças futuras por si só.

## Fluxo de capítulo didático — padrão aprovado

Ao criar ou revisar uma seção conceitual, use a skill **`capitulo-didatico-interativo`**. O padrão
aprovado no Cap 0 conecta três camadas: fundamentação gradual, teatro/simulação que torna o
mecanismo visível e quiz/prática em que o aluno aplica a mesma regra a um caso novo.

- Codex: `~/.codex/skills/capitulo-didatico-interativo/SKILL.md` — `$capitulo-didatico-interativo`.
- Claude Code: `~/.claude/skills/capitulo-didatico-interativo/SKILL.md` — `/capitulo-didatico-interativo`.
- Defina termos e siglas antes do uso; exemplos Java/Spring começam acessíveis sem reduzir a
  profundidade da decisão profissional.
- Teoria, experiência visual e quiz devem compartilhar caso, vocabulário e regra central. Cada
  camada acrescenta uma função pedagógica própria e inclui o limite ou erro plausível do conceito.
- Use também `teatro-didatico-animado` quando a experiência tiver personagens e vozes.



## Cap 0 — exemplos de Java/Spring acessíveis (2026-09-04)
Por pedido explícito do professor, as exemplificações do Cap 0 devem ser de nível iniciante
em Java/Spring, mesmo que o curso progrida para engenharia avançada. Use cadastro/listagem de
produtos, condições curtas, preço em centavos e resultados observáveis. Explique o trecho antes
de exigir leitura do código. Não use arquitetura hexagonal, ports, mappers, records ou JPA como
pré-requisito para entender agentes, contexto e revisão. Preserve a profundidade de julgamento
sobre IA. Detalhes e próximos capítulos têm progressão própria; não simplifique suas regras por inferência.


## Cap 0 — introdução à IA e modo de sala (2026-09-04)
O professor reforçou que a aula parte do nível iniciante em IA: defina cada termo antes de usá-lo
(modelo, prompt, spec/especificação, contexto, ferramenta, diff). O nível profissional do público
não elimina essa progressão. SDD deve mostrar a construção do documento, não pressupor que o
aluno já sabe o que significa. A pasta `.specs/` é uma convenção do curso, sem carregamento mágico.
O capítulo inicia em modo mudo para evitar conflito de áudio em sala; a preferência fica neste
navegador. Qualquer novo player deve respeitar `window.CAP_AUDIO.isMuted()` e o evento
`cap-audio:change`, além de `teatro:play` para impedir vozes simultâneas.
Nas metáforas de modelos, não atribua volumes de dados, parâmetros ou conhecimento universal a
nomes comerciais. Caminhões e livros são ilustrações. Diferencie treinamento, pós-treinamento,
avaliação e inferência; confirme nomes e características variáveis em fontes oficiais.

## Cap 1 — IA como ferramenta de produtividade (2026-09-05)
O primeiro dia precisa tornar visível o ganho de trabalhar com um agente bem dirigido. No Cap 1,
ligue sempre o mesmo caso do Pedido 4711 a três camadas: fundamento acessível, estado mudando na
tela e decisão praticada pelo aluno. Mostre a diferença entre prompt atual, instruções permanentes
do projeto (`CLAUDE.md`/`AGENTS.md`) e spec da tarefa. A pasta `.specs/` deve nascer visualmente e
deixar claro que é uma convenção versionada, lida porque o ritual manda, não uma fonte carregada
automaticamente. O “uau” esperado é plano, código, testes e diff coerentes surgirem com rapidez,
enquanto o humano continua responsável por escopo, autorização e revisão.

## Caderno livre por capítulo (2026-09-05)
Os capítulos oferecem um `caderno.html` independente, inspirado no Cap 11 do
`novo-material-fullstack`, para anotações livres durante a aula. Use o motor compartilhado em
`shared/caderno.js` e `shared/caderno.css`, com configuração local em `caderno-config.js`.

- O caderno deve ter texto pautado em branco e área de desenho, sem perguntas obrigatórias.
- Cada capítulo usa um `id` próprio no `localStorage`, evitando misturar as anotações.
- Preserve salvamento automático, impressão, backup/restauração em JSON e exportação em PNG.
- Ofereça acesso pela sidebar, pela abertura do capítulo e pelo Caderno guiado do `lab-kit`.
- O Caderno guiado continua reunindo notas das atividades; o caderno livre é um complemento.
- Mantenha o recurso local e funcional sem internet durante a aula.

## Cap 1 — bancada única no IntelliJ (2026-09-05)
O lab começa com um projeto mínimo gerado manualmente no Spring Initializr. Depois disso, professor
e alunos trabalham no IntelliJ com um agente aberto no terminal embutido. Cada aluno escolhe Claude
Code, Codex CLI ou Google Antigravity CLI; os prompts precisam funcionar nas três ferramentas.

- Use `AGENTS.md` como contrato comum e `CLAUDE.md` com `@AGENTS.md` para o Claude Code.
- Maven não é instalado nem digitado manualmente pelo aluno: o agente usa o Wrapper do projeto.
- Postgres não é instalado localmente: o agente cria e opera o Docker Compose após autorização.
- Cada prática segue diagnóstico → spec → plano → OK → execução → testes → diff → revisão humana.
- Prompts do professor devem trazer contexto, tarefa, limites, evidência esperada e ponto de pausa.
- Hexagonal começa pelo dentro/fora; só depois nomeia domínio, aplicação, ports e adapters.
- O hexágono é um recurso visual para mostrar várias portas, não a quantidade de camadas.

## Laboratórios visuais observáveis nos Caps 0 e 1 (2026-09-05)
Use a skill `laboratorio-visual-didatico` quando um mecanismo precisar ficar visível e reconstruível
passo a passo. Cada estado deve responder: **antes, ação, depois, como provar e o que prever**.

- No Cap 0, os laboratórios de treinamento e SDD exibem esse painel em todos os oito passos.
- No Cap 1, a bancada do Pedido 4711 mostra o artefato mudando entre HTTP/JSON, DTO, port,
  caso de uso, domínio, port de saída e JPA/Postgres.
- Avançar, voltar e recomeçar sempre remontam o estado completo; reprodução automática é opcional.
- Use poucas mudanças coordenadas e reserve a ênfase visual para a transformação estudada.
- Toda metáfora precisa declarar seu limite e toda etapa precisa oferecer uma evidência observável.
- Laboratórios devem funcionar silenciosamente, por teclado, com movimento reduzido e em tela estreita.

## Cap 1 — fluidez preservando os atos (2026-09-19)
- Aplicar melhorias incrementais sobre a versão restaurada, mantendo história, teoria, três zonas, atos, jogos, teatro e pranchetas. Não voltar ao guia de seis etapas reprovado.
- Prompts no ponto de uso; decisões de negócio antes das escolhas Java; integração 4A banco → 4B persistência → 4C HTTP, com prova e recuperação.
- AdicionarItem começa pelos resultados esperados; dicas, prompt e spec ficam recolhidos. Revisão pode justificar código correto, sem exigir erros artificiais.
- Base: Java 21, Boot 3.5.16, Web/Validation; JPA/driver só no 4B. Testes unitários e integração têm comandos distintos e evidência explícita.
- Checkpoints reproduzíveis em tooling/cap01-reference, empacotados por tooling/build-cap01-checkpoints.py; validar com tooling/validate-cap01.py --integration.
- Contrato e cronograma: .specs/10-cap1-fluidez-preservando-atos.md.

## Cap 1 — consulta do professor (2026-09-19)
- Aplicada a skill `professor-txt`: cola curta em `professor.txt` e correções completas
  em `professor-resolucoes.txt`, dentro da pasta do capítulo.
- Os 27 pontos seguem a ordem visual; mantenha números e títulos dos dois TXTs
  sincronizados com os marcadores discretos `[NN]` do HTML, incluindo atividades.
- Não incluir links ou anúncios dos TXTs no capítulo. Ausência de links não é
  controle de acesso. Os arquivos não registram progresso presumido da turma.
- Soluções de AdicionarItem, pagamento e consulta são referências para correção;
  os ZIPs de retomada continuam terminando em CriarPedido/HTTP.

## Cap 2 — OO/SOLID por evidências (2026-09-19)
- Capítulo em `capitulos/02-oo-de-verdade-e-solid/`; contrato didático em
  `.specs/11-cap2-oo-solid.md`. O domínio aprovado do Cap 1 não é tornado anêmico.
- Laboratório defeituoso e solução são projetos independentes (`br.com.revisao`).
  Caracterização verde reproduz bugs conhecidos; correção troca a expectativa com
  justificativa. SOLID não impõe interface por classe nem achado por letra.
- Base consolida tarefas do Cap 1. CancelarPedido reutiliza Pedido.cancelar e Pedidos:
  aberto 200, pago/cancelado 409, ausente 404, sem gravar em recusas. Não promete
  estorno, concorrência, idempotência de repetição nem integração de cobrança.
- Manter os 21 pontos do HTML, professor.txt e professor-resolucoes.txt sincronizados.
  Não colocar links dos TXTs no capítulo. Caderno usa armazenamento próprio cap02.
- Fontes de apoio em tooling/cap02-*. Empacotar com build-cap02-checkpoints.py;
  validar ZIPs extraídos com validate-cap02.py --integration (Postgres isolado).

## Cap 02 vigente — mensageria e pagamentos (2026-09-26)
- Substitui OO/SOLID como tema imediato: `capitulos/02-pedidos-mensageria/`.
- OO/SOLID anterior preservado; aprofundamento a partir do Cap 03, sequência a revisar.
- Leia `.specs/13-cap2-mensageria-pagamentos.md`. Prompts com marca-texto amarelo do
  Python Web Cap 07, cópia de texto puro; desenhos prontos no lugar de pranchetas.
- Fontes e referência em `tooling/cap02-mensageria/`; validar com
  `python3 tooling/validate-cap02-mensageria.py --integration`.
- Manter 29 pontos (expansão de 26/09) e os dois TXTs sincronizados. Sem links dos TXTs.
- Nível iniciante explícito neste capítulo: teoria antes da prática, termo definido antes do
  uso, desenho ou fluxo para cada mecanismo. Fluxos HyperFrames: editar em
  tooling/cap02-mensageria/fluxos-hyperframes/_kit e rodar build.py; nunca editar fluxo/*.html.
- Pagamentos são simulados. Explicitar limites banco/publicação e deduplicação.

## Cap 03 — Kafka (2026-10-09; prática refeita em 2026-10-16)
- `capitulos/03-pedidos-kafka/`; contrato em `.specs/14-cap3-kafka.md`. Aula dada em 17/10 (10/10 cancelada).
- Parte 1 (pontos 01–08: teoria, vídeos 8-bit, simuladores page-local em `cap3.js`) aprovada: não mexer.
- Cinco vídeos 8-bit (HyperFrames) nos pontos 04/06/07/19/20, fontes em `tooling/cap03-kafka/video-*`
  + biblioteca `pixel8/` (sala da Programa AI em pixel art).
- Prática = **Loja Café** (pontos 09–18): React + Spring Boot 4 + Flask, primeiro por HTTP, depois com
  Kafka; Analytics em Python lê o passado. Mapa vivo (`#tpl-mapa-loja` + `.mapa-vivo[data-estagio]`).
- Referência: `tooling/cap03-kafka/loja-cafe.bundle` (tags inicio, ato1–ato4); ZIPs com
  `tooling/build-loja-cafe.py`; validar com `python3 tooling/validate-loja-cafe.py <clone do bundle>`.
- Manter 23 pontos do HTML, professor.txt e professor-resolucoes.txt sincronizados. Sem links dos TXTs.
- Dentro do container do Kafka sempre `kafka:19092`; no host, `localhost:9092`. Tópicos com hífen.
  Produtor Python com `partitioner: murmur2_random` (mesma partição que o Java).

## ⭐ Padrão de capítulo vigente (2026-10-30): formato Fullstack/Iniciantes
- Capítulos novos ou refeitos seguem o esqueleto do `../novo-material-fullstack` (Cap 11) e do
  `../programacao-iniciantes-v2`: hero + chips + Meta; ~10–13 `step-section` com `step-header` e um
  `card`; teoria-chave curta (`analogy` + "Regra:") e prática guiada; quiz, `toggler`, `checkpoint`.
- Nada de zonas, `part-head`, horários, kickers, caixas teoria/limite/prova ou simuladores longos no
  HTML: cronograma só no `professor.txt`. Detalhe no topo de `.specs/02-padroes-didaticos.md`.
- O professor reprovou dois formatos seguidos antes deste. Não volte ao formato dos Caps 0–3.

## Cap 04 — SOLID na mão (v3, 2026-10-30)
- `capitulos/04-oo-e-solid-do-zero/`; contrato em `.specs/15-cap4-oo-solid-do-zero.md`. Só SOLID, código
  à mão (src/main digitado, testes copiados), uma seção por letra; agente só revisa (ponto 10).
- Projeto: `tooling/cap04-oo-solid/gerar_biblioteca.py` → `biblioteca.bundle` (tags inicio, s, o, l, i, d);
  ZIPs com `tooling/build-cap04-biblioteca.py`; validar com `python3 tooling/validate-cap04-biblioteca.py`.
  Página gerada por `tooling/cap04-oo-solid/montar_index.py <clone do bundle>`: edite o script e regenere.
- Manter 12 pontos do HTML, professor.txt e professor-resolucoes.txt sincronizados. Sem links dos TXTs.
- Ponto 12 = bônus Spring + Kafka (fora do cronograma). Fontes `tooling/cap04-oo-solid/bonus-spring/`,
  ZIPs `gerar_bonus_spring.py` (nomes bonus-spring-kafka-*: o build da Biblioteca apaga biblioteca-*),
  validar com `python3 tooling/validate-cap04-bonus.py` (Docker). A regra é a tag d sem mudar uma linha.
- Cada letra abre com 📖 "O conceito" (teoria geral, `analogy conceito`, constantes CONCEITO_* no
  montar_index.py) antes da 💡 ideia: o professor sentiu falta da teoria antes da prática (07/11/2026).
  Usa o componente `analogy`, não é a caixa teoria/limite/prova reprovada.

## Cap 05 — A Biblioteca vai para a nuvem (2026-11-12)
- `capitulos/05-aws-serverless/`; contrato em `.specs/16-cap5-aws-serverless.md`. Lambda + API Gateway +
  DynamoDB com **Serverless Framework v3** (não SAM, não v4), Java 21 puro, front sem build na Vercel,
  deploy pelo GitHub Actions com access key nos Secrets. Conta real de cada aluno, `us-east-1`.
- **Aqui o agente escreve o código** (pedido do professor): o aluno desenha (liga as peças no mapa) antes de cada
  passo, roda os comandos de nuvem e confere. Formato da página continua o Fullstack/Iniciantes; cada
  ponto de construção tem 📖 conceito → 💡 ideia → ✏️ desenhe → 🤖 prompt → 🔎 confira → ▶️ → ✅ → 🧠.
- Fonte: `tooling/cap05-aws-serverless/referencia/` (estado final) + `atos/` (serverless.yml por ato).
  ZIPs com `python3 tooling/build-cap05-biblioteca-serverless.py`; validar com
  `python3 tooling/validate-cap05-biblioteca-serverless.py` (sem AWS: testes, jar, `serverless package`).
  Página gerada por `python3 tooling/cap05-aws-serverless/montar_index.py`: edite o script e regenere.
- Manter 13 pontos do HTML, professor.txt e professor-resolucoes.txt sincronizados. Sem links dos TXTs.
  O 13 é um card para o desafio enxuto `capitulos/05b-desafio-achados/` (Achados e Perdidos, 5 etapas só com
  roteiro e prompts), gerado por `python3 tooling/cap05-aws-serverless/montar_desafio.py`.
- **Nunca rode deploy na conta do professor sem ele pedir.** As saídas de deploy/console/Vercel/Actions
  na página são formato esperado até alguém fazer o roteiro numa conta real (ver "O que NÃO foi provado").
- **Desde 28/11/2026 o desenho é o mapa de ligar** (`.mapa-nuvem` em `cap5.js`, modos `ligar`, `vitrine`,
  `fixo`; estágios 0–6; peças, ligações, pistas e armadilhas no topo do script). O aluno toca em duas
  peças para ligá-las; o draw.io saiu da sala (o `.drawio` de `apoio/` ficou como extra). Componente
  `ligue(estagio, texto)` no montar_index.py. Estado em `localStorage` (`cap05:mapa`).
- Máquinas 3D em CSS `preserve-3d` (classe `.maq`, `cubo()` em `cap5.js`), sem biblioteca e sem
  autostart: 🧱 torre "quem cuida de quê" e 🌙 "um dia na Biblioteca" no ponto 03, 🏭 esteira no 05.
- **Sem AWS CLI (14/11):** tudo de AWS no console web; a chave vai só para os Secrets e todo deploy sai
  do Actions. Ordem: 04 IaC (CloudFormation vazio) → 05 CI/CD → ☕ → 06 DynamoDB → 07 Página.
- Vídeos: desde 28/11/2026 no estilo "peça por peça" (diorama 3D, motor do Fullstack), em
  `tooling/cap05-aws-serverless/video-pecas/`, publicados como `video/pecas-{serverless,iac,cicd}.mp4`
  nos pontos 03/04/05, reaproveitando as vozes dos 8-bit (sem geração nova). Os 8-bit antigos
  (`video-servidor-que-dorme`, `video-receita-da-infra`, `video-esteira`) ficaram no disco, fora da página.
  Falas em `FALAS_*` do montar_index.py. A função `video()` só inclui o player quando o `.mp4` existe.

