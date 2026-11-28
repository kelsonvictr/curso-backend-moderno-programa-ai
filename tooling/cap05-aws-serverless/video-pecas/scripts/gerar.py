#!/usr/bin/env python3
"""Vídeos do Cap 05 no motor "peça por peça" (diorama 3D, o mesmo dos Caps 13b/14 do Fullstack).

Uso (de qualquer pasta):
  python3 tooling/cap05-aws-serverless/video-pecas/scripts/gerar.py vozes [nome...]    # reaproveita as vozes dos vídeos 8-bit (sem custo)
  python3 tooling/cap05-aws-serverless/video-pecas/scripts/gerar.py montar [nome...]   # cena, timings, trilha, efeitos e index.html
  ... montar --ensaio                                                                  # sem voz (durações estimadas): só para conferir a cena

Um mundo ('nuvem'), três cenários escolhidos por T.cenario: serverless, iac e cicd.
A cena fica no principal (pecas-serverless/assets/scene.js = motor.js + cena-nuvem.js + rodape.js);
os outros dois apontam para ela por link simbólico. Vendor, fontes, logo, hud.css e efeitos moram em comum/.

VOZES: nenhuma fala é gerada aqui. As falas vêm dos três vídeos 8-bit do mesmo capítulo
(../video-servidor-que-dorme, ../video-receita-da-infra, ../video-esteira; mesmo elenco, já pagas).
Onde a fala tinha linguagem de jogo ("Mundo cinco, fase um.", "Fase completa!"), o trecho é cortado
com ffmpeg (origem = (pasta, chave, início, fim)) e o whisper confere o que sobrou. A fala final
("Na Programa Aí, a gente monta peça por peça.") é a do Cap 14 do Fullstack, copiada em comum/voz-fim/.
Para trocar uma fala de verdade é preciso gerar voz nova (pago): peça autorização ao professor.
"""
from pathlib import Path
import hashlib, json, re, shutil, subprocess, sys, tempfile, unicodedata, wave
import numpy as np

SCRIPTS = Path(__file__).resolve().parent
RAIZ = SCRIPTS.parent
COMUM = RAIZ / 'comum'
ANTIGOS = RAIZ.parent  # tooling/cap05-aws-serverless (pastas video-* dos vídeos 8-bit)
HF = 'hyperframes@0.8.222'
ENSAIO = '--ensaio' in sys.argv
if ENSAIO:
    sys.argv.remove('--ensaio')

FIM_VOZ = ('fim', 'llm-d90207026609cc5b5b1d.mp3',
           [['Na', 0.0], ['programa', 0.16], ['aí,', 0.46], ['a', 1.18], ['gente', 1.22], ['monta', 1.4], ['peça', 1.82], ['por', 2.16], ['peça.', 2.32]])
FALA_FIM = ('LLM', 'Na Programa Aí, a gente monta peça por peça.', [('fim', 'programa', 0)], FIM_VOZ)

# ---------------------------------------------------------------- o mundo
EV_SERVERLESS = ['biblio', 'internet', 'beto', 'servidor', 'ligado', 'lia', 'visitas', 'relogio', 'noite', 'zero', 'gastando',
                 'tituloServidor', 'alguem', 'troca', 'funcao', 'dorme', 'pedido1', 'acorda', 'responde', 'volta', 'tituloFuncao',
                 'paga', 'ninguem', 'porPedido', 'ms', 'tituloConta', 'maquina', 'atualiza', 'disco', 'luz', 'amazon',
                 'tituloServerless', 'pegadinha', 'frio', 'primeiro', 'tituloFrio', 'quente', 'some']
EV_IAC = ['conta1', 'iBeto', 'clicando', 'cliques', 'pFuncao', 'pPorta', 'pPerm', 'beleza', 'iLia', 'conta2', 'tenta', 'caixinha',
          'duas', 'memoria', 'falha', 'tituloClicada', 'escrever', 'tituloIac', 'arquivo', 'typeYml', 'receita', 'maquinaD', 'le',
          'cria', 'igual', 'tituloComando', 'mudar', 'historico', 'quem', 'quando', 'porque', 'revisar', 'tituloGit', 'apagarQ',
          'apaga', 'recria', 'refaz', 'perde']
EV_CICD = ['sexta', 'cBeto', 'comando', 'voa', 'cLia', 'perguntaTeste', 'ontem', 'caiu', 'semRodar', 'tituloNotebook', 'doente',
           'soNotebook', 'esteira', 'push', 'tituloEsteira', 'faz', 'testa', 'tituloCI', 'passou', 'publica', 'tituloCD', 'falhar',
           'para', 'nada', 'continua', 'chave', 'cofre', 'usa', 'kelson', 'tituloCofre']
YML = 'service: biblioteca-serverless\nfunctions:\n  ola:\n    handler: br.com.biblioteca.OlaHandler\n    events:\n      - httpApi: GET /ola'
LOGO = ([1.5, 6.0, -11.9], 11, [0, .08, 1])
MUNDO = {
    'principal': 'pecas-serverless',
    'eventos': ['abre'] + EV_SERVERLESS + EV_IAC + EV_CICD + ['final', 'carimbo', 'fim'],
    'digita': {'typeYml': YML},
    'titulo_editor': {'typeYml': 'serverless.yml · a nuvem escrita'},
    'tipo': {'typeYml': 'yml'},
    'vel': {'typeYml': .03},
    'segura': {'typeYml': 2.6},
    'legenda': [('Programa Aí', 'Programa AI'), ('Guit', 'Git')],
}
PADRAO_FIM = 'Cap 05 · Prof. Kelson · Programa AI'
S8, R8, E8 = 'video-servidor-que-dorme', 'video-receita-da-infra', 'video-esteira'

