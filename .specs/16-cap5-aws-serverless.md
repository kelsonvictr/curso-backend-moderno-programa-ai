# 16 — Cap 05: A Biblioteca vai para a nuvem (AWS serverless)

Pasta: `capitulos/05-aws-serverless/`. Criado em 12/11/2026. Data da aula: a confirmar com o professor.

## Pedido do professor (12/11/2026)
"Construir um sistema serverless completo, com Lambda, API Gateway e Dynamo em uma conta real da
AWS de cada um. Repo do GitHub, gerar secret key, colocar na Actions, Serverless Framework, bem
estilo fazemos na Programa AI e classcontent. Explicar bem todo conceito de serverless, IaC,
Actions, CI/CD." Depois acrescentou, nesta ordem:
- código construído por **agentes de IA**, e a turma **desenha a arquitetura no draw.io a cada passo**;
- um **frontend** para o sistema ficar completo, **simples e na Vercel**, chamando o API Gateway
  (S3 + CloudFront descartados: "overkill");
- "inclusive aqueles vídeos didáticos" (8-bit, skill `video-8bit-didatico`).

## Decisões
| Tema | Decisão | Por quê |
|---|---|---|
| Escopo | Lambda + API Gateway (HTTP API) + DynamoDB + GitHub Actions + front na Vercel | Substitui o Bloco 3 antigo (SQS, SNS, S3, Streams, capstone). Turma mista: um sistema pequeno de ponta a ponta |
| IaC | **Serverless Framework v3** (`npm install -g serverless@3`, `frameworkVersion: '3'`) | É o que o professor usa em produção (classcontent, inscrição). A v4 exige login e uma chave a mais por aluno. Substitui o SAM decidido em 03/09 |
| Linguagem | **Java 21 puro**, sem Spring, Maven Wrapper | O curso é Java; o build do jar dá um pipeline com teste e empacotamento de verdade. O stack do professor é Python: se ele preferir espelhar, só o `backend/` muda |
| Domínio | **Biblioteca do Bairro** (`POST /livros`, `GET /livros`, `GET /ola`) | A turma conhece do Cap 04; zero carga de domínio |
| Credenciais | Usuário IAM `deploy-biblioteca` com access key criada no console e colada **só** nos Secrets do GitHub | Mesmo padrão dos workflows do professor. OIDC aparece só como "no mercado" |
| Sem AWS CLI (14/11) | **Tudo de AWS no console web.** Ninguém instala AWS CLI, Node ou Serverless no notebook; todo deploy sai do Actions. A esteira (05) vem logo depois da receita (04); remover = S3 Empty + CloudFormation Delete | Pedido do professor no dia da aula: "quero usar 100% no console web com eles mesmo". A chave nunca toca o notebook |
| Quem codifica | O **agente**, por prompt (contexto, tarefa, limites, evidência, pausa). O aluno desenha antes, roda os comandos de nuvem e confere | Pedido explícito; exceção à regra "fundamentos à mão" do padrão de 30/10 |
| Desenho | **draw.io** (app.diagrams.net) em todos os atos: desenha → pede → confere. O `.drawio` fica em `docs/` do repo do aluno | Pedido explícito. O gabarito de cada estágio é o mapa vivo do capítulo, atrás de um 👀 |
| Região | `us-east-1` | Mais barata, tudo disponível, é a do exemplo de aula do professor |

## Riscos assumidos (e a contenção)
- **Chave vazada.** A chave de deploy tem `AdministratorAccess` (o deploy cria IAM, Lambda, API,
  tabela e CloudFormation). Contenção: usuário só de deploy, nunca o root; a chave nunca entra em
  arquivo, commit ou conversa com o agente (regra no `AGENTS.md` do aluno); `.gitignore` pronto;
  budget de US$ 5; a chave é apagada quando o aluno termina o desafio (ponto 11).
- **Conta AWS trava a aula.** Cartão, telefone e ativação de até 24 h: a conta é tarefa da
  véspera (seção 8 do `setup/`). Conta nova no plano **Free** não gera cobrança.
