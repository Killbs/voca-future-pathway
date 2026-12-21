"""Gera o logo a partir do desenho original: chapéu em degradê laranja, nome
em branco (fundo escuro) ou quase preto (fundo claro) e traço em degradê do
laranja escuro ao claro.

Uso: python3 scripts/recolor_logo.py PASTA_DOS_ORIGINAIS
Requer Pillow, numpy e scipy. Os originais (logo de 2025, roxo e laranja)
estão no histórico do git, no commit f42fba6, em public/.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ORANGE_DARK_BG = [(249, 115, 22), (252, 191, 73)]
ORANGE_LIGHT_BG = [(194, 65, 12), (240, 128, 28)]
STROKE_DARK_BG = [(214, 78, 12), (255, 200, 92)]
STROKE_LIGHT_BG = [(178, 56, 8), (250, 158, 48)]
WHITE, INK = (255, 255, 255), (31, 24, 53)


def load_alpha(path):
    alpha = np.asarray(Image.open(path).convert('RGBA'))[..., 3].astype(float) / 255
    return np.clip((alpha - 0.04) / 0.86, 0, 1)


def solid(alpha):
    """Nos originais, os tons claros são meio transparentes; aqui o miolo fica cheio."""
    return np.clip((alpha - 0.12) / 0.4, 0, 1)


def gradient(mask, stops):
    """Degradê horizontal que ocupa exatamente a largura da máscara."""
    cols = np.flatnonzero(mask.any(axis=0))
    t = np.clip((np.arange(mask.shape[1]) - cols[0]) / (cols[-1] - cols[0]), 0, 1)[None, :, None]
    return np.broadcast_to(np.array(stops[0]) * (1 - t) + np.array(stops[1]) * t, (*mask.shape, 3))


def save(rgb, alpha, path):
    image = Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype('uint8'), 'RGBA')
    image.save(path)
    return image


def full_logo(source, target, hat_stops, stroke_stops, text_color):
    alpha = load_alpha(source)
    labels, count = ndimage.label(alpha > 0.35)
    boxes = ndimage.find_objects(labels)
    # O traço é a única peça bem mais larga que alta.
    stroke_id = max(range(count), key=lambda i: (boxes[i][1].stop - boxes[i][1].start) / (boxes[i][0].stop - boxes[i][0].start) * (boxes[i][1].stop - boxes[i][1].start)) + 1
    # Bordas suaves herdam a peça mais próxima.
    nearest = ndimage.distance_transform_edt(labels == 0, return_distances=False, return_indices=True)
    owner = labels[tuple(nearest)]
    stroke = owner == stroke_id
    hat_ids = [i + 1 for i, b in enumerate(boxes) if b[1].stop < alpha.shape[1] * 0.25]
    hat = np.isin(owner, hat_ids)
    rgb = np.broadcast_to(np.array(text_color, float), (*alpha.shape, 3)).copy()
    rgb[hat] = gradient(np.isin(labels, hat_ids), hat_stops)[hat]
    rgb[stroke] = gradient(labels == stroke_id, stroke_stops)[stroke]
    save(rgb, np.where(hat | stroke, solid(alpha), alpha), target)


if __name__ == '__main__':
    src = sys.argv[1]
    full_logo(f'{src}/logo-seu-futuro.png', 'public/logo-seu-futuro.png', ORANGE_LIGHT_BG, STROKE_LIGHT_BG, INK)
    full_logo(f'{src}/logo-seu-futuro.png', 'public/logo-seu-futuro-dark.png', ORANGE_DARK_BG, STROKE_DARK_BG, WHITE)
    alpha = load_alpha(f'{src}/logo-icon.png')
    # Ícone da aba: um laranja médio que serve aos dois fundos.
    icon = save(gradient(alpha > 0.1, [ORANGE_LIGHT_BG[1], ORANGE_DARK_BG[1]]), solid(alpha), 'public/logo-icon.png')
    icon.resize((180, 180), Image.LANCZOS).save('public/apple-touch-icon.png')
    icon.save('public/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