VIDEOS = {
    'pecas-serverless': {
        'cenario': 'serverless', 'nome': 'O servidor que dorme, peça por peça', 'quadro': 'Cap 05 · Serverless · Prof. Kelson',
        'contador': {'rotulo': 'PEÇAS', 'total': 5}, 'antes': [],
        'zona': {
            'logo': LOGO, 'geral': ([0, 1.3, -.5], 21, [.35, .72, 1]), 'biblio': ([-2.9, 1.4, -.9], 13.5, [.3, .55, 1]),
            'servidor': ([.4, 1.6, -.6], 15.5, [.3, .52, 1]), 'relogio': ([1.0, 2.8, -.6], 17.5, [.25, .5, 1]),
            'funcao': ([-.4, 2.0, -.2], 14.5, [.3, .55, 1]), 'maquina': ([2.0, 3.6, -1.6], 14.3, [.3, .5, 1]),
            'fim': ([0, 1.3, -.4], 22, [.4, .75, 1]),
        },
        'falas': [
            ('LLM', 'A Biblioteca do Bairro quer ir para a internet.', [('abre', None, 0), ('biblio', 'biblioteca', 0), ('internet', 'internet', 0)], (S8, '01', 2.03, None)),
            ('BETO', 'Deixa comigo! Comprei um servidor. Vai ficar ligado dia e noite, aqui na sala da Programa Aí.', [('beto', None, 0), ('servidor', 'servidor', 0), ('ligado', 'ligado', 0)], (S8, '02')),
            ('LIA', 'Dia e noite? Beto, a biblioteca recebe quarenta visitas por dia.', [('lia', None, 0), ('visitas', 'quarenta|40', 0)], (S8, '03'), 1.3),
            ('LLM', 'Olha o relógio. Três da manhã. Zero visitas. E o servidor ligado, gastando.', [('relogio', 'relogio', 0), ('noite', 'tres|3', 0), ('zero', 'zero', 0), ('gastando', 'gastando', 0), ('tituloServidor', 'gastando', .8)], (S8, '04'), 2.6),
            ('BETO', 'Mas e se alguém aparecer?', [('alguem', None, 0)], (S8, '05')),
            ('LLM', 'Então troca o servidor por uma função. Ela dorme. Quando chega um pedido, acorda, responde e volta a dormir.', [('troca', 'troca', 0), ('funcao', 'funcao', 0), ('dorme', 'dorme', 0), ('pedido1', 'chega', 0), ('acorda', 'acorda', 0), ('responde', 'responde', 0), ('volta', 'volta', .3), ('tituloFuncao', 'dormir', .6)], (S8, '06'), 2.6),
            ('LIA', 'E quem paga a função dormindo?', [('paga', None, 0)], (S8, '07')),
            ('LLM', 'Ninguém. A conta é por pedido atendido, medida em milissegundos.', [('ninguem', None, 0), ('porPedido', 'pedido', 0), ('ms', 'mili', 0), ('tituloConta', 'mili', 1.0)], (S8, '08'), 2.6),
            ('BETO', 'E quem cuida da máquina onde ela roda? Atualização, disco cheio, queda de luz?', [('maquina', 'maquina', 0), ('atualiza', 'atualiza', 0), ('disco', 'disco', 0), ('luz', 'queda', 0)], (S8, '09'), .7),
            ('LLM', 'A Amazon. Servidor existe, só não é problema seu. Por isso o nome: serverless.', [('amazon', None, .1), ('tituloServerless', 'serverless', .3)], (S8, '10'), 2.4),
            ('LIA', 'Tem pegadinha?', [('pegadinha', None, 0)], (S8, '11')),
            ('LLM', 'Uma. Quem acorda demora um pouquinho para levantar. O primeiro pedido depois do cochilo é mais lento.', [('frio', 'quem', 0), ('primeiro', 'primeiro', 0), ('tituloFrio', 'lento', .3)], (S8, '12'), 2.7),
            ('LLM', 'Sem pedido, sem custo: a função só existe enquanto trabalha.', [('quente', None, .1), ('some', 'enquanto', 0), ('final', 'trabalha', .5)], (S8, '13', 1.18, None), .8),
            FALA_FIM,
        ],
        'titulos': [['tituloServidor', 'SERVIDOR 24 H', 'LIGADO E GASTANDO', 1], ['tituloFuncao', 'FUNÇÃO', 'DORME, ACORDA NO PEDIDO E RESPONDE', 1],
                    ['tituloConta', 'CONTA POR PEDIDO', 'SEM PEDIDO, SEM CUSTO', 1], ['tituloServerless', 'SERVERLESS', 'O SERVIDOR EXISTE, SÓ NÃO É SEU', 1],
                    ['tituloFrio', 'PARTIDA A FRIO', 'QUEM ACORDA DEMORA UM POUQUINHO', 1]],
        'tiros': lambda E, Z: [[0, *Z['logo']], [E['abre'] - .4, *Z['geral']], [E['biblio'] + .1, *Z['biblio']], [E['servidor'] - .5, *Z['servidor']],
                               [E['lia'] - .2, *Z['geral']], [E['relogio'] - .4, *Z['relogio']], [E['alguem'] - .2, *Z['servidor']],
                               [E['pedido1'] - .5, *Z['funcao']], [E['maquina'] - .4, *Z['maquina']], [E['pegadinha'] - .2, *Z['funcao']],
                               [E['final'] - .3, *Z['fim']]],
        'fim': ('O servidor <em>que dorme</em>', 'Serverless · ' + PADRAO_FIM),
        'capa': 'tituloServerless',
    },
    'pecas-iac': {
        'cenario': 'iac', 'nome': 'A receita da infra, peça por peça', 'quadro': 'Cap 05 · Infra como código · Prof. Kelson',
        'contador': {'rotulo': 'PEÇAS', 'total': 4}, 'antes': [],
        'ambiente': {'fundo': '#e7dcf2', 'parede': '#f1eaf7', 'paredeEsq': '#e9dff3', 'tapete': '#8e6cf0'},
        'zona': {
            'logo': LOGO, 'geral': ([0, 1.4, -.4], 21.5, [.35, .72, 1]), 'conta1': ([-3.0, 1.4, -.5], 13.5, [.3, .55, 1]),
            'conta2': ([2.9, 2.3, -.3], 14.5, [.22, .55, 1]), 'meio': ([.2, 1.6, -.3], 16, [.25, .55, 1]),
            'todas': ([0, 2.5, -.6], 19.5, [.3, .62, 1]), 'git': ([0, 2.0, 1.9], 14.5, [.15, .55, 1]), 'fim': ([0, 1.4, -.3], 22, [.4, .75, 1]),
        },
        'falas': [
            ('LLM', 'O Beto montou a nuvem da biblioteca inteira. Clicando.', [('abre', None, 0), ('iBeto', 'beto', 0), ('conta1', 'nuvem', 0), ('clicando', 'clicando', 0)], (R8, '01', 2.62, None)),
            ('BETO', 'Trinta e sete cliques! Função, porta de entrada, permissão. Ficou uma beleza.', [('cliques', None, 0), ('pFuncao', 'funcao', 0), ('pPorta', 'porta', 0), ('pPerm', 'permiss', 0), ('beleza', 'beleza', 0)], (R8, '02'), .9),
            ('LIA', 'Ótimo. Agora faz igual na conta de testes, que a gente vai precisar.', [('iLia', None, 0), ('conta2', 'conta', 0)], (R8, '03')),
            ('BETO', 'Igual? Eu… cliquei em Avançar… depois marquei uma caixinha… ou eram duas?', [('tenta', 'cliquei', 0), ('caixinha', 'caixinha', 0), ('duas', 'duas', 0)], (R8, '04'), .8),
            ('LLM', 'Infra clicada mora na memória de quem clicou. E memória falha.', [('memoria', 'memoria', 0), ('falha', 'falha', 0), ('tituloClicada', 'falha', .7)], (R8, '05'), 2.9),
            ('LIA', 'E se a gente escrevesse a nuvem, como escreve código?', [('escrever', None, .2)], (R8, '06')),
            ('LLM', 'Isso tem nome: infraestrutura como código. Um arquivo de texto diz o que deve existir.', [('tituloIac', 'nome', .2), ('arquivo', 'arquivo', 0), ('typeYml', 'texto', 0)], (R8, '07'), 1.6),
            ('BETO', 'Tipo uma receita de bolo?', [('receita', None, 0)], (R8, '08'), .9),
            ('LLM', 'Uma receita que a própria cozinha executa. Um comando lê o arquivo e cria tudo, sempre igual.', [('maquinaD', 'cozinha', 0), ('le', 'le|ler', 0), ('cria', 'cria', 0), ('igual', 'igual', 0), ('tituloComando', 'igual', .6)], (R8, '09'), 3.0),
            ('LIA', 'E se alguém mudar a receita?', [('mudar', None, 0)], (R8, '10')),
            ('LLM', 'Fica no histórico do Guit: quem mudou, quando e por quê. Dá até para revisar antes.', [('historico', 'historico', 0), ('quem', 'quem', 0), ('quando', 'quando', 0), ('porque', 'por', 0), ('revisar', 'revisar', 0), ('tituloGit', 'antes', 1.3)], (R8, '11'), 3.7),
            ('BETO', 'Então eu posso apagar tudo sem medo?', [('apagarQ', None, 0)], (R8, '12')),
            ('LLM', 'Pode. Um comando apaga, outro recria.', [('apaga', 'apaga', 0), ('recria', 'recria', 0)], (R8, '13', None, 3.22), 1.0),
            ('LLM', 'Infra escrita se refaz; infra clicada se perde.', [('final', None, .2), ('refaz', 'refaz', 0), ('perde', 'perde', 0)], (R8, '13', 5.06, None), .9),
            FALA_FIM,
        ],
        'titulos': [['tituloClicada', 'INFRA CLICADA', 'MORA NA MEMÓRIA DE QUEM CLICOU', 1], ['tituloIac', 'IaC', 'INFRAESTRUTURA COMO CÓDIGO', 1],
                    ['tituloComando', 'UM COMANDO', 'LÊ O ARQUIVO E CRIA TUDO, SEMPRE IGUAL', 1], ['tituloGit', 'GIT', 'QUEM MUDOU, QUANDO E POR QUÊ', 1]],
        'tiros': lambda E, Z: [[0, *Z['logo']], [E['abre'] - .4, *Z['geral']], [E['cliques'] - .3, *Z['conta1']], [E['conta2'] - .5, *Z['geral']],
                               [E['tenta'] - .3, *Z['conta2']], [E['escrever'] - .2, *Z['todas']], [E['arquivo'] - .6, *Z['meio']],
                               [E['cria'] - .5, *Z['todas']], [E['historico'] - .5, *Z['git']], [E['apagarQ'] - .3, *Z['conta2']],
                               [E['final'] - .2, *Z['fim']]],
        'fim': ('A receita <em>da infra</em>', 'Infraestrutura como código · ' + PADRAO_FIM),
        'capa': 'tituloComando',
    },
    'pecas-cicd': {
        'cenario': 'cicd', 'nome': 'A esteira, peça por peça', 'quadro': 'Cap 05 · CI/CD · Prof. Kelson',
        'contador': {'rotulo': 'PEÇAS', 'total': 5}, 'antes': [],
        'ambiente': {'fundo': '#d6ece6', 'parede': '#e6f3ef', 'paredeEsq': '#dcefe9', 'tapete': '#2bb39b'},
        'zona': {
            'logo': LOGO, 'geral': ([0, 1.4, -.2], 21.5, [.35, .72, 1]), 'notebook': ([-3.6, 1.5, -.9], 13.5, [.3, .55, 1]),
            'nuvem': ([3.6, 1.9, .2], 13.5, [.2, .5, 1]), 'esteira': ([.9, 2.7, .5], 17, [.2, .55, 1]),
            'cofre': ([-2.0, 1.8, .3], 15.5, [.3, .52, 1]), 'conversa': ([-2.3, 1.5, 1.3], 15.5, [.28, .55, 1]), 'fim': ([0, 1.4, -.2], 22, [.4, .75, 1]),
        },
        'falas': [
            ('LLM', 'Sexta-feira, seis da tarde. O Beto vai publicar.', [('abre', None, 0), ('sexta', None, .3), ('cBeto', 'beto', 0)], (E8, '01', 2.06, None)),
            ('BETO', 'É rapidinho! Rodo o comando aqui no meu notebook e pronto.', [('comando', 'comando', 0), ('voa', 'pronto', 0)], (E8, '02'), 1.2),
            ('LIA', 'Você rodou os testes antes?', [('cLia', None, 0), ('perguntaTeste', 'testes', 0)], (E8, '03')),
            ('BETO', 'Rodei… ontem. Acho.', [('ontem', 'ontem', 0)], (E8, '04'), .7),
            ('LLM', 'E a biblioteca saiu do ar. O teste que ia avisar ficou sem rodar.', [('caiu', 'saiu', 0), ('semRodar', 'teste', 0), ('tituloNotebook', 'rodar', .6)], (E8, '05'), 2.9),
            ('LIA', 'E se o Beto ficar doente? Só o notebook dele sabe publicar.', [('doente', 'doente', 0), ('soNotebook', 'notebook', 0)], (E8, '06'), .9),
            ('LLM', 'Então a publicação sai do notebook e vai para uma esteira. Cada push sobe na esteira.', [('esteira', 'esteira', 0), ('push', 'push|puxe|cada', 0), ('tituloEsteira', 'sobe', .9)], (E8, '07'), 2.9),
            ('BETO', 'E o que a esteira faz?', [('faz', None, 0)], (E8, '08')),
            ('LLM', 'Primeiro, testa. Isso é integração contínua. Passou? Publica. Isso é entrega contínua.', [('testa', 'testa', 0), ('tituloCI', 'continua', .1), ('passou', 'passou', 0), ('publica', 'publica', 0), ('tituloCD', 'entrega', 0)], (E8, '09'), 2.6),
            ('LIA', 'E se um teste falhar?', [('falhar', None, .1)], (E8, '10'), 1.0),
            ('LLM', 'A esteira para. Nada vai para o ar, e o que estava funcionando continua funcionando.', [('para', 'esteira', .35), ('nada', 'nada', 0), ('continua', 'continua', 0)], (E8, '11'), 1.2),
            ('BETO', 'E a chave da nuvem? A esteira precisa dela.', [('chave', 'chave', 0)], (E8, '12')),
            ('LLM', 'Fica num cofre do repositório. A esteira usa sem mostrar. Nem o professor Kelson vê.', [('cofre', 'cofre', 0), ('usa', 'usa', 0), ('kelson', 'professor', 0), ('tituloCofre', 'kelson', 1.6)], (E8, '13'), 3.7),
            ('LLM', 'Quem publica é a esteira, e ela só publica o que passou no teste.', [('final', None, .2)], (E8, '14', 1.17, None), .9),
            FALA_FIM,
        ],
        'titulos': [['tituloNotebook', 'DEPLOY DO NOTEBOOK', 'SEM TESTE, DIRETO PARA O AR', 1], ['tituloEsteira', 'ESTEIRA', 'CADA PUSH SOBE NELA', 1],
                    ['tituloCI', 'CI', 'INTEGRAÇÃO CONTÍNUA: TESTA', 1], ['tituloCD', 'CD', 'ENTREGA CONTÍNUA: PUBLICA', 1],
                    ['tituloCofre', 'COFRE', 'A ESTEIRA USA A CHAVE SEM MOSTRAR', 1]],
        'tiros': lambda E, Z: [[0, *Z['logo']], [E['abre'] - .4, *Z['geral']], [E['comando'] - .6, *Z['notebook']], [E['voa'] + .1, *Z['geral']], [E['cLia'] - .1, *Z['conversa']],
                               [E['caiu'] - .4, *Z['nuvem']], [E['doente'] - .3, *Z['conversa']], [E['esteira'] - .5, *Z['esteira']],
                               [E['chave'] - .3, *Z['cofre']], [E['usa'] - .2, *Z['esteira']], [E['final'] - .2, *Z['fim']]],
        'fim': ('A <em>esteira</em>', 'CI/CD · ' + PADRAO_FIM),
        'capa': 'tituloEsteira',
    },
}