- **Uma tarde é curta.** Corte natural depois do ponto 05 (API no ar): vira dois sábados se precisar.
- **Cold start.** Java 21 com o SDK leva alguns segundos na primeira chamada. Vira conteúdo
  (a função dormia), não defeito. `memorySize: 1024` reduz.

## Estrutura (13 pontos; ordem refeita em 14/11 para o fluxo sem CLI; 13 acrescentado em 04/12)
01 A Biblioteca vai para a nuvem (história, mapa da tarde) · 02 Conferir a bancada (console em
us-east-1, budget, Java, repo, `AGENTS.md`, primeiro desenho) · 03 Serverless: uma função no console
· 04 IaC: a receita vai para o GitHub e o CloudFormation continua vazio · 05 CI/CD: chave no IAM →
Secrets → workflow → push publica · ☕ · 06 DynamoDB · 07 Front na Vercel + CORS · 08 BugZilla da
nuvem · 09 Desafio individual (`DELETE /livros/{id}`) · 10 O agente revisa a infra · 11 Desligar
tudo (console) · 12 O que você leva · 13 Desafio extra: um sistema seu (card que abre o roteiro enxuto
`capitulos/05b-desafio-achados/`, gerado por `montar_desafio.py`: Achados e Perdidos num repositório novo
com a Biblioteca como molde, 5 etapas com prompt, confira e prova; em sala se sobrar tempo, antes do
11, senão casa).

Cada ponto de construção (03–07): 📖 conceito (`analogy conceito`: nome oficial, o que diz, por que
existe, como reconhecer, cuidado) → 💡 ideia + Regra → ✏️ desenhe no draw.io → 🤖 peça ao agente
(prompt marcado) → ▶️ você dá o push → ✅ prova no console → 🧠 1 quiz → 👀 Travou? (erros + ZIP).
Mapa vivo e `apoio/arquitetura-biblioteca.drawio` (gerado por `gerar_drawio.py`): estágios Conta
vazia · Console · IaC · Esteira · DynamoDB · Página.
Formato Fullstack/Iniciantes (`02-padroes-didaticos.md`): sem zonas, partes ou horários no HTML.

## O que o aluno vê acontecer
| Ponto | Dor visível | O que se constrói | Prova |
|---|---|---|---|
| 03 | "precisa de servidor ligado 24 h?" | Lambda Python criada à mão no console | botão Test responde; log no CloudWatch |
| 04 | ninguém sabe refazer os cliques | `OlaHandler` + `serverless.yml` | arquivo no GitHub, CloudFormation vazio: receita não executa sozinha |
| 05 | quem executa a receita, sem chave no notebook? | chave no IAM → Secrets + workflow | push publica; `/ola` responde; 11 recursos; teste quebrado barra |
| 06 | a função esquece tudo | 2 funções + tabela + IAM mínimo | `POST` devolve 201, `GET` lista; item visível no console |
| 07 | só quem sabe `curl` usa | página na Vercel + CORS | erro de CORS no Console → push → livro aparece |
| 11 | "e se eu apagar tudo?" | S3 Empty + CloudFormation Delete | stack some; um push recria |

## Fontes e provas
- `tooling/cap05-aws-serverless/referencia/`: o projeto no estado final (ato 5).
  `atos/serverless.ato{2,3}.yml`: o `serverless.yml` dos atos intermediários.
- `python3 tooling/build-cap05-biblioteca-serverless.py` → `apoio/biblioteca-serverless-ato{2..5}.zip`
  (desde 14/11: ato2 = 04 IaC, ato3 = 05 +workflow, ato4 = 06 +livros, ato5 = 07 +página e CORS).
- `python3 tooling/validate-cap05-biblioteca-serverless.py` → 4/4 OK em 12/11 e de novo em 14/11/2026
  (`VALIDACAO.json`): testes, jar de 13,4 MB e `serverless package` v3.40.0 com credenciais falsas.
  Atos 2 e 3 geram 11 recursos de CloudFormation; atos 4 e 5 geram 24.
