#!/usr/bin/env python3
"""Monta capitulos/05b-desafio-achados/index.html (desafio do Cap 05: Achados e Perdidos).

Uso: python3 tooling/cap05-aws-serverless/montar_desafio.py
Capítulo enxuto, só roteiro e prompts: o aluno refaz sozinho a arquitetura do Cap 05 (Lambda, API
Gateway, DynamoDB, Vercel, GitHub Actions) num sistema novo, com a Biblioteca como molde.
Reaproveita os componentes e o CSS do Cap 05. Edite este script e regenere; não edite o HTML à mão.
"""
from montar_index import ROOT, prompt, toggler, confira, cliques, passo, tip, warning, quiz, copiar, tabela, PROMPT_6

SAIDA = ROOT / 'capitulos/05b-desafio-achados/index.html'
SECOES = []


def secao(sid, icone, titulo, sub, corpo):
    SECOES.append((sid, icone, titulo))
    return (f'<section class="step-section" id="{sid}"><div class="step-header"><div class="step-number sn-aws">{icone}</div><div>'
            f'<div class="step-title">{titulo}</div><div class="step-sub">{sub}</div></div></div>\n<div class="card">\n{corpo}\n</div></section>\n'
            '<div class="section-connector"><div class="line"></div></div>\n')


def objetivo(texto, desenho):
    return (f'<div class="direct-note"><strong>Objetivo:</strong> {texto}</div>'
            f'<p class="desenho-etapa">✏️ <strong>Antes do prompt, desenhe</strong> no caderno as peças desta etapa: {desenho}</p>')


def push(msg):
    return copiar('no terminal, na raiz do repositório achados-serverless', f'git add .\ngit commit -m "{msg}"\ngit push')


def prova(itens):
    return passo('✅ Prove') + confira(itens)


# ═════════════════════════════════════════════════════════════════════════════════════════════════
# O roteiro
# ═════════════════════════════════════════════════════════════════════════════════════════════════
S_ROTEIRO = (
    '<p>Na padaria do Seu Joaquim, vizinha da Biblioteca, os achados e perdidos do bairro moram num caderno: “guarda-chuva preto, achado no ponto de ônibus”. Ele viu a página da Dona Marta e quer uma igual.</p>'
    + '<p>Você vai construir esse sistema <strong>sozinho</strong>, com a mesma arquitetura da Biblioteca: back, banco e página, publicados pela esteira. Não há teoria nova aqui. São cinco etapas, cada uma com um prompt pronto, o que conferir e como provar.</p>'
    + '<div class="analogy"><div class="analogy-title">A ideia</div><p>A Biblioteca é o molde. O agente lê o repositório dela e monta o novo. O seu trabalho de engenharia está no que <em>muda</em>: nomes, tabela, permissões e a origem do CORS. É ali que uma cópia apressada quebra o sistema novo, ou o antigo.</p>'
      '<p class="regra"><strong>Regra:</strong> o molde se reaproveita; os nomes, não.</p></div>'
    + passo('🗺️ As peças e a etapa em que cada uma entra')
    + tabela(['Peça', 'O que faz nos Achados', 'Entra na etapa'], [
        ['GitHub + Actions', 'guarda o código e publica a cada push, com a chave nos Secrets', '1'],
        ['API Gateway', 'o endereço público: recebe <code>GET</code>, <code>POST</code> e <code>DELETE</code> em <code>/achados</code>', '1'],
        ['Lambda <code>listarAchados</code>', 'devolve a lista de achados', '1'],
        ['DynamoDB + Lambda <code>registrarAchado</code>', 'a tabela que guarda os achados e a função que grava neles', '2'],
        ['Vercel', 'guarda a página; quem chama a API é o navegador', '3'],
        ['Lambda <code>devolverAchado</code>', 'apaga o achado quando o dono aparece', '4'],
      ])
    + '<div class="checkpoints">'
      '<div class="checkpoint"><div class="checkpoint-mark">1</div><div><h4>Esqueleto e esteira</h4><p>Uma função no ar, publicada pelo push.</p></div></div>'
      '<div class="checkpoint"><div class="checkpoint-mark">2</div><div><h4>O banco</h4><p>Cadastrar e listar achados numa tabela.</p></div></div>'
      '<div class="checkpoint"><div class="checkpoint-mark">3</div><div><h4>A página</h4><p>Na Vercel, esbarrando no CORS e liberando só a sua origem.</p></div></div>'
      '<div class="checkpoint"><div class="checkpoint-mark">4</div><div><h4>Devolvido!</h4><p>Apagar um achado pela página.</p></div></div>'
      '<div class="checkpoint"><div class="checkpoint-mark">5</div><div><h4>Revisar e desligar</h4><p>O agente revisa; você julga e desliga as duas pilhas.</p></div></div>'
      '</div>'
    + tip('Começou em sala e não terminou?', 'Continue em casa, da etapa em que parou. Cada etapa termina com o sistema funcionando.')
)