SOM = {'abre': 'pop', 'biblio': 'pop', 'internet': 'pop', 'beto': 'pop', 'servidor': 'snap', 'ligado': 'bip', 'lia': 'pop', 'visitas': 'whoosh',
       'relogio': 'pop', 'noite': 'whoosh', 'zero': 'erro', 'gastando': 'imprime', 'tituloServidor': 'ding', 'troca': 'whoosh', 'funcao': 'snap',
       'dorme': 'pop', 'pedido1': 'whoosh', 'acorda': 'sino', 'responde': 'whoosh', 'volta': 'pop', 'tituloFuncao': 'ding', 'ninguem': 'pop',
       'porPedido': 'whoosh', 'ms': 'sino', 'tituloConta': 'ding', 'maquina': 'snap', 'atualiza': 'erro', 'disco': 'erro', 'luz': 'erro',
       'amazon': 'whoosh', 'tituloServerless': 'ding', 'frio': 'whoosh', 'primeiro': 'sino', 'tituloFrio': 'ding', 'quente': 'whoosh', 'some': 'pop',
       'conta1': 'pop', 'iBeto': 'pop', 'clicando': 'snap', 'pFuncao': 'snap', 'pPorta': 'snap', 'pPerm': 'snap', 'beleza': 'sino', 'iLia': 'pop',
       'conta2': 'pop', 'tenta': 'snap', 'caixinha': 'snap', 'duas': 'erro', 'memoria': 'pop', 'falha': 'erro', 'tituloClicada': 'ding',
       'tituloIac': 'ding', 'arquivo': 'pop', 'maquinaD': 'snap', 'le': 'whoosh', 'cria': 'imprime', 'igual': 'sino', 'tituloComando': 'ding',
       'historico': 'pop', 'quem': 'snap', 'quando': 'snap', 'porque': 'snap', 'revisar': 'whoosh', 'tituloGit': 'ding', 'apaga': 'whoosh',
       'recria': 'imprime', 'refaz': 'sino', 'perde': 'erro',
       'sexta': 'pop', 'cBeto': 'pop', 'comando': 'snap', 'voa': 'whoosh', 'cLia': 'pop', 'ontem': 'erro', 'caiu': 'erro', 'semRodar': 'snap',
       'tituloNotebook': 'ding', 'doente': 'whoosh', 'soNotebook': 'erro', 'esteira': 'pop', 'push': 'whoosh', 'tituloEsteira': 'ding', 'faz': 'pop',
       'testa': 'bip', 'tituloCI': 'ding', 'passou': 'sino', 'publica': 'whoosh', 'tituloCD': 'ding', 'falhar': 'pop', 'para': 'erro', 'nada': 'snap',
       'continua': 'sino', 'chave': 'pop', 'cofre': 'snap', 'usa': 'whoosh', 'kelson': 'pop', 'tituloCofre': 'ding',
       'final': 'tada', 'fim': 'whoosh'}
