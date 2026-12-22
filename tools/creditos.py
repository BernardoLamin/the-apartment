"""Gera public/creditos.txt com autores e licenças de cada camada LPC usada.
Uso: python3 tools/creditos.py <Universal-LPC-Spritesheet-Character-Generator> <ElizaWy/LPC>"""
import csv, os, re, sys

ULPC, LPC = sys.argv[1:3]
sys.argv = ['x', ULPC]
sys.path.insert(0, os.path.dirname(__file__))
sys.dont_write_bytecode = True
from personagens import CHARS  # noqa: E402

pastas = {l[0] for c in CHARS.values() for l in c['layers'] if l != 'FACE'}
pastas |= {f"head/faces/{c['face']}/{e}" for c in CHARS.values() if 'face' in c for e in ('neutral', 'shock')}
linhas = {}
for r in csv.DictReader(open(f'{ULPC}/CREDITS.csv')):
    d = os.path.dirname(r['filename'])
    for p in pastas:
        # nos rostos, o CSV de origem usa ${head} no lugar de male/female/elderly
        generico = '/'.join([*p.split('/')[:2], '${head}', p.split('/')[-1]]) if p.startswith('head/faces') else p
        if d in (p, generico) or d.startswith(p + '/'):
            linhas.setdefault(p, (r['authors'], r['licenses'], r['urls']))
faltam = sorted(pastas - set(linhas))
out = [open(os.path.join(os.path.dirname(__file__), 'creditos-base.txt')).read().rstrip(), '', '== PERSONAGENS: CAMADAS USADAS ==', '']
for p in sorted(linhas):
    a, l, u = linhas[p]
    out += [p, f'  Autores: {a}', f'  Licenças: {l}', '  Fontes: ' + u.replace(',', '\n          '), '']
if faltam:
    out += ['Sem linha própria no CREDITS.csv de origem (valem os autores gerais do projeto): ' + ', '.join(faltam), '']
out += ['== CENÁRIO: LPC REVISED (Credits.txt original) ==', '', re.sub(r'\r', '', open(f'{LPC}/Credits.txt').read()).strip(), '']
for raiz, _, fs in os.walk(LPC):
    if 'Credits.txt' in fs and raiz != LPC and '.git' not in raiz and any(k in raiz for k in ('Furniture', 'Small Items', 'Wall Items', 'Moveable', 'Floor', 'Walls', 'Doors', 'Windows', 'Stairs', 'Misc')) and not any(k in raiz for k in ('Sewing', 'Ores', 'Food')):
        out += [f'-- {os.path.relpath(raiz, LPC)} --', open(f'{raiz}/Credits.txt', errors='replace').read().replace('\r', '').strip(), '']
open(os.path.join(os.path.dirname(__file__), '..', 'public', 'creditos.txt'), 'w').write('\n'.join(out))
print(len(linhas), 'camadas creditadas; sem linha:', faltam)
