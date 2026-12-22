"""Recorta móveis, paredes, pisos e ícones dos pacotes originais em um atlas.

Uso: python3 tools/cenario.py <ElizaWy/LPC> <CDDA-Tilesets> <psy88620/game-assets>
Gera public/assets/props.png + props.json (formato atlas do Phaser) e public/assets/itens/*.png
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageEnhance

LPC, CDDA, CC0 = sys.argv[1:4]
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')
F, S, W = f'{LPC}/Objects/Furniture/', f'{LPC}/Objects/Small Items/', f'{LPC}/Objects/Wall Items/'
T = f'{LPC}/Structure/'
U = f'{CDDA}/gfx/UltimateCataclysm/'
N, P = U + 'pngs_normal_32x32/furniture/', U + 'pngs_small_20x20/items/'
Q, I = U + 'pngs_normal_32x32/', U + 'pngs_incomplete_32x32/'

# nome: (arquivo, x0, y0, x1, y1)  -> recorte; bordas transparentes são aparadas
PROPS = {
    'cama_a': (F + 'Beds/Beds, Single B.png', 256, 0, 320, 94), 'cama_b': (F + 'Beds/Single Beds B.png', 0, 228, 64, 318),
    'cama_casal': (F + 'Beds/Beds, Double Mattresses.png', 0, 80, 64, 162),
    'cama_casal_pe': (F + 'Beds/Beds, Double B.png', 512, 70, 576, 126),
    'travesseiros': (F + 'Beds/Beds, Double B.png', 576, 90, 640, 122),
    'comoda': (F + 'Dresser.png', 32, 256, 96, 304), 'comoda_azul': (F + 'Dresser.png', 288, 128, 352, 176),
    'criado': (F + 'End Table.png', 0, 64, 32, 96), 'geladeira': (F + 'Fridge.png', 0, 0, 32, 64),
    'fogao': (F + 'Oven, Modern.png', 0, 0, 32, 64), 'balcao': (F + 'Countertop.png', 96, 138, 192, 190),
    'pia_cuba': (F + 'Sink, Countertop.png', 0, 0, 32, 32), 'pia': (F + 'Sink, Pedestal.png', 0, 0, 32, 48),
    'armario': (F + 'Cabinet.png', 0, 0, 32, 80), 'armario2': (F + 'Cabinet.png', 32, 0, 64, 80),
    'aereo': (F + 'Cabinet.png', 128, 0, 160, 34), 'estante': (F + 'Cabinet.png', 64, 96, 128, 172),
    'estante_vazia': (F + 'Cabinet.png', 0, 96, 32, 172), 'sofa': (F + 'Seating/Sofa, Casual A.png', 320, 140, 416, 190),
    'sofa_costas': (F + 'Seating/Sofa, Casual A.png', 320, 190, 416, 226),
    'mesa': (F + 'Table, Rough Wood.png', 0, 0, 96, 64), 'mesinha': (F + 'Table, Rough Wood.png', 96, 0, 128, 64),
    'cadeira': (F + 'Seating/Chair, Dining A.png', 0, 128, 32, 160), 'escrivaninha': (F + 'Desk, Office.png', 128, 64, 192, 118),
    'abajur_chao': (F + 'Lighting, Floor.png', 0, 0, 32, 54), 'abajur_apagado': (F + 'Lighting, Floor.png', 32, 0, 64, 54),
    'abajur': (S + 'Lighting, Table.png', 0, 0, 32, 32), 'lixeira': (F + 'Bin.png', 64, 0, 96, 32),
    'bau': (F + 'Chest.png', 0, 0, 32, 32), 'barril': (F + 'Barrel.png', 0, 0, 32, 64),
    'barris': (F + 'Barrel.png', 96, 0, 160, 64), 'caixote': (F + 'Crate.png', 0, 32, 32, 64),
    'caixote2': (F + 'Crate.png', 0, 0, 32, 32), 'escada': (F + 'Ladder.png', 0, 0, 32, 96), 'tabua': (F + 'Shelf.png', 0, 0, 96, 30),
    'tv': (F + 'TV, Widescreen.png', 320, 0, 384, 64),
    'chiado0': (F + 'TV, Widescreen - No Service.png', 320, 64, 384, 128),
    'chiado1': (F + 'TV, Widescreen - No Service.png', 320, 128, 384, 192),
    'chiado2': (F + 'TV, Widescreen - No Service.png', 320, 192, 384, 256),
    'caixa_aberta': (S + 'Boxes.png', 32, 0, 64, 32), 'caixa_alta': (S + 'Boxes.png', 32, 32, 64, 64),
    'papel': (S + 'Loose Paper.png', 0, 0, 32, 32), 'papeis': (S + 'Loose Paper.png', 32, 64, 64, 96),
    'papeis2': (S + 'Loose Paper.png', 64, 32, 96, 64), 'telefone': (S + 'Rotary Phones.png', 32, 32, 64, 64),
    'porta_retrato': (S + 'Tabletop Portraits.png', 32, 0, 64, 32), 'porta_retrato2': (S + 'Tabletop Portraits.png', 32, 32, 64, 64),
    'teia': (S + 'Dungeon Elements.png', 32, 0, 64, 32), 'entulho': (S + 'Dungeon Elements.png', 0, 96, 32, 128),
    'garrafas': (S + 'Kitchen Clutter A.png', 128, 64, 192, 96), 'garrafa': (S + 'Kitchen Clutter A.png', 0, 128, 32, 160),
    'panelas': (S + 'Kitchen Clutter A.png', 160, 32, 192, 64), 'saco': (S + 'Kitchen Clutter A.png', 32, 96, 64, 128),
    'pratos': (S + 'Dishes A.png', 0, 32, 32, 64), 'tigela': (S + 'Dishes A.png', 128, 0, 160, 32),
    'balde': (S + 'Buckets.png', 0, 0, 32, 32), 'espelho': (W + 'Mirrors.png', 32, 32, 64, 64),
    'cartaz_branco': (W + 'Posters.png', 32, 0, 64, 32), 'cartaz': (W + 'Posters.png', 0, 32, 32, 96),
    'cartaz2': (W + 'Posters.png', 64, 32, 96, 96), 'cortina': (W + 'Curtains.png', 160, 312, 224, 416),
    'cortina_banho': (W + 'Curtains.png', 672, 222, 704, 312), 'luz_parede': (W + 'Lighting, Wall.png', 0, 0, 32, 32),
    'luz_apagada': (W + 'Lighting, Wall.png', 32, 0, 64, 32), 'retrato': (W + 'Paintings, Portraits.png', 96, 0, 128, 32),
    'cobertor': (S + 'Fabric/Blankets, Crumpled.png', 320, 0, 384, 32), 'cobertor2': (S + 'Fabric/Blankets, Crumpled.png', 384, 32, 448, 64),
    'porta': (T + 'Doors/32x48px Doors/12 Panel Door A.png', 224, 96, 256, 192), 'porta_vermelha': (T + 'Doors/32x48px Doors/12 Panel Door A.png', 672, 0, 704, 96),
    'porta_escura': (T + 'Doors/32x48px Doors/12 Panel Door A.png', 224, 192, 256, 288),
    'batente': (T + 'Doors/32x48px Doors/Doorframe A.png', 288, 64, 384, 128), 'ralo': (T + 'Misc/Drain A.png', 0, 0, 32, 96),
    'janela': (T + 'Windows/Ornamental Windows A.png', 0, 0, 32, 112),
    'janela_acesa': (T + 'Windows/Ornamental Windows A.png', 64, 0, 96, 112),
    'privada': (N + 'f_toilet/f_toilet.png', 0, 0, 32, 32), 'banheira_o': (N + 'f_bathtub/f_bathtub_end_piece_w.png', 0, 0, 32, 32),
    'banheira_l': (N + 'f_bathtub/f_bathtub_end_piece_e.png', 0, 0, 32, 32),
    'bueiro': (U + 'pngs_normal_32x32/terrain/t_manhole/t_manhole.png', 0, 0, 32, 32),
    'vela': (P + 'acepleiades_unsorted/candle.png', 0, 0, 20, 20), 'lata_vazia': (P + 'by_vetal_l/can_food_big_unsealed.png', 0, 0, 20, 20),
    'saco_lixo': (U + 'pngs_normal_32x32/items/bag_garbage/bag_garbage.png', 0, 0, 32, 32),
    # capítulos 2 e 3: prédio, porão e esgoto
    'degraus': (T + 'Stairs/Cement Stairs A.png', 0, 64, 32, 128), 'grade': (T + 'Misc/Prison A.png', 96, 0, 160, 64),
    'grade_porta': (T + 'Doors/32x48px Doors/Barred Prison Door A.png', 192, 0, 256, 96),
    'caldeira': (F + 'Smithing/Furnace A.png', 64, 0, 128, 64), 'chamine': (F + 'Smithing/Furnace A.png', 128, 0, 160, 64),
    'bancada': (F + 'Workbench, Carpentry.png', 0, 0, 96, 64), 'ferramentas': (S + 'Tools, Carpentry.png', 0, 0, 64, 32),
    'caixa_ferramentas': (S + 'Tools, Carpentry.png', 288, 96, 324, 128), 'martelo': (S + 'Tools, Carpentry.png', 160, 32, 192, 64),
    'relogio': (F + 'Clock, Grandfather.png', 0, 0, 32, 96), 'vaso': (S + 'Flowers.png', 128, 64, 160, 96),
    'flores': (S + 'Flowers.png', 160, 64, 192, 96), 'planta': (F + 'Planter.png', 0, 32, 32, 96),
    'tabuas_quebradas': (S + 'Lumber.png', 224, 0, 257, 32), 'tabuas_quebradas2': (S + 'Lumber.png', 128, 0, 160, 32),
    'ripas': (S + 'Lumber.png', 0, 64, 64, 96), 'ripa': (S + 'Lumber.png', 134, 64, 192, 96),
    'carrinho': ('Objects/Moveable/Shopping Cart.png', 0, 0, 32, 32), 'correio': (W + 'Mailboxes (tiling).png', 0, 0, 96, 96),
    'cesto': (S + 'Fabric/Fabric Baskets.png', 32, 16, 64, 64), 'poltrona': (F + 'Seating/Chair, Sofa A.png', 0, 32, 32, 64), 'poltrona_costas': (F + 'Seating/Chair, Sofa A.png', 96, 32, 128, 64),
    'cadeira_rodas': ('Objects/Moveable/Wheelchair, Black.png', 0, 128, 64, 192),
    'tapete': (F + 'Rugs/Swirling Vine Rug.png', 0, 64, 160, 128), 'tapete_azul': (F + 'Rugs/Diamond Rug, tiling.png', 0, 0, 96, 96),
    'quadro': (W + 'Paintings, Landscape.png', 0, 64, 96, 96), 'quadro_mar': (W + 'Paintings, Landscape.png', 96, 32, 128, 64),
    'presente': (S + 'Presents.png', 0, 0, 32, 32), 'cama_azul': (F + 'Beds/Beds, Single  A.png', 256, 66, 320, 126),
    'colchao': (I + 'furniture/beds/f_floor_mattress.png', 0, 0, 32, 32), 'radio': (I + 'items/radio/radio.png', 0, 0, 32, 32),
    'corda': (I + 'items/rope_6/rope_6.png', 0, 0, 32, 32), 
    'mochila': (Q + 'items/backpacks/backpack.png', 0, 0, 32, 32), 'bolsa': (Q + 'items/backpacks/duffelbag.png', 0, 0, 32, 32),
    'pe_cabra': (Q + 'items/crowbar/crowbar.png', 0, 0, 32, 32), 'vassoura': (Q + 'items/broom/broom.png', 0, 0, 32, 32),
    'lencol': (Q + 'items/blanket/blanket.png', 0, 0, 32, 32), 'quadro_luz': (Q + 'terrain/t_gates_mech_variants/t_elevator_control.png', 0, 0, 32, 32),
    'interfone': (Q + 'terrain/t_intercom/t_intercom.png', 0, 0, 32, 32), 'gerador': (Q + 'furniture/f_broken_generator/f_broken_generator.png', 0, 0, 32, 32),
    'escombro': (Q + 'furniture/f_rubble/f_rubble.png', 0, 0, 32, 32), 'tampa': (Q + 'terrain/t_manhole_cover/t_manhole_cover.png', 0, 0, 32, 32),
    'escotilha': (Q + 'terrain/t_ladder_down/t_ladder_down.png', 0, 0, 32, 32), 'cachorro': (Q + 'monsters/animals/dogs/mon_dog.png', 0, 0, 32, 32),
    'cano': (Q + 'terrain/t_sewage_pipe/t_sewage_pipe_edge_ew.png', 0, 0, 32, 32),
    'armario_metal': (U + 'pngs_tall_32x64/furniture/f_locker/f_locker.png', 0, 0, 32, 64), 'cabideiro': (U + 'pngs_tall_32x64/furniture/f_rack_coat/f_rack_coat.png', 0, 0, 32, 64),
    'aquecedor': (U + 'pngs_tall_32x64/furniture/f_water_heater/f_water_heater.png', 0, 0, 32, 64),
    'secadora': (U + 'pngs_tall_32x64/furniture/f_dryer/f_dryer.png', 0, 0, 32, 64),
    'lampiao': (P + 'lamps/gasoline_lantern_on.png', 0, 0, 20, 20), 'coelho': (P + 'plush_toys/teddy_bear_var_toy_plush_rabbit.png', 0, 0, 20, 20),
    'pinguim': (P + 'plush_toys/teddy_bear_var_toy_plush_penguin.png', 0, 0, 20, 20), 'ursinho': (P + 'teddy_bear/teddy_bear.png', 0, 0, 20, 20),
    'coleira': (P + 'wearables/leather_collar.png', 0, 0, 20, 20), 'desenho': (P + 'survnote/survnote.png', 0, 0, 20, 20),
}
PROPS = {k: (v[0] if v[0].startswith('/') or v[0].startswith(LPC) else f'{LPC}/{v[0]}', *v[1:]) if v[0].startswith('Objects/') else v for k, v in PROPS.items()}
SEM_APARO = {'banheira_o', 'banheira_l'}
# texturas repetidas: paredes 96x96 e pisos
TEX = {
    'parede_quarto': (T + 'Walls/Striped Wallpaper A.png', 192, 0, 288, 96), 'parede_sala': (T + 'Walls/Striped Wallpaper A.png', 0, 0, 96, 96),
    'parede_cozinha': (T + 'Walls/Painted Walls.png', 288, 0, 384, 96), 'parede_banheiro': (T + 'Walls/Painted Walls.png', 288, 128, 384, 224),
    'parede_pais': (T + 'Walls/Floral Wallpaper A.png', 0, 128, 96, 224), 'parede_corredor': (T + 'Walls/Grainy Plain Wall.png', 96, 96, 192, 192),
    'parede_porao': (T + 'Walls/Brick Wall A.png', 0, 96, 96, 192),
    'piso_quarto': (T + 'Floor/Wood Floor A.png', 32, 96, 64, 192), 'piso_sala': (T + 'Floor/Wood Floor A.png', 0, 0, 32, 96),
    'piso_cozinha': (T + 'Floor/Tile A.png', 0, 96, 32, 128), 'piso_banheiro': (T + 'Floor/Tile A.png', 32, 64, 64, 96),
    'piso_corredor': (T + 'Floor/Tile C.png', 0, 128, 64, 192), 'piso_porao': (T + 'Floor/Tile C.png', 64, 128, 128, 192),
    'parede_303': (T + 'Walls/Drywall.png', 0, 0, 96, 96), 'parede_304': (T + 'Walls/Floral Wallpaper B.png', 96, 128, 192, 224),
    'parede_302': (T + 'Walls/Striped Wallpaper B.png', 576, 128, 672, 224), 'parede_204': (T + 'Walls/Floral Wallpaper A.png', 864, 128, 960, 224),
    'parede_terreo': (T + 'Walls/Painted Walls.png', 672, 128, 768, 224), 'parede_escada': (T + 'Walls/Grainy Plain Wall.png', 96, 0, 192, 96),
    'parede_esgoto': (T + 'Walls/Jagged Stone Walls.png', 0, 96, 96, 192), 'parede_esconderijo': (T + 'Walls/Brick Wall A.png', 0, 192, 96, 288),
    'piso_303': (T + 'Floor/Subfloor.png', 0, 32, 96, 64), 'piso_304': (T + 'Floor/Wood Floor A.png', 64, 0, 96, 96),
    'piso_302': (T + 'Floor/Wood Floor A.png', 32, 0, 64, 96), 'piso_204': (T + 'Floor/Wood Floor A.png', 64, 96, 96, 192),
    'piso_terreo': (T + 'Floor/Diamond Tile A.png', 32, 32, 64, 64), 'piso_escada': (T + 'Floor/Tile C.png', 64, 64, 128, 128),
    'piso_esgoto': (T + 'Floor/Tile C.png', 64, 192, 128, 256), 'agua': (Q + 'terrain/t_sewage/t_sewage_center.png', 0, 0, 32, 32),
    'ponte': (Q + 'terrain/t_grate/t_grate_center.png', 0, 0, 32, 32),
}
ITENS = {
    'lata': P + 'by_vetal_l/can_food_big.png', 'lata_aberta': P + 'by_vetal_l/can_food_big_unsealed.png',
    'calmante': P + 'containers/bottle_plastic_small.png', 'bilhete': None,
    'chave': f'{CC0}/packs/icons/keys/key_bronze.png', 'fita': None, 'comida': f'{CC0}/packs/icons/food/soup.png',
    'lanterna': P + 'tools/flashlight.png', 'pilhas': P + 'batteries/medium_battery_cell.png', 'coleira': P + 'wearables/leather_collar.png',
    'fosforos': P + 'acepleiades_unsorted/matches.png', 'foto': P + 'by_sr_cwya/photo_album.png', 'coelho': P + 'plush_toys/teddy_bear_var_toy_plush_rabbit.png',
    'pe_cabra': Q + 'items/crowbar/crowbar.png', 'casaco': Q + 'items/clothes/coat_rain.png', 'registro': Q + 'terrain/t_manhole_cover/t_manhole_cover.png',
    'latas': P + 'by_vetal_l/can_food_big.png', 'chaves': f'{CC0}/packs/icons/keys/key_silver.png',
    'caderno': f'{CC0}/packs/icons/magic/blue_spellbook.png', 'corda': f'{CC0}/packs/icons/tools/rope.png',
    'carta': f'{CC0}/packs/icons/tools/letter.png', 'carta_silva': f'{CC0}/packs/icons/tools/letter.png', 'plano': f'{CC0}/packs/icons/tools/map.png',
    'metade': f'{CC0}/packs/icons/tools/map.png', 'mapa': P + 'survnote/survnote.png',
}


def crop(spec, trim=True):
    im = Image.open(spec[0]).convert('RGBA').crop(spec[1:])
    if trim:
        bb = im.getbbox()
        if not bb:
            raise SystemExit(f'recorte vazio: {spec}')
        im = im.crop(bb)
    return im


# ------------------------------------------- peças que não achei prontas, desenhadas aqui

ESCURO = (22, 17, 26, 255)


def corrente_porta():
    """Corrente de um puxador ao outro, com cadeado no meio."""
    im = Image.new('RGBA', (80, 28))
    d = ImageDraw.Draw(im)
    for i in range(13):
        x, y = 4 + i * 6, round(3 + 8 * (1 - ((i - 6) / 6) ** 2))
        if i % 2:
            d.rounded_rectangle((x - 1, y - 1, x + 1, y + 3), 1, fill=(150, 148, 160, 255), outline=ESCURO)
        else:
            d.rounded_rectangle((x - 4, y - 2, x + 4, y + 4), 3, outline=ESCURO, width=3)
            d.rounded_rectangle((x - 3, y - 1, x + 3, y + 3), 2, outline=(178, 176, 188, 255))
    d.arc((34, 10, 45, 24), 180, 360, fill=ESCURO, width=4)
    d.arc((35, 11, 44, 24), 180, 360, fill=(170, 168, 180, 255), width=2)
    d.rounded_rectangle((32, 16, 47, 27), 2, fill=(196, 150, 58, 255), outline=ESCURO)
    d.line((34, 18, 45, 18), fill=(236, 200, 112, 255))
    d.rectangle((39, 20, 40, 23), fill=ESCURO)
    return im


def alavanca():
    im = Image.new('RGBA', (24, 28))
    d = ImageDraw.Draw(im)
    d.line((12, 21, 6, 7), fill=ESCURO, width=6)
    d.line((12, 21, 6, 7), fill=(172, 168, 182, 255), width=3)
    d.ellipse((1, 0, 10, 9), fill=(196, 52, 48, 255), outline=ESCURO)
    d.rectangle((3, 2, 4, 3), fill=(250, 170, 150, 255))
    d.rounded_rectangle((2, 19, 21, 27), 2, fill=(92, 90, 108, 255), outline=ESCURO)
    d.line((4, 21, 19, 21), fill=(140, 138, 156, 255))
    d.rectangle((9, 20, 15, 22), fill=ESCURO)
    return im


def laco():
    im = Image.new('RGBA', (18, 12))
    d = ImageDraw.Draw(im)
    for l in ((0, 1, 8, 9), (9, 1, 17, 9)):
        d.rounded_rectangle(l, 2, fill=(196, 44, 52, 255), outline=ESCURO)
    d.rectangle((7, 3, 10, 7), fill=(232, 84, 88, 255), outline=ESCURO)
    d.line((5, 9, 3, 11), fill=(150, 28, 40, 255), width=2)
    d.line((12, 9, 14, 11), fill=(150, 28, 40, 255), width=2)
    return im


def ceu():
    """O lado de fora, visto pela grade: praça vazia de manhã cedo."""
    im = Image.new('RGBA', (124, 58))
    d = ImageDraw.Draw(im)
    faixas = [(168, 178, 200), (186, 192, 208), (206, 204, 212), (224, 212, 208), (238, 218, 200), (244, 226, 204)]
    for i, c in enumerate(faixas):
        d.rectangle((0, i * 7, 124, i * 7 + 7), fill=(*c, 255))
    d.ellipse((84, 26, 100, 42), fill=(252, 240, 216, 255))
    casas, chao, perto = (150, 146, 164, 255), (126, 122, 136, 255), (74, 68, 86, 255)
    for x, w, h in ((0, 16, 14), (16, 12, 9), (30, 18, 17), (50, 12, 10), (64, 14, 13), (100, 24, 15)):
        d.rectangle((x, 42 - h, x + w, 43), fill=casas)
    d.rectangle((0, 42, 124, 58), fill=chao)
    d.line((0, 48, 124, 48), fill=(142, 138, 150, 255))
    # árvore, poste e banco
    d.rectangle((16, 28, 18, 48), fill=perto)
    for b in ((6, 14, 24, 28), (10, 9, 28, 24), (4, 20, 16, 32)):
        d.ellipse(b, fill=(88, 92, 96, 255))
    d.rectangle((58, 14, 59, 50), fill=perto)
    d.rectangle((55, 11, 62, 15), fill=perto)
    d.rectangle((56, 15, 61, 17), fill=(250, 226, 160, 255))
    d.rectangle((76, 42, 98, 43), fill=perto)
    d.rectangle((76, 46, 98, 47), fill=perto)
    for x in (78, 96):
        d.rectangle((x, 42, x + 1, 51), fill=perto)
    return im


DESENHADOS = {'corrente': corrente_porta(), 'alavanca': alavanca(), 'laco': laco(), 'ceu': ceu()}


def main():
    os.makedirs(f'{OUT}/itens', exist_ok=True)
    os.makedirs(f'{OUT}/tex', exist_ok=True)
    ims = {k: crop(v, k not in SEM_APARO) for k, v in PROPS.items()} | DESENHADOS
    WD, x, y, h, pos = 640, 1, 1, 0, {}
    for k in sorted(ims, key=lambda k: -ims[k].height):
        i = ims[k]
        if x + i.width + 1 > WD:
            x, y, h = 1, y + h + 2, 0
        pos[k] = (x, y)
        x, h = x + i.width + 2, max(h, i.height)
    atlas, frames = Image.new('RGBA', (WD, y + h + 1)), {}
    for k, (x, y) in pos.items():
        i = ims[k]
        atlas.paste(i, (x, y))
        r = dict(x=x, y=y, w=i.width, h=i.height)
        frames[k] = dict(frame=r, rotated=False, trimmed=False, sourceSize=dict(w=i.width, h=i.height),
                         spriteSourceSize=dict(x=0, y=0, w=i.width, h=i.height))
    atlas.save(f'{OUT}/props.png')
    json.dump(dict(frames=frames, meta=dict(image='props.png', size=dict(w=atlas.width, h=atlas.height), scale='1')),
              open(f'{OUT}/props.json', 'w'))
    for k, v in TEX.items():
        im = crop(v, False)
        if k == 'agua':  # clareada: no escuro do esgoto ela sumia
            im = ImageEnhance.Brightness(im.convert('RGB')).enhance(1.9)
        im.save(f'{OUT}/tex/{k}.png')
    ITENS['bilhete'] = None
    for k, p in ITENS.items():
        if k == 'bilhete':
            im = crop((S + 'Loose Paper.png', 32, 0, 64, 32))
        elif k == 'fita':
            im = crop((S + 'Rotary Phones.png', 32, 32, 64, 64))
        else:
            im = Image.open(p).convert('RGBA')
            im = im.crop(im.getbbox())
        s = 48 / max(im.size)
        im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.NEAREST)
        c = Image.new('RGBA', (48, 48))
        c.paste(im, ((48 - im.width) // 2, (48 - im.height) // 2))
        c.save(f'{OUT}/itens/{k}.png')
    print(len(ims), 'objetos', atlas.size)


main()