DESTAQUE = {'biblioteca', 'internet', 'servidor', 'funcao', 'pedido', 'custo', 'milissegundos', 'amazon', 'serverless', 'zero', 'ninguem',
            'gastando', 'clicando', 'cliques', 'memoria', 'falha', 'infraestrutura', 'codigo', 'arquivo', 'receita', 'comando', 'igual', 'git',
            'historico', 'escrita', 'clicada', 'refaz', 'perde', 'esteira', 'push', 'testa', 'publica', 'integracao', 'entrega', 'continua',
            'cofre', 'chave', 'teste', 'testes', 'kelson', 'programa', 'notebook', 'dorme', 'acorda', 'responde', 'lento', 'sexta-feira'}


def pasta(nome):
    return RAIZ / nome


def norm(x):
    x = unicodedata.normalize('NFD', x.lower())
    return re.sub(r'[^a-z0-9@\-_]', '', ''.join(c for c in x if unicodedata.category(c) != 'Mn'))


def escolhidos():
    return sys.argv[2:] or list(VIDEOS)


def dur(arq):
    return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(arq)],
                                      capture_output=True, text=True).stdout), 3)


def ouvir(arq, modelo='small'):
    """Tempo de cada palavra (whisper local). Serve para a legenda e para conferir o que sobrou de um corte."""
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['whisper', str(arq), '--model', modelo, '--language', 'pt', '--output_format', 'json', '--word_timestamps', 'True',
                        '--output_dir', tmp], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        d = json.loads((Path(tmp) / (Path(arq).stem + '.json')).read_text())
    return [[w['word'].strip(), round(w['start'], 2)] for s in d['segments'] for w in s['words']]