- `tooling/cap05-aws-serverless/montar_index.py` gera o `index.html` com os arquivos da referência.
  Edite o script e regenere.
- Fatos conferidos em 12/11/2026: Lambda `java21` suportado até 30/06/2029 (docs AWS); contas novas
  têm plano Free de 6 meses com até US$ 200 em créditos e sem cobrança até o upgrade (AWS Free
  Tier); Serverless v4 exige login/chave mesmo no uso gratuito (docs Serverless).

## ⚠️ O que NÃO foi provado
- **Nenhum deploy real foi feito.** As saídas de `serverless deploy`, do console da AWS, da Vercel e
  do GitHub Actions no capítulo são o formato esperado, não capturas. Endereços aparecem como
  `SEU-ID`. Antes da aula: fazer o roteiro inteiro numa conta e trocar pelas saídas reais.
- Tempo de cold start e duração do deploy não foram medidos.

## Vídeos 8-bit (publicados em 12/11/2026)
Três vídeos, um por conceito, em `tooling/cap05-aws-serverless/video-*`:
`servidor-que-dorme` (ponto 03, serverless, 72,7 s), `receita-da-infra` (ponto 04, IaC, 74,6 s),
`esteira` (ponto 05 desde 14/11, CI/CD, 67,0 s). Falas em `montar_index.py` (FALAS_*); `gerar_roteiros.py` escreve
os `voz/roteiro.json` (a transcrição da página e a voz saem da mesma lista).
- 12/11/2026: professor autorizou as vozes (2.540 caracteres; +81 para regravar a fala do Git, que a
  voz leu errado: o texto falado é "Guit", a legenda mostra "Git").
- Cenas em `scripts/build.py` de cada projeto; `hyperframes check` passou nos três.
- A Press Start 2P não tem Ó nem É maiúsculos: no telão, troque a palavra (HORA, REGISTRO) em vez de acentuar.
- `treme()` devolve o x para 0: não use em elemento que foi deslocado com `tl.to(... x)`.
- Esconda o telão num estalo antes do `fimDeFase` (texto no meio do fade reprova no contraste).
- 12/11/2026: professor aprovou ("Renderizar os três"). Renderizados em 1080p (~7 MB cada) e
  publicados com `publicar.py` em `capitulos/05-aws-serverless/video/` (MP4 + capa). A página foi
  regenerada: players nos pontos 03, 04 e 07, antes do 📖 conceito, sem autoplay, 720 px.
- Para refazer um vídeo: edite `FALAS_*` → `gerar_roteiros.py` → vozes só da fala mudada → `montar.sh`
  → preview → `publicar.py` → `montar_index.py`.

## Reforço de 28/11/2026: mapa de ligar, máquinas 3D e vídeos "peça por peça"
Pedido do professor: "está legal mas queria melhor": vídeos no estilo do Fullstack (as caixinhas),
animações 3D bem didáticas, o pessoal desenhar a arquitetura "apenas ligando as coisas, como no
primeiro cap do Fullstack novo no ClassContent", e algo mais elaborado para iniciantes entenderem
serverless, "sem mudar muito, apenas melhorar". Os 12 pontos e a ordem não mudaram.

