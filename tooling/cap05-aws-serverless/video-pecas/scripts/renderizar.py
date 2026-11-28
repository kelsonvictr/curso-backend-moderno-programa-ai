#!/usr/bin/env python3
"""Renderiza os três vídeos "peça por peça" do Cap 05 (16:9, 1080p) e publica versões leves no capítulo.

Uso (de qualquer pasta):  python3 tooling/cap05-aws-serverless/video-pecas/scripts/renderizar.py [nome...]
Antes: python3 tooling/cap05-aws-serverless/video-pecas/scripts/gerar.py montar
Saída: capitulos/05-aws-serverless/video/<nome>.mp4 e <nome>-capa.jpg (a capa é o quadro do título indicado em gerar.py).
"""
from pathlib import Path
import json, subprocess, sys

AQUI = Path(__file__).resolve().parents[1]
DEST = AQUI.parents[2] / 'capitulos/05-aws-serverless/video'
HF = ['npx', '--yes', 'hyperframes@0.8.222']
CAPA = {'pecas-serverless': 'tituloServerless', 'pecas-iac': 'tituloComando', 'pecas-cicd': 'tituloEsteira'}


def capa(projeto, evento):
    texto = (AQUI / projeto / 'assets/timings.js').read_text()
    ev = json.loads(texto.split('window.T = ', 1)[1].rstrip().rstrip(';'))['ev']
    return round(ev[evento] + 1.2, 2)


def publica(nome):
    pasta = AQUI / nome; (pasta / 'renders').mkdir(exist_ok=True)
    bruto = pasta / 'renders/h.mp4'
    subprocess.run([*HF, 'render', str(pasta), '-o', str(bruto), '--quality', 'delivery', '--quiet'], check=True)
    final = DEST / f'{nome}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(bruto), '-c:v', 'libx264', '-preset', 'slow', '-crf', '26',
                    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(final)], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(capa(nome, CAPA[nome])), '-i', str(final), '-frames:v', '1', '-q:v', '3',
                    str(DEST / f'{nome}-capa.jpg')], check=True)
    bruto.unlink()
    print(f'ok {nome}: {final.stat().st_size // 1024} KB', flush=True)


if __name__ == '__main__':
    DEST.mkdir(parents=True, exist_ok=True)
    for nome in sys.argv[1:] or list(CAPA):
        publica(nome)
    print('FIM')