def vozes():
    """Reaproveita as falas já pagas dos vídeos 8-bit. Não chama o ElevenLabs."""
    for nome in escolhidos():
        v = VIDEOS[nome]; p = pasta(nome) / 'voz'; aud = p / 'audio'; aud.mkdir(parents=True, exist_ok=True)
        shutil.copy2(COMUM / 'cast.json', p / 'cast.json')
        man, pal, rot = {}, {}, {}
        for i, f in enumerate(v['falas'], 1):
            papel, texto, origem = f[0], f[1], f[3]; k = f'C{i:02d}'
            rot[k] = [{'role': papel, 'text': texto}]
            if origem[0] == 'fim':
                arq = aud / origem[1]; shutil.copy2(COMUM / 'voz-fim' / origem[1], arq); pal[k] = origem[2]
            else:
                base = ANTIGOS / origem[0] / 'voz'
                m0 = json.loads((base / 'audio/manifest.js').read_text().split('=', 1)[1].strip().rstrip(';'))
                p0 = json.loads((base / 'palavras.json').read_text())
                fonte = base / 'audio' / m0[origem[1]][0]['file']
                assert m0[origem[1]][0]['role'] == papel, (nome, k)
                if len(origem) == 2:
                    assert m0[origem[1]][0]['text'] == texto, (nome, k, m0[origem[1]][0]['text'])
                    arq = aud / fonte.name; shutil.copy2(fonte, arq); pal[k] = p0[origem[1]]
                else:
                    a, b = origem[2] or 0, origem[3] or dur(fonte)
                    arq = aud / f'{papel.lower()}-{hashlib.sha1(texto.encode()).hexdigest()[:20]}.mp3'
                    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(fonte), '-af',
                                    f'atrim=start={a}:end={b},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.03,afade=t=out:st={round(b - a - .06, 3)}:d=0.06',
                                    '-b:a', '128k', str(arq)], check=True)
                    pal[k] = ouvir(arq)
                    print(f'{nome} {k} corte [{a}, {b}]\n    ESCRITO: {texto}\n    OUVIDO:  {" ".join(w for w, _ in pal[k])}')
            man[k] = [{'file': arq.name, 'role': papel, 'text': texto, 'duration': dur(arq)}]
        (aud / 'manifest.js').write_text('// Áudios locais reaproveitados dos vídeos 8-bit (ElevenLabs, já pagos). Sem credenciais.\nwindow.VOZES = '
                                         + json.dumps(man, ensure_ascii=False, indent=2) + ';\n')
        (p / 'palavras.json').write_text(json.dumps(pal, ensure_ascii=False))
        (p / 'roteiro.json').write_text(json.dumps(rot, ensure_ascii=False, indent=2) + '\n')
        print(f'{nome}: {len(man)} falas, {round(sum(c[0]["duration"] for c in man.values()), 1)} s de voz, 0 caracteres gerados')