# ═════════════════════════════════════════════════════════════════════════════════════════════════
# Bancada
# ═════════════════════════════════════════════════════════════════════════════════════════════════
S_BANCADA = (
    cliques([
        'No GitHub, crie o repositório <strong>privado</strong> <code>achados-serverless</code> e clone-o <strong>na mesma pasta</strong> onde está o <code>biblioteca-serverless</code>, um ao lado do outro. Assim o agente acha o molde em <code>../biblioteca-serverless</code>.',
        'A chave secreta da Biblioteca só apareceu uma vez e foi direto para os Secrets dela. Então, no console da AWS, abra <strong>IAM → Users → deploy-biblioteca → Security credentials → Create access key</strong> e gere uma <strong>segunda access key</strong> (o IAM aceita duas por usuário).',
        'No repositório novo, em <strong>Settings → Secrets and variables → Actions</strong>, crie <code>AWS_ACCESS_KEY_ID</code> e <code>AWS_SECRET_ACCESS_KEY</code> com a chave nova. Da página da AWS direto para o GitHub, sem passar por arquivo.',
        'Abra o agente (Claude Code, Codex ou Antigravity) no terminal, <strong>dentro</strong> da pasta <code>achados-serverless</code>.'])
    + warning('A Biblioteca precisa continuar de pé?', 'Não. O agente só lê os arquivos dela no disco. Mas a chave precisa estar viva: não apague as access keys até terminar.')
)

# ═════════════════════════════════════════════════════════════════════════════════════════════════
# Etapa 1 · Esqueleto e esteira
# ═════════════════════════════════════════════════════════════════════════════════════════════════
PROMPT_1 = '''
[CONTEXTO]
Este repositório (achados-serverless) está vazio. Ao lado dele, em ../biblioteca-serverless,
está a Biblioteca que publiquei na aula: Java 21 puro, Serverless Framework v3, deploy pelo
GitHub Actions com a chave nos Secrets.
Vou construir os Achados e Perdidos do bairro com a mesma arquitetura, em etapas.
Etapa 1: só a esteira publicando uma função.

[TAREFA]
Usando a Biblioteca como molde, crie:
- AGENTS.md e CLAUDE.md, com o nome do sistema trocado.
- backend/ com o Maven Wrapper, o pacote br.com.achados e a função listarAchados em
  GET /achados, que por enquanto devolve [] (lista vazia), com um teste.
- backend/serverless.yml com service: achados-serverless.
- .github/workflows/deploy.yml igual ao da Biblioteca.

[LIMITES]
../biblioteca-serverless é só leitura: não altere nada lá.
Sem tabela, sem IAM e sem página por enquanto. Não rode git push nem nada de AWS.

[EVIDÊNCIA]
Liste os arquivos criados, mostre o serverless.yml inteiro e rode os testes pelo Maven Wrapper.

[PAUSA]
Mostre o plano e espere o meu OK.
'''

