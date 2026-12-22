"""Monta os personagens a partir das camadas LPC (nada é desenhado aqui).

Uso: python3 tools/personagens.py <pasta do Universal-LPC-Spritesheet-Character-Generator>
Gera public/assets/chars/<nome>_<animacao>.png (folhas 64x64). Os retratos vêm de tools/tinta/gera.mjs
"""
import json, os, sys
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')
PAL = {k: json.load(open(f'{SRC}/palette_definitions/{k}/{k}_ulpc.json')) for k in ('hair', 'cloth', 'body', 'eye')}
BASE = {'hair': 'orange', 'cloth': 'white', 'body': 'light', 'eye': 'blue'}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

# (pasta, material, cor, deslocamento vertical) de trás para a frente
H = 'head/heads/human/'
LS = 'torso/clothes/longsleeve/longsleeve2/'
CHARS = {
    'andrew': dict(face='male', layers=[
        ('body/bodies/male', 'body', 'light', 0), ('feet/shoes/basic/male', 'cloth', 'black', 0),
        ('legs/pants/male', 'cloth', 'charcoal', 0), (LS + 'male', 'cloth', 'gray', 0),
        (H + 'male', 'body', 'light', 0), 'FACE', ('hair/messy1/adult', 'hair', 'dark_brown', 0)]),
    'ashley': dict(face='female', layers=[
        ('hair/xlong/adult/bg', 'hair', 'black', 0), ('body/bodies/female', 'body', 'light', 0),
        ('feet/shoes/basic/thin', 'cloth', 'black', 0), ('legs/skirts/plain/thin', 'cloth', 'black', 0),
        (LS + 'female', 'cloth', 'black', 0), (H + 'female', 'body', 'light', 0), 'FACE',
        ('hair/xlong/adult/fg', 'hair', 'black', 0), ('neck/tie/bowtie2/adult', 'cloth', 'red', -22)]),
    # sentada na beira da água, no capítulo 3: o laço ficou em cima da cama
    'ashley_semlaco': dict(face='female', anims=['sit'], layers=[]),
    'silva': dict(face='elderly', layers=[
        ('body/bodies/male', 'body', 'light', 0), ('feet/shoes/basic/male', 'cloth', 'brown', 0),
        ('legs/pants/male', 'cloth', 'walnut', 0), (LS + 'male', 'cloth', 'forest', 0),
        (H + 'male_elderly', 'body', 'light', 0), 'FACE', ('hair/balding/adult', 'hair', 'gray', 0),
        ('beards/beard/basic', 'hair', 'gray', 0)]),
    'nunes': dict(face='female', layers=[
        ('body/bodies/female', 'body', 'amber', 0), ('feet/shoes/basic/thin', 'cloth', 'black', 0),
        ('legs/pants/thin', 'cloth', 'navy', 0), ('torso/clothes/longsleeve/longsleeve2_buttoned/female', 'cloth', 'navy', 0),
        (H + 'female', 'body', 'amber', 0), 'FACE', ('hair/page/adult', 'hair', 'dark_brown', 0),
        ('neck/tie/necktie/female', 'cloth', 'black', 0), ('hat/formal/bowler/adult', 'tinge', (52, 66, 128), 1)]),
    'heitor': dict(face='male', layers=[
        ('body/bodies/male', 'body', 'light', 0), ('feet/shoes/basic/male', 'cloth', 'black', 0),
        ('legs/pants/male', 'cloth', 'slate', 0), (LS + 'male', 'cloth', 'forest', 0),
        (H + 'male_gaunt', 'body', 'light', 0), 'FACE', ('beards/beard/5oclock_shadow', 'hair', 'black', 0),
        ('hair/unkempt/adult', 'hair', 'black', 0), ('neck/scarf', 'cloth', 'tan', 0)]),
    'irene': dict(face='elderly', anims=['sit'], layers=[
        ('body/bodies/female', 'body', 'light', 0), ('feet/shoes/basic/thin', 'cloth', 'brown', 0),
        ('legs/skirts/plain/thin', 'cloth', 'maroon', 0), ('torso/clothes/longsleeve/longsleeve2_cardigan/female', 'cloth', 'purple', 0),
        (H + 'female_elderly', 'body', 'light', 0), ('hair/bangs_bun/adult', 'hair', 'gray', 0)]),
    # as roupas infantis só têm a folha de andar: parado usa o primeiro quadro dela
    'andy': dict(anims=['walk', 'idle'], layers=[
        ('body/bodies/child', 'body', 'light', 0), ('legs/pants/child', None, 'darkblue', 0), ('torso/clothes/shirt/child', None, 'green', 0),
        (H + 'child', 'body', 'light', 0), ('eyes/human/child', 'eye', 'green', 0), ('hair/parted_side_bangs2/child', 'hair', 'dark_brown', 0)]),
    'ley': dict(anims=['walk', 'idle'], layers=[
        ('body/bodies/child', 'body', 'light', 0), ('legs/skirts/child', None, 'black', 0), ('torso/clothes/shirt/child', None, 'black', 0),
        (H + 'child', 'body', 'light', 0), ('eyes/human/child', 'eye', 'red', 0), ('hair/wavy/child', 'hair', 'black', 0),
        ('neck/tie/bowtie2/adult', 'cloth', 'red', -14)]),
}
CHARS['ashley_semlaco']['layers'] = [l for l in CHARS['ashley']['layers'] if 'bowtie' not in l[0]]
ANIMS = ['walk', 'idle', 'sit']  # a origem também tem: hurt, run, climb, slash, emote...