| Tema | Decisão | Por quê |
|---|---|---|
| Desenho | **Mapa de ligar** na própria página (`.mapa-nuvem`, `cap5.js`): tocar em duas peças liga; cada ligação responde a uma pista; estágios 0–6 (6 = desafio). O draw.io saiu da sala; o `.drawio` de `apoio/` virou extra na tarefa de casa | Pedido explícito. Substitui a decisão "draw.io em todos os atos" de 12/11 |
| Um desenho só | O mapa vivo (`#tpl-mapa-nuvem`) foi absorvido: ponto 01 = modo `vitrine` (botões por estágio), ponto 12 = modo `fixo` | Dois desenhos diferentes da mesma arquitetura confundiriam |
| Armadilhas | Ligação errada comum tem resposta própria (notebook → AWS, GitHub → porta no estágio 2, porta → banco, ola → banco, Vercel → API) | É onde o iniciante erra o modelo mental; o erro vira conteúdo |
| CloudFormation no mapa | Peça própria a partir do estágio 3; o GitHub liga nela | O aluno abre o CloudFormation no console três vezes (vazio, 11 recursos, apagar) |
| Estado | `localStorage` `cap05:mapa`; ligações de passos anteriores já vêm desenhadas | Quem pulou um passo não fica travado |
| Serverless do zero (ponto 03) | Degraus servidor → nuvem → "quem cuida de quê"; evento → função → resposta; vocabulário; limite ("não serve para tudo") | Turma mista: quem nunca viu nuvem precisa do chão antes do conceito |
| Máquinas 3D | CSS `preserve-3d`, sem biblioteca, sem autostart: 🧱 torre (6 camadas × 3 jeitos de hospedar), 🌙 um dia na Biblioteca (servidor 24 h × função, partida a frio, dia de 40 visitas), 🏭 esteira (push passo a passo, teste quebrado para antes de publicar) | Padrão das máquinas da Aula 01 do Fullstack no ClassContent |
| Vídeos | Refeitos no motor "peça por peça" (diorama 3D), **reaproveitando as vozes dos 8-bit** (mesmo elenco e ids), sem geração paga; trechos de linguagem de jogo cortados do áudio | Pedido explícito; custo zero de voz |

Não provado neste reforço: nenhum deploy real continua valendo (ver acima). Os números da máquina
"um dia" são ilustração (85 ms de partida a frio e 2 ms de execução, tirados do exemplo de saída do
botão Test da página). **A conferir numa conta real:** desde agosto de 2025 a AWS passou a cobrar a
fase de inicialização da Lambda; a linha `Billed Duration: 2 ms` com `Init Duration: 85.10 ms` do
exemplo do ponto 03 pode aparecer diferente no console.
Tempo: o ponto 03 cresceu ~10 min; o mapa de ligar é mais rápido que o draw.io nos pontos 04–07
(cronograma refeito no professor.txt, intervalo mantido às 15:20).

### Vídeos "peça por peça" (publicados em 28/11/2026)
`video/pecas-serverless.mp4` (81,8 s, ponto 03), `pecas-iac.mp4` (82,9 s, ponto 04) e `pecas-cicd.mp4`
(77,7 s, ponto 05), cada um com `-capa.jpg`. Fonte em `tooling/cap05-aws-serverless/video-pecas/`
(`scripts/gerar.py` com `vozes`, `montar` e `--ensaio`; `scripts/cena-nuvem.js`; `scripts/renderizar.py`;
motor, rodapé e `comum/` copiados do Fullstack do ClassContent).
- **Vozes:** nenhuma geração nova. Os clipes dos 8-bit foram reaproveitados e os trechos "Mundo cinco,
  fase N." e "Fase completa!" cortados com ffmpeg pelos tempos de palavra. A assinatura final ("Na
  Programa AI, a gente monta peça por peça.") é um clipe já pago do Cap 14 do Fullstack (`comum/voz-fim/`).
- **Conferido:** `hyperframes check` nos três, transcrição whisper do áudio final batendo com as falas,
  oito quadros por vídeo e as três capas. **Não conferido:** reprodução contínua do começo ao fim; e a
  transcrição não foi repetida depois do último ajuste de câmera em IaC e CI/CD (a voz não mudou).
- DynamoDB não aparece nos vídeos (nenhuma fala trata dele). As listas `FALAS_*` do montar_index.py
  espelham estes vídeos; o `gerar_roteiros.py` é dos 8-bit e não deve ser rodado sem necessidade.
- Os MP4 8-bit e as pastas `video-*` antigas continuam no disco, fora da página.