S_ETAPA1 = (
    objetivo('uma função no ar, publicada pelo push. Ainda sem banco: o <code>GET /achados</code> devolve uma lista vazia.',
             'GitHub → Actions → AWS, e API Gateway → <code>listarAchados</code>.')
    + prompt('Prompt 1 · esqueleto e esteira', PROMPT_1)
    + passo('🔎 Confira antes do push')
    + confira([
        'O <code>service:</code> é <code>achados-serverless</code>. Se ficar <code>biblioteca-serverless</code>, o push <strong>sobrescreve a Biblioteca</strong>.',
        'Nenhum <code>livro</code> sobrou no código, nos testes ou no <code>serverless.yml</code>.',
        'Os testes passaram no terminal do agente.',
        'Nada mudou na Biblioteca: na pasta dela, <code>git status</code> diz <em>nothing to commit</em>.'])
    + push('Esqueleto dos Achados e esteira')
    + prova([
        'Na aba <strong>Actions</strong> do repositório novo, a execução ficou verde.',
        'No log do passo <strong>Publicar na AWS</strong>, copie o endereço e abra <code>…/achados</code> no navegador: aparece <code>[]</code>.',
        'No <strong>CloudFormation</strong> há duas pilhas: <code>biblioteca-serverless-dev</code> e <code>achados-serverless-dev</code>.'])
    + toggler('👀 Travou?',
              '<p><strong>“Permission denied” no passo “Rodar os testes”.</strong> O <code>mvnw</code> perdeu a permissão de execução na cópia. Peça ao agente para rodar <code>git update-index --chmod=+x backend/mvnw</code>, faça commit e push.</p>'
              '<p><strong>A esteira para em “Entrar na AWS”.</strong> Faltam os Secrets no repositório novo. Cada repositório tem os seus.</p>'
              '<p><strong>Só existe uma pilha, e a Biblioteca mudou.</strong> O <code>service</code> ficou igual. Corrija o nome e dê push; depois rode <strong>Run workflow</strong> na esteira da Biblioteca para trazê-la de volta.</p>')
)

# ═════════════════════════════════════════════════════════════════════════════════════════════════
# Etapa 2 · O banco
# ═════════════════════════════════════════════════════════════════════════════════════════════════
PROMPT_2 = '''
[CONTEXTO]
A esteira publica o GET /achados, que ainda devolve []. Etapa 2: os achados ganham memória,
como os livros na Biblioteca.
Meu desenho: API Gateway → registrarAchado (POST /achados) → tabela, com PutItem;
API Gateway → listarAchados (GET /achados) → tabela, com Scan.

[TAREFA]
- Uma tabela DynamoDB no serverless.yml, com chave id (texto) e cobrança por uso.
- POST /achados recebe {"oQue": "...", "onde": "..."}, gera o id, grava e responde 201 com o item.
  Sem oQue ou sem onde, responde 400.
- GET /achados passa a ler da tabela.
- Testes para os dois handlers, sem AWS, como na Biblioteca.

[LIMITES]
IAM só dynamodb:PutItem e dynamodb:Scan, só nesta tabela. Nada de "*".
Não altere a Biblioteca. Não rode git push.

[EVIDÊNCIA]
Mostre o diff do serverless.yml e rode os testes.

[PAUSA]
Mostre o plano e espere o meu OK.
'''

S_ETAPA2 = (
    objetivo('cadastrar e listar achados numa tabela de verdade.',
             'as duas funções ligadas à tabela, com o nome da ação do IAM em cada seta.')
    + prompt('Prompt 2 · o banco', PROMPT_2)
    + passo('🔎 Confira antes do push')
    + confira([
        'A tabela tem <code>BillingMode: PAY_PER_REQUEST</code>. Com capacidade provisionada, ela cobra mesmo parada.',
        'O bloco <code>iam</code> tem só <code>PutItem</code> e <code>Scan</code>, e o <code>Resource</code> aponta para esta tabela, não para <code>"*"</code>.',
        'O cliente do DynamoDB é criado uma vez, no construtor do handler, e não a cada chamada.'])
    + push('Achados ganham uma tabela')
    + prova([
        'No Insomnia, um <code>POST …/achados</code> com <code>{"oQue": "guarda-chuva preto", "onde": "ponto de ônibus"}</code> devolve <strong>201</strong> com um <code>id</code>.',
        'Um <code>GET …/achados</code> mostra o achado.',
        'No console do <strong>DynamoDB</strong>, a tabela <code>achados-serverless-dev-…</code> tem o item (<strong>Explore items</strong>).'])
    + toggler('👀 Travou?',
              '<p><strong>500 no POST.</strong> Abra Lambda → função → <strong>Monitor → View CloudWatch logs</strong>. <em>AccessDenied</em> quer dizer que falta a ação no IAM ou que o <code>Resource</code> aponta para a tabela errada.</p>')
)