# ---------------- áudio sintetizado (original, numpy; o mesmo dos Caps 13b/14) ----------------
SR = 44100


def grava(caminho, x):
    x = np.clip(x, -1, 1); wav = caminho.with_suffix('.wav')
    with wave.open(str(wav), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-b:a', '160k', str(caminho)], check=True); wav.unlink()


def env(n, a=.004, r=.25):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / a) * np.exp(-tt / r)


def nota(f, dur, r=.25, timbre=(1, .35, .12)):
    n = int(dur * SR); tt = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * (i + 1) * tt) for i, a in enumerate(timbre)) * env(n, .004, r)


hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def trilha(total, seed, acordes):
    """Marimba leve, 112 bpm (prima das trilhas do SOLID e dos Caps 13b/14)."""
    rng = np.random.default_rng(seed); beat = 60 / 112; n_total = int(total * SR); mus = np.zeros(n_total)
    padrao = [0, 2, 1, 2, 0, 1, 2, 1]; b = 0
    while b * beat * .5 < total:
        i0 = int(b * beat * .5 * SR); ac = acordes[(b // 8) % 4]
        x = nota(hz(ac[padrao[b % 8]]), .6, .18, (1, .25, .05)) * .22
        if b % 4 == 0:
            xb = nota(hz(ac[0] - 24), .9, .4, (1, .5, .1)) * .3; mus[i0:i0 + len(xb)] += xb[:max(0, n_total - i0)]
        hat = rng.normal(0, 1, int(.03 * SR)) * env(int(.03 * SR), .001, .01) * (.05 if b % 2 else .025)
        mus[i0:i0 + len(x)] += x[:max(0, n_total - i0)]; mus[i0:i0 + len(hat)] += hat[:max(0, n_total - i0)]; b += 1
    f = int(2.5 * SR); mus[-f:] *= np.linspace(1, 0, f); mus[:int(.5 * SR)] *= np.linspace(0, 1, int(.5 * SR))
    return mus * .9


def efeitos():
    sfx = COMUM / 'sfx'; sfx.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(7)

    def soma(*xs):
        out = np.zeros(max(len(x) for x in xs))
        for x in xs: out[:len(x)] += x
        return out
    grava(sfx / 'pop.mp3', soma(nota(880, .18, .05, (1, .3)) * .6, nota(1320, .12, .03) * .3))
    ding = np.zeros(int(.9 * SR))
    for atraso, m in [(0, 84), (.12, 91)]:
        x = nota(hz(m), .9 - atraso, .28); o = int(atraso * SR); ding[o:o + len(x)] += x * .45
    grava(sfx / 'ding.mp3', ding)
    tk = rng.normal(0, 1, int(.025 * SR)) * env(int(.025 * SR), .0005, .006)
    sw = np.arange(int(.45 * SR)) / SR
    grava(sfx / 'whoosh.mp3', rng.normal(0, 1, len(sw)) * np.sin(np.pi * sw / sw[-1]) ** 2 * .25)
    grava(sfx / 'snap.mp3', rng.normal(0, 1, int(.08 * SR)) * env(int(.08 * SR), .0005, .02) * .8 + nota(1800, .08, .02) * .3)
    tada = np.zeros(int(1.6 * SR))
    for i, m in enumerate([72, 76, 79, 84]):
        x = nota(hz(m), 1.2 - i * .1, .4); o = int(i * .11 * SR); tada[o:o + len(x)] += x * .35
    grava(sfx / 'tada.mp3', tada)
    grava(sfx / 'erro.mp3', np.concatenate([nota(hz(52), .22, .12, (1, .6, .4)), nota(hz(47), .4, .2, (1, .6, .4))]) * .5)
    grava(sfx / 'sino.mp3', soma(nota(hz(88), 1.2, .5, (1, .5, .3, .15)) * .4, nota(hz(95), 1.0, .4, (1, .3)) * .2))
    impr = np.zeros(int(1.0 * SR))
    for i in range(10):
        o = int(i * .085 * SR); x = nota(hz(60 + (i % 2) * 7), .06, .02, (1, .5)) * .25; impr[o:o + len(x)] += x
    grava(sfx / 'imprime.mp3', impr)
    dig = np.zeros(int(2.2 * SR))
    for i in range(24):
        o = int(i * .09 * SR); dig[o:o + len(tk)] += tk * (.8 + .2 * (i % 3 == 0))
    grava(sfx / 'digita.mp3', dig * .6)
    bip = np.zeros(int(.5 * SR))
    for i, m in enumerate([84, 88, 91]):
        x = nota(hz(m), .1, .03, (1, .0, .3)) * .35; o = int(i * .12 * SR); bip[o:o + len(x)] += x
    grava(sfx / 'bip.mp3', bip)


def legenda_palavras(texto, legenda):
    """[(palavra escrita, índice da 1ª palavra falada)], trocando o que é falado por extenso pela grafia certa."""
    fal = texto.split(); out = []; i = 0
    frases = [([norm(w) for w in f.split()], e) for f, e in legenda]
    while i < len(fal):
        for ws, escrito in frases:
            if [norm(w) for w in fal[i:i + len(ws)]] == ws:
                cauda = re.search(r'[.,!?:;…]+$', fal[i + len(ws) - 1]); out.append((escrito + (cauda.group(0) if cauda else ''), i)); i += len(ws); break
        else:
            out.append((fal[i].replace('...', '…'), i)); i += 1
    return out, len(fal)


def alinhar(escritas, S, ouv):
    """Tempo de cada palavra escrita: alinhamento (programação dinâmica) com as palavras ouvidas pelo whisper;
    o que não casar fica espalhado entre as vizinhas casadas."""
    H = len(ouv); hn = [norm(w) for w, _ in ouv]; wn = [norm(w) for w, _ in escritas]; N = len(wn)

    def sim(a, b):
        if not a or not b: return 0
        if a == b: return 2 if len(a) >= 3 else 1
        if len(a) >= 3 and len(b) >= 3:
            n = 4 if min(len(a), len(b)) >= 4 else 3
            if a[:n] == b[:n]: return 1.5
            if len(a) >= 4 and len(b) >= 4 and (a in b or b in a): return 1
        return 0
    D = [[0.0] * (H + 1) for _ in range(N + 1)]
    for i in range(1, N + 1):
        for k in range(1, H + 1):
            sc = sim(wn[i - 1], hn[k - 1])
            D[i][k] = max(D[i - 1][k], D[i][k - 1], D[i - 1][k - 1] + sc if sc else -1)
    res = [None] * N; i, k = N, H
    while i > 0 and k > 0:
        sc = sim(wn[i - 1], hn[k - 1])
        if sc and D[i][k] == D[i - 1][k - 1] + sc: res[i - 1] = ouv[k - 1][1]; i -= 1; k -= 1
        elif D[i][k] == D[i - 1][k]: i -= 1
        else: k -= 1
    fim = (ouv[-1][1] + .35) if H else 1.0
    i = 0
    while i < len(res):  # sem par: espalha por igual entre as vizinhas casadas
        if res[i] is not None: i += 1; continue
        k = i
        while k < len(res) and res[k] is None: k += 1
        ta = res[i - 1] if i > 0 else (-.25 if k < len(res) else 0.0)
        tb = res[k] if k < len(res) else fim
        n = k - i
        for m in range(n): res[i + m] = max(0.0, ta + (tb - ta) * (m + 1) / (n + 1))
        i = k
    return res


def montar():
    efeitos()
    sfx_dur = {p.stem: dur(p) for p in (COMUM / 'sfx').glob('*.mp3')}
    M = MUNDO; principal = M['principal']
    a = pasta(principal) / 'assets'; a.mkdir(parents=True, exist_ok=True)
    (a / 'scene.js').write_text((SCRIPTS / 'motor.js').read_text() + '\n' + (SCRIPTS / 'cena-nuvem.js').read_text() + '\n' + (SCRIPTS / 'rodape.js').read_text())
    (a / 'digita.js').write_text('// Gerado por gerar.py. O que aparece digitado no editor (sem setas: nada de ligadura).\n'
                                 'window.DIGITA = ' + json.dumps(M['digita'], ensure_ascii=False) + ';\n'
                                 'window.TITULO_EDITOR = ' + json.dumps(M['titulo_editor'], ensure_ascii=False) + ';\n'
                                 'window.TIPO_EDITOR = ' + json.dumps(M['tipo']) + ';\n'
                                 'window.VEL = ' + json.dumps(M['vel']) + ';\n'
                                 'window.SEGURA = ' + json.dumps(M['segura']) + ';\n')
    for txt in M['digita'].values():
        assert not any(s in txt for s in ('->', '=>', '!=', '>=', '<=', '==')), txt
    for n_ep, nome in enumerate(escolhidos()):
        v = VIDEOS[nome]; d = pasta(nome)
        if ENSAIO:
            man, pal = {}, {}
            for i, f in enumerate(v['falas'], 1):
                k = f'C{i:02d}'; dd = round(len(f[1]) * .068 + .3, 3); ws = f[1].split()
                man[k] = [{'duration': dd, 'file': ''}]
                pal[k] = [[w, round(j * (dd - .3) / max(1, len(ws)), 3)] for j, w in enumerate(ws)]
        else:
            man = json.loads((d / 'voz/audio/manifest.js').read_text().split('=', 1)[1].strip().rstrip(';'))
            pal = json.loads((d / 'voz/palavras.json').read_text())
        EV = {e: (-100.0 if e in v['antes'] else 1e9) for e in M['eventos']}
        linhas, t = {}, .8
        for i, f in enumerate(v['falas'], 1):
            papel, texto, evs = f[:3]
            k = f'C{i:02d}'; clip = man[k][0]; ouv = pal[k]
            escritas, S = legenda_palavras(texto, M['legenda'])
            palavras = [[w, round(t + tw, 3)] for (w, _), tw in zip(escritas, alinhar(escritas, S, ouv))]
            linhas[k] = {'s': round(t, 3), 'd': round(clip['duration'], 3), 'file': clip['file'], 'role': papel, 'w': palavras}
            for ev, prefixo, atraso in evs:
                assert ev in EV, ev
                base = 0.0
                if prefixo is not None:
                    achou = [w[1] for w in ouv if any(norm(w[0]).startswith(norm(x)) for x in prefixo.split('|'))]
                    base = achou[0] if achou else 0.0
                    if not achou:
                        print(f'  aviso: {nome} {k} não ouviu "{prefixo}"; uso o início da fala')
                EV[ev] = round(t + base + atraso, 3)
            pausa = f[4] if len(f) > 4 else .4
            t += clip['duration'] + pausa
        if not (-1 < EV['fim'] < 1e8):
            EV['fim'] = round(t + .2, 3)
        TOTAL = round(max(EV['fim'] + 3.2, t + 1.2), 2)
        for L in linhas.values():
            for p in L['w']:
                p.append(1 if norm(p[0]) in DESTAQUE else 0)
        Z = v['zona']
        timings = {'cenario': v['cenario'], 'total': TOTAL, 'ev': EV, 'linhas': linhas, 'tiros': v['tiros'](EV, Z), 'titulos': v['titulos'],
                   'contador': v['contador'], 'quadro': v['quadro'], 'ambiente': v.get('ambiente', {}),
                   'fim': {'h1': v['fim'][0], 'p': v['fim'][1]}}
        a = d / 'assets'; a.mkdir(parents=True, exist_ok=True)
        for item in ['vendor', 'fonts', 'sfx', 'hud.css', 'logo-full.svg']:
            alvo = a / item
            if not alvo.exists() and not alvo.is_symlink():
                alvo.symlink_to(Path('../../comum') / item)
        if nome != principal:
            for item in ['scene.js', 'digita.js']:
                alvo = a / item
                if not alvo.exists() and not alvo.is_symlink():
                    alvo.symlink_to(Path('../..') / principal / 'assets' / item)
        (a / 'voz').mkdir(exist_ok=True)
        for f in (d / 'voz/audio').glob('*.mp3') if (d / 'voz/audio').exists() else []:
            shutil.copy2(f, a / 'voz' / f.name)
        (a / 'timings.js').write_text('// Gerado por scripts/gerar.py. Fonte única de tempo da cena, da legenda e dos efeitos.\n'
                                      f'window.T = {json.dumps(timings, ensure_ascii=False)};\n')
        acordes = [[[65, 69, 72], [62, 65, 69], [70, 74, 77], [60, 64, 67]], [[67, 71, 74], [64, 67, 71], [72, 76, 79], [62, 66, 69]],
                   [[62, 66, 69], [59, 62, 66], [67, 71, 74], [57, 61, 64]]][list(VIDEOS).index(nome) % 3]
        grava(a / 'trilha.mp3', trilha(TOTAL, 90 + list(VIDEOS).index(nome), acordes))
        SFX = [(som, EV[e], .7) for e, som in SOM.items() if e in EV and -1 < EV[e] < TOTAL]
        SFX += [('digita', EV[e] + .15, .35) for e in M['digita'] if -1 < EV[e] < TOTAL]
        tags = [f'<audio id="trilha" src="assets/trilha.mp3" data-start="0" data-duration="{TOTAL}" data-track-index="9" data-volume="0.26"></audio>']
        for k, L in linhas.items():
            if ENSAIO: continue
            tags.append(f'<audio id="voz-{k}" src="assets/voz/{L["file"]}" data-start="{L["s"]}" data-duration="{L["d"]}" data-track-index="8"></audio>')
        livre = {}
        for i, (n, tt, vol) in enumerate(sorted(SFX, key=lambda x: x[1])):
            tt = round(max(0, tt), 3); faixa = next((f for f in range(7, 0, -1) if livre.get(f, -1) <= tt), 1)
            livre[faixa] = tt + sfx_dur[n] + .01
            tags.append(f'<audio id="sfx-{i:03d}" src="assets/sfx/{n}.mp3" data-start="{tt}" data-duration="{sfx_dur[n]}" data-track-index="{faixa}" data-volume="{vol}"></audio>')
        (d / 'index.html').write_text(pagina(1920, 1080, 'h', TOTAL, v['nome'], '\n'.join(tags)))
        (d / 'hyperframes.json').write_text(json.dumps({
            '$schema': 'https://hyperframes.heygen.com/schema/hyperframes.json',
            'registry': 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry',
            'paths': {'blocks': 'compositions', 'components': 'compositions/components', 'assets': 'assets'},
            'media': {'autoProxy': True}, 'authoringSkill': 'hyperframes'}, indent=2) + '\n')
        (d / 'package.json').write_text(json.dumps({'name': f'cap05-{nome}', 'private': True, 'type': 'module', 'scripts': {
            'check': f'npx --yes {HF} check', 'render': f'npx --yes {HF} render'}}, indent=2) + '\n')
        (d / 'meta.json').write_text(json.dumps({'id': f'cap05-{nome}', 'name': f'cap05-{nome}'}) + '\n')
        print(f'{nome}: {TOTAL} s, {len(SFX)} efeitos, eventos: ' + ', '.join(f'{e}={EV[e]}' for e in M['eventos'] if -1 < EV[e] < 1e8))


def pagina(W, H, classe, total, nome, audios):
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width={W}, height={H}" />
<title>{nome} · Cap 05 · Programa AI</title>
<link rel="stylesheet" href="assets/hud.css" />
<script type="importmap">{{"imports": {{"three": "./assets/vendor/three.module.js", "three/addons/": "./assets/vendor/addons/"}}}}</script>
<script src="assets/vendor/gsap.min.js"></script>
<script src="assets/timings.js"></script>
<script src="assets/digita.js"></script>
</head>
<body class="{classe}" style="width:{W}px;height:{H}px">
<div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="{W}" data-height="{H}" data-fps="30">
  <canvas id="cena" width="{W}" height="{H}" data-layout-allow-overflow></canvas>
  <div id="rotulos"></div>
  <div id="editor"><div class="barra"><i></i><i></i><i></i><span id="editor-titulo" data-layout-ignore>serverless.yml</span></div><div id="editor-texto"></div></div>
  <div id="pecas"></div>
  <div id="titulo-peca"><span id="titulo-letra"></span><span id="titulo-nome"></span></div>
  <div id="legenda"><span id="palavra"></span></div>
  <div id="carimbo">CONFERIDO<small>PROF. KELSON · PROGRAMA AI</small></div>
  <div id="fim"><img src="assets/logo-full.svg" alt="Programa AI" /><h1></h1><p></p></div>
{audios}
</div>
<script>
  // A cena 3D é desenhada pelo hf-seek (scene.js); a linha do tempo GSAP só registra a composição.
  window.__timelines = window.__timelines || {{}};
  window.__timelines["main"] = gsap.timeline({{ paused: true }});
</script>
<script type="module" src="assets/scene.js"></script>
</body>
</html>
'''


if __name__ == '__main__':
    {'vozes': vozes, 'montar': montar}[sys.argv[1]]()