def load(folder, anim, material, color):
    p = f'{SRC}/spritesheets/{folder}/{anim}.png'
    if material is None:  # peça que já vem pintada: <pasta>/walk/<cor>.png ou <pasta>/<cor>.png
        p = next((q for q in (f'{SRC}/spritesheets/{folder}/{anim}/{color}.png', f'{SRC}/spritesheets/{folder}/{color}.png') if os.path.exists(q)), p)
    if not os.path.exists(p):
        print('falta', folder, anim)
        return None
    im = Image.open(p).convert('RGBA')
    if material is None:
        return im
    if material == 'tinge':  # peça cinza banhada numa cor só
        im.putdata([(*(min(255, c * (r + g + b) // 210) for c in color), a) for r, g, b, a in im.getdata()])
        return im
    ramps = PAL[material]
    m = dict(zip(map(rgb, ramps[BASE[material]]), map(rgb, ramps[color])))
    im.putdata([(*m.get(px[:3], px[:3]), px[3]) for px in im.getdata()])
    return im


def compose(c, anim, expr='neutral', skip_back=False):
    out = None
    for l in c['layers']:
        if l == 'FACE':
            p = f"{SRC}/spritesheets/head/faces/{c['face']}/{expr}/{anim}.png"
            if not os.path.exists(p):
                continue
            im, dy, bow = Image.open(p).convert('RGBA'), 0, False
        else:
            im, dy, bow = load(l[0], anim, l[1], l[2]), l[3], 'bowtie' in l[0]
        if im is None:
            continue
        if out is None:
            out = Image.new('RGBA', im.size)
        if bow and anim == 'hurt':
            continue
        lay = Image.new('RGBA', out.size)
        # quadro a quadro, para o deslocamento não invadir a linha vizinha
        for y in range(0, im.height, 64):
            for x in range(0, im.width, 64):
                fr = im.crop((x, y, x + 64, y + 64))
                if dy > 0:
                    fr = fr.crop((0, 0, 64, 64 - dy))
                elif dy:
                    fr = fr.crop((0, -dy, 64, 64))
                lay.paste(fr, (x, y + max(0, dy)))
        out.alpha_composite(lay)
    return out


def contorno(im, cor=(214, 197, 168, 255)):
    """Risca 1 px creme em volta da silhueta, quadro a quadro, para a roupa escura não sumir no escuro."""
    out = im.copy()
    a, o = im.getchannel('A').load(), out.load()
    for y in range(im.height):
        for x in range(im.width):
            if a[x, y] > 40:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                u, v = x + dx, y + dy
                if 0 <= u < im.width and 0 <= v < im.height and u // 64 == x // 64 and v // 64 == y // 64 and a[u, v] > 40:
                    o[x, y] = cor
                    break
    return out


if __name__ == '__main__':
    os.makedirs(f'{OUT}/chars', exist_ok=True)
    for name, c in CHARS.items():
        for a in c.get('anims', ANIMS):
            if name in ('andy', 'ley') and a == 'idle':
                anda = compose(c, 'walk')
                im = Image.new('RGBA', (128, 256))
                for x in (0, 64):
                    im.paste(anda.crop((0, 0, 64, 256)), (x, 0))
            else:
                im = compose(c, a)
            im = contorno(im)
            im.save(f'{OUT}/chars/{name}_{a}.png')
            print(name, a, im.size)
    # a Entidade: só os olhos, sobre o preto
    nu = dict(face='female', layers=[(H + 'female', 'body', 'light', 0), 'FACE'])
    rosto = compose(nu, 'idle', 'shock').crop((0, 128, 64, 192)).crop((24, 22, 40, 34))
    ol = Image.new('RGBA', rosto.size)
    for y in range(rosto.height):
        for x in range(rosto.width):
            r, g, b, a = rosto.getpixel((x, y))
            if b > r + 12 or min(r, g, b) > 225:  # íris azul ou branco do olho; pele e cabelo ficam de fora
                claro = (r + g + b) // 3
                ol.putpixel((x, y), (min(255, 120 + claro // 2), claro // 4, claro // 5, 255))
    ol = ol.crop(ol.getbbox())
    ol.save(f'{OUT}/chars/olhos.png')