# ═════════════════════════════════════════════════════════════════════════════════════════════════
# Etapa 3 · A página
# ═════════════════════════════════════════════════════════════════════════════════════════════════
PROMPT_3 = '''
[CONTEXTO]
A API está no ar em <cole aqui o endereço que a esteira mostrou>.
Etapa 3: um navegador abre uma página hospedada na Vercel, e a página chama a API.

[TAREFA]
Crie a pasta frontend/ com uma página só, sem build e sem framework, no molde do
frontend/ da Biblioteca:
- index.html: formulário (o que é e onde foi achado) e a lista dos achados.
- app.js: GET /achados ao abrir e POST /achados ao enviar. Mostre erros na tela e no console.
- config.js: uma constante API_URL com o endereço da API.

[LIMITES]
Sem npm e sem dependências. Não mexa no backend.
Não configure CORS ainda: eu quero ver o erro primeiro. Não rode git push.

[EVIDÊNCIA]
Liste os arquivos criados e diga em que linha fica o endereço da API.

[PAUSA]
Mostre o plano e espere o meu OK.
'''

PROMPT_4 = '''
[CONTEXTO]
A página está em <cole aqui o endereço da sua Vercel>. O navegador bloqueou a chamada à API:
"blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present".

[TAREFA]
No serverless.yml, libere CORS no httpApi só para essa origem, com os métodos GET e POST
e o cabeçalho Content-Type.

[LIMITES]
Não use "*" em allowedOrigins. Não mexa no código Java nem no frontend. Não rode git push.

[EVIDÊNCIA]
Mostre o diff do serverless.yml.
'''

S_ETAPA3 = (
    objetivo('dar uma página aos Achados, publicada na Vercel.',
             'navegador → Vercel (carrega a página), navegador → API Gateway (chama a API) e GitHub → Vercel (publica).')
    + prompt('Prompt 3 · a página', PROMPT_3)
    + passo('🔎 Confira antes do push')
    + confira([
        'O <code>API_URL</code> termina no <code>.com</code>: sem barra e sem <code>/achados</code> no fim.',
        'O agente não tocou no <code>backend/</code>.'])
    + push('Página dos Achados')
    + passo('🖱️ Publique na Vercel')
    + cliques([
        'Em vercel.com: <strong>Add New… → Project</strong> e importe o <code>achados-serverless</code>. É um projeto <strong>novo</strong>, separado do da Biblioteca.',
        'Em <strong>Root Directory</strong>, escolha <code>frontend</code>. <strong>Framework Preset</strong>: <em>Other</em>. <strong>Deploy</strong>.',
        'Abra a página e aperte <strong>F12 → Console</strong>. O erro de CORS é o esperado: a API respondeu, e o navegador jogou a resposta fora.'])
    + prompt('Prompt 4 · liberar a origem', PROMPT_4)
    + passo('🔎 Confira antes do push')
    + confira([
        'Em <code>allowedOrigins</code> está o endereço da página <strong>dos Achados</strong>, não o da Biblioteca, com <code>https://</code> e sem barra no fim.',
        'Não há <code>"*"</code> em lugar nenhum.'])
    + push('CORS só para a página dos Achados')
    + prova([
        'Com a esteira verde, recarregue a página: a lista aparece.',
        'Cadastre um achado pelo formulário e veja-o entrar na lista. Abra no celular: é o mesmo endereço.'])
)

# ═════════════════════════════════════════════════════════════════════════════════════════════════
# Etapa 4 · Devolvido
# ═════════════════════════════════════════════════════════════════════════════════════════════════
PROMPT_5 = '''
[CONTEXTO]
Os achados aparecem na página em <cole aqui o endereço da sua Vercel>.
Etapa 4: quando o dono aparece, o achado sai da lista.
Meu desenho: API Gateway → devolverAchado (DELETE /achados/{id}) → tabela.

[TAREFA]
- DELETE /achados/{id} apaga o item e responde 204.
- Um botão "devolvido" em cada item da página.
- Um teste para o handler novo.

[LIMITES]
Permissão nova no IAM só a que o DELETE precisa, só nesta tabela.
No CORS, acrescente só o método novo. Nada de "*". Não rode git push.

[EVIDÊNCIA]
Liste todos os lugares que mudaram e diga por que cada um precisou mudar.

[PAUSA]
Mostre o plano e espere o meu OK.
'''

