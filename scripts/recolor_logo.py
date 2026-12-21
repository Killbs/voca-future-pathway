"""Recolore o logo em degradê laranja, mantendo o desenho (canal alfa) original.

Uso: python3 scripts/recolor_logo.py   (requer Pillow e numpy)
CLARO é usado sobre fundo claro (laranja mais fechado, para dar leitura);
ESCURO, sobre fundo escuro. Da esquerda para a direita.
"""
import numpy as np
from PIL import Image

CLARO = [(194, 65, 12), (234, 108, 16)]
ESCURO = [(249, 115, 22), (252, 191, 73)]


def recolor(path, stops):
    alpha = np.asarray(Image.open(path).convert('RGBA'))[..., 3].astype(float) / 255
    alpha = np.clip((alpha - 0.04) / 0.86, 0, 1)
    h, w = alpha.shape
    cols = np.flatnonzero(alpha.max(axis=0) > 0.1)
    t = np.clip((np.arange(w) - cols[0]) / (cols[-1] - cols[0]), 0, 1)[None, :, None]
    rgb = np.broadcast_to(np.array(stops[0]) * (1 - t) + np.array(stops[1]) * t, (h, w, 3))
    return Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype('uint8'), 'RGBA')


if __name__ == '__main__':
    recolor('public/logo-seu-futuro.png', CLARO).save('public/logo-seu-futuro.png')
    recolor('public/logo-seu-futuro-dark.png', ESCURO).save('public/logo-seu-futuro-dark.png')
    icon = recolor('public/logo-icon.png', [CLARO[1], ESCURO[1]])  # aba do navegador: serve aos dois fundos
    icon.save('public/logo-icon.png')
    icon.resize((180, 180), Image.LANCZOS).save('public/apple-touch-icon.png')
    icon.save('public/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