S_ETAPA4 = (
    objetivo('apagar um achado pela página, quando o dono aparecer.',
             'API Gateway → <code>devolverAchado</code> → tabela. Que ação do IAM vai na seta?')
    + prompt('Prompt 5 · devolvido', PROMPT_5)
    + passo('🔎 Confira antes do push')
    + '<p>Antes de olhar a lista abaixo, responda: <strong>em quantos lugares</strong> o agente precisou mexer para um <code>DELETE</code> funcionar da página até a tabela?</p>'
    + toggler('👀 Os lugares que precisam mudar',
              '<ol><li>O handler novo e um teste para ele.</li><li>A função e a rota <code>DELETE /achados/{id}</code> no <code>serverless.yml</code>.</li>'
              '<li><strong>IAM:</strong> <code>dynamodb:DeleteItem</code>. Sem ela, 500 com <em>AccessDenied</em> no log.</li>'
              '<li><strong>CORS:</strong> <code>DELETE</code> em <code>allowedMethods</code>. Sem ele, funciona no Insomnia e falha na página.</li>'
              '<li>O botão na página.</li></ol>')
    + push('Achado devolvido sai da lista')
    + prova(['Esteira verde. Na página, clique em “devolvido” num achado: ele some da lista e da tabela no console do DynamoDB.'])
)

# ═════════════════════════════════════════════════════════════════════════════════════════════════
# Etapa 5 · Revisar e desligar
# ═════════════════════════════════════════════════════════════════════════════════════════════════
S_ETAPA5 = (
    objetivo('pôr o agente para revisar a infraestrutura que ele escreveu, julgar a revisão e desligar tudo.',
             'nenhuma peça nova. Compare o desenho final com o da Biblioteca: as peças são as mesmas.')
    + '<p>Abra uma conversa <strong>nova</strong> com o agente, para ele não “lembrar” do que escreveu, e cole:</p>'
    + prompt('Prompt 6 · revisor de infraestrutura', PROMPT_6)
    + '<p>Cada resposta tem que apontar para uma linha que você consegue abrir. Resposta sem linha é opinião.</p>'
    + quiz('<span>O revisor sugere trocar as três ações do IAM por <code>dynamodb:*</code>, “para não dar erro quando surgir uma rota nova”. O que você faz?</span>',
           [('Recuso: permissão nova entra quando uma rota nova pedir', True),
            ('Aceito: são só três ações e uma tabela, o risco é pequeno', False),
            ('Aceito, desde que o CORS continue sem asterisco', False)],
           'o erro de permissão é o aviso de que a função tentou algo que ninguém decidiu. Com o asterisco, uma função pública pode apagar a tabela inteira.')
    + passo('🧹 Desligue as duas pilhas e as duas chaves')
    + cliques([
        'Para cada pilha, <code>achados-serverless-dev</code> e <code>biblioteca-serverless-dev</code>: no <strong>S3</strong>, esvazie o bucket <code>…serverlessdeploymentbuck…</code> dela (<strong>Empty</strong>); no <strong>CloudFormation</strong>, <strong>Delete</strong> na pilha.',
        'No <strong>IAM → Users → deploy-biblioteca → Security credentials</strong>, desative e apague <strong>as duas</strong> access keys.',
        'No GitHub, apague os Secrets dos <strong>dois</strong> repositórios. Na Vercel, os projetos podem ficar: são gratuitos.',
        'Em <strong>Billing and Cost Management</strong>, confira que a conta do mês está zerada.'])
    + tip('Quer de volta depois?', 'Gere uma chave nova, cole nos Secrets e dê <strong>Run workflow</strong>. O endereço da API muda: atualize o <code>config.js</code>. O <code>allowedOrigins</code> fica igual, porque o endereço da Vercel não muda.')
)


def montar():
    corpo = ''.join([
        secao('roteiro', '🧳', 'Achados e Perdidos na nuvem', 'Um sistema seu, na arquitetura da Biblioteca', S_ROTEIRO),
        secao('bancada', '🧰', 'Bancada', 'Repositório novo, chave nova, o molde ao lado', S_BANCADA),
        secao('etapa1', '1️⃣', 'Etapa 1 · Esqueleto e esteira', 'Uma função no ar pelo push', S_ETAPA1),
        secao('etapa2', '2️⃣', 'Etapa 2 · O banco', 'Cadastrar e listar numa tabela', S_ETAPA2),
        secao('etapa3', '3️⃣', 'Etapa 3 · A página', 'Vercel, CORS e só a sua origem', S_ETAPA3),
        secao('etapa4', '4️⃣', 'Etapa 4 · Devolvido!', 'Um DELETE da página até a tabela', S_ETAPA4),
        secao('etapa5', '5️⃣', 'Etapa 5 · Revisar e desligar', 'O agente aponta, você julga, tudo desliga', S_ETAPA5),
    ])
    links = '\n'.join(f'<a class="sidebar-link" href="#{sid}" onclick="goTo(\'{sid}\');return false"><span class="dot"></span> {icone} {titulo}</a>'
                      for sid, icone, titulo in SECOES)
    pagina = f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Desafio do Cap 05 — Achados e Perdidos na nuvem | Backend Moderno</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&amp;family=JetBrains+Mono:wght@400;600;700&amp;family=Nunito:wght@400;600;700;800;900&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../shared/styles.css"><link rel="stylesheet" href="../../shared/components.css"><link rel="stylesheet" href="../../shared/animations.css"><link rel="stylesheet" href="../05-aws-serverless/cap5.css">
<style>.desenho-etapa{{color:var(--text-dim);font-size:.92rem;margin:4px 0 0}}.direct-note{{margin:0 0 6px}}</style></head>
<body><div class="bg-grid"></div><div class="bg-orbs"><div class="orb"></div><div class="orb"></div><div class="orb"></div></div>
<div class="progress-track"><div class="progress-bar"></div></div>
<button class="menu-toggle" onclick="openSidebar()" aria-label="Abrir menu">☰</button><div class="sidebar-overlay"></div>
<nav class="sidebar-nav" aria-label="Navegação do desafio"><button class="sidebar-close" onclick="closeSidebar()" aria-label="Fechar menu">✕</button>
<div class="sidebar-header"><h3>🧳 Desafio do Cap 05</h3><a class="sidebar-back" href="../../">← Voltar ao curso</a></div>
<div class="sidebar-group"><div class="sidebar-group-title">Roteiro e prompts</div>
<a class="sidebar-link" href="../05-aws-serverless/">☁️ Cap 05 · a Biblioteca (o molde)</a>
{links}
</div></nav>
<section class="hero">
<span class="hero-badge aws">Desafio do Capítulo 05</span>
<h1>Achados e Perdidos na <span style="color:var(--acento)">nuvem</span></h1>
<p class="subtitle">Back, banco e página, na mesma arquitetura da Biblioteca, construídos <strong>por você</strong>. Só o roteiro e os prompts: o agente escreve, você confere, a esteira publica.</p>
<div class="hero-stack"><span class="stack-chip aws">⚡ Lambda + API Gateway</span><span class="stack-chip aws">🗄️ DynamoDB</span><span class="stack-chip verde">🚀 GitHub Actions</span><span class="stack-chip verde">🖥️ Vercel</span><span class="stack-chip verde">🤖 6 prompts</span></div>
<div class="direct-note"><strong>Pré-requisito:</strong> a Biblioteca do Cap 05 no seu repositório, com a esteira verde ao menos uma vez.</div>
</section>
<main class="container">
{corpo}<p class="cap-footer">Backend Moderno, Agentes de IA e Cloud · Programa AI · Prof. Kelson</p>
</main>
<script src="../../shared/scripts.js"></script>
<script>
// Copia o prompt como texto puro (o realce é só leitura).
async function copyPlain(t){{if(navigator.clipboard&&window.isSecureContext){{try{{await navigator.clipboard.writeText(t);return;}}catch{{}}}}
const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.left='-9999px';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)throw new Error('sem cópia');}}
function ligarCopia(sel,caixa,msg){{document.querySelectorAll(sel).forEach(b=>b.addEventListener('click',async()=>{{const box=b.closest(caixa),st=box.querySelector('.copy-status');
try{{await copyPlain(box.querySelector('pre').textContent.trim()+'\\n');st.textContent=msg;}}catch{{st.textContent='Não foi possível copiar automaticamente. Selecione o texto e copie.';}}}}));}}
ligarCopia('[data-copy]','.prompt','Prompt copiado, sem formatação. Cole no agente.');
ligarCopia('[data-copy-code]','[data-copiavel]','Copiado.');
</script></body></html>
'''
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    SAIDA.write_text(pagina, encoding='utf-8')
    print(f'{SAIDA.relative_to(ROOT)}  {len(pagina) // 1024} KB  seções: {len(SECOES)}')


if __name__ == '__main__':
    montar()
