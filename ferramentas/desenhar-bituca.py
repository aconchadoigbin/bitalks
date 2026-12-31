"""Desenha a Bituca em pixel art. Uso: python3 ferramentas/desenhar-bituca.py  (precisa de Pillow e numpy)
Cada humor vira uma tira com 4 quadros de 64 x 72: normal, piscando, boca entreaberta, boca aberta."""
import os
import numpy as np
from PIL import Image, ImageDraw

L, A = 64, 72
SAIDA = os.path.join(os.path.dirname(__file__), '..', 'assets', 'bituca')
COR = dict(contorno='#2b1016', pelo='#d9822b', luz='#f3a94f', sombra='#b0601f', escuro='#7a3d1a',
           creme='#ffe6b8', creme2='#e2b677', preto='#1a1014', cinza='#5e3d36', branco='#ffffff',
           lingua='#ff7088', boca='#6b1228', amarelo='#ffc81f', vermelho='#d8232f', bola='#ff3d68', bola2='#c81f48', metal='#cfd6e0')
rgb = {k: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) for k, v in COR.items()}


class Quadro:
    def __init__(self):
        self.px = np.zeros((A, L, 4), np.uint8)
        self.dx = self.dy = 0

    def m(self, *formas):
        im = Image.new('1', (L, A))
        d = ImageDraw.Draw(im)
        for f in formas:
            pts = [(x + self.dx, y + self.dy) for x, y in f[1]]
            if f[0] == 'e': d.ellipse(pts, fill=1)
            elif f[0] == 'p': d.polygon(pts, fill=1)
            elif f[0] == 'l': d.line(pts, fill=1, width=f[2] if len(f) > 2 else 1)
            else: d.point(pts, fill=1)
        return np.array(im)

    def cor(self, mascara, c):
        self.px[mascara] = (*rgb[c], 255)

    def parte(self, formas, base, *detalhes, contorno=True):
        """Forma com contorno por fora e detalhes recortados dentro dela."""
        m = self.m(*formas)
        if contorno:
            g = m.copy()
            g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
            self.cor(g, 'contorno')
        self.cor(m, base)
        for c, *fs in detalhes:
            self.cor(self.m(*fs) & m, c)


e = lambda x0, y0, x1, y1: ('e', [(x0, y0), (x1, y1)])
p = lambda *pts: ('p', list(pts))
l = lambda *pts: ('l', list(pts))
g = lambda *pts: ('l', list(pts), 2)
o = lambda *pts: ('o', list(pts))
esp = lambda pts: [(63 - x, y) for x, y in pts]                       # espelha pontos
vira = lambda formas: [(f[0], [(63 - f[1][1][0], f[1][0][1]), (63 - f[1][0][0], f[1][1][1])] if f[0] == 'e' else esp(f[1]), *f[2:]) for f in formas]


def rabo(q, alto=False):
    if alto:
        q.parte([p((42, 62), (50, 58), (52, 48), (50, 38), (54, 41), (55, 35), (58, 40), (62, 37), (61, 45), (63, 48), (60, 55), (56, 62), (48, 67))], 'creme2',
                ('creme', l((57, 41), (58, 50), (54, 59)), l((55, 42), (55, 52))), ('sombra', p((42, 62), (50, 58), (53, 60), (48, 67))), ('escuro', p((50, 38), (54, 41), (55, 35), (58, 40), (62, 37), (60, 43), (53, 44))))
    else:
        q.parte([p((42, 60), (50, 59), (55, 54), (56, 48), (60, 51), (62, 49), (61, 55), (63, 58), (60, 63), (55, 68), (46, 69))], 'creme2',
                ('creme', l((59, 53), (57, 61), (51, 65)), l((57, 54), (54, 61))), ('sombra', p((42, 60), (50, 59), (52, 63), (48, 69))), ('escuro', p((56, 48), (60, 51), (62, 49), (61, 55), (57, 53))))


def pata(q, lado, pose):
    """lado: 0 esquerda da tela, 1 direita."""
    f = vira if lado else (lambda x: x)
    d = lambda c, *fs: (c, *f(list(fs)))
    if pose == 'chao':
        q.parte(f([p((21, 50), (28, 50), (28, 67), (21, 67)), e(19, 64, 29, 70)]), 'pelo',
                d('sombra', p((27, 50), (28, 50), (28, 66), (27, 66))) if not lado else d('sombra', p((22, 50), (24, 50), (24, 66), (22, 66))),
                d('creme', e(19, 64, 29, 71)), d('creme2', l((22, 68), (22, 70)), l((26, 68), (26, 70))), d('luz', l((23, 53), (23, 60))))
    elif pose == 'alto':
        q.parte(f([p((21, 55), (10, 42), (6, 35), (13, 32), (17, 39), (28, 49)), e(3, 26, 14, 37)]), 'pelo',
                d('sombra', p((21, 55), (12, 44), (15, 43), (28, 52))), d('creme', e(3, 26, 14, 36)), d('cinza', e(6, 30, 11, 34), o((5, 28), (8, 27), (11, 28))))
    elif pose == 'aponta':
        q.parte(f([p((22, 49), (14, 52), (9, 49), (8, 55), (15, 59), (26, 57)), e(3, 46, 12, 55)]), 'pelo',
                d('sombra', p((10, 56), (15, 59), (26, 57), (25, 54), (15, 56))), d('creme', e(3, 46, 11, 55)), d('creme2', l((4, 49), (6, 49)), l((3, 52), (6, 52))))
    elif pose == 'cintura':
        q.parte(f([p((23, 48), (13, 50), (10, 54), (17, 62), (24, 61), (23, 57), (17, 55), (25, 54))]), 'pelo',
                d('sombra', p((10, 54), (17, 62), (24, 61), (16, 58))), d('creme', p((19, 57), (25, 56), (25, 62), (19, 62))))


def corpo(q, patas=('chao', 'chao'), sentada=True):
    if sentada:
        for f in (lambda x: x, vira):
            q.parte(f([e(13, 52, 28, 69), e(12, 65, 24, 71)]), 'pelo', ('sombra', *f([e(17, 57, 32, 74)])), ('luz', *f([l((16, 56), (15, 61))])), ('creme', *f([e(12, 66, 20, 72)])))
    else:
        for f in (lambda x: x, vira):
            q.parte(f([p((22, 58), (30, 60), (26, 68), (18, 68)), e(14, 64, 25, 70)]), 'pelo', ('sombra', *f([l((28, 60), (25, 66))])), ('creme', *f([e(14, 64, 25, 71)])))
    q.parte([p((23, 38), (40, 38), (43, 50), (43, 66), (20, 66), (20, 50))], 'pelo',
            ('sombra', p((38, 40), (43, 50), (43, 66), (37, 66), (39, 52))), ('luz', l((22, 47), (21, 56))),
            ('creme2', p((25, 44), (38, 44), (38, 54), (35, 59), (32, 63), (28, 59), (25, 54))),
            ('creme', p((26, 44), (36, 44), (36, 53), (34, 51), (33, 58), (31, 53), (29, 57), (28, 51), (26, 54))))
    for i, pose in enumerate(patas): pata(q, i, pose)


def coleira(q):
    q.parte([p((23, 42), (40, 42), (39, 46), (35, 48), (28, 48), (24, 46))], 'amarelo', ('vermelho', p((23, 42), (30, 42), (30, 49), (23, 46))))
    q.parte([e(33, 48, 37, 52)], 'amarelo', ('branco', o((34, 49))))
    q.cor(q.m(o((35, 47))), 'metal')


def orelha(q, lado, pose):
    f = vira if lado else (lambda x: x)
    d = lambda c, *fs: (c, *f(list(fs)))
    if pose == 'caida':
        q.parte(f([p((21, 13), (15, 11), (10, 14), (7, 20), (6, 27), (3, 32), (6, 33), (4, 38), (8, 37), (8, 42), (12, 38), (14, 40), (17, 33), (19, 25))]), 'pelo',
                d('escuro', p((14, 17), (10, 21), (9, 31), (12, 35), (16, 31), (18, 22))), d('luz', l((19, 14), (14, 13), (10, 17))),
                d('creme2', p((3, 32), (8, 28), (11, 33), (16, 33), (14, 40), (12, 38), (8, 42), (4, 38))),
                d('creme', l((8, 29), (5, 37)), l((10, 33), (8, 41)), l((14, 33), (13, 38)), l((7, 21), (6, 28))))
    elif pose == 'em_pe':
        q.parte(f([p((25, 13), (19, 5), (14, 1), (9, 1), (11, 5), (6, 6), (9, 10), (5, 12), (9, 15), (7, 19), (12, 19), (16, 24))]), 'pelo',
                d('escuro', p((20, 12), (13, 5), (11, 9), (13, 15), (17, 18))), d('luz', l((14, 2), (19, 7), (23, 12))),
                d('creme', l((7, 6), (12, 9)), l((6, 12), (12, 13)), l((8, 18), (14, 16)), l((10, 1), (12, 4))))
    elif pose == 'tras':
        q.parte(f([p((21, 13), (14, 12), (7, 9), (2, 9), (5, 13), (1, 15), (5, 17), (3, 21), (8, 21), (8, 25), (13, 23), (18, 24))]), 'pelo',
                d('escuro', p((18, 15), (9, 12), (8, 17), (13, 20), (18, 21))), d('luz', l((19, 13), (8, 10))),
                d('creme', l((3, 9), (8, 12)), l((2, 15), (8, 16)), l((4, 20), (10, 19)), l((9, 24), (13, 21))))


def topete(q, espetado=False):
    """Um tufo loiro que nasce no meio da testa. Vai por cima da cabeça, sem linha na raiz."""
    if espetado:
        pts, fios = [(28, 14), (27, 9), (29, 10), (29, 4), (31, 6), (33, 0), (34, 6), (36, 4), (36, 9), (38, 8), (36, 14), (32, 17)], [l((31, 14), (31, 8)), l((34, 14), (34, 8))]
    else:
        pts, fios = [(27, 14), (26, 10), (28, 7), (32, 4), (38, 3), (36, 6), (41, 6), (38, 9), (40, 11), (36, 14), (32, 17)], [l((30, 14), (31, 9), (35, 6)), l((34, 14), (35, 10), (38, 8))]
    raiz = q.m(p((24, 13), (40, 13), (40, 19), (24, 19))) & (q.px[..., 3] > 0)
    antes = q.px.copy()
    q.parte([p(*pts)], 'creme', ('creme2', *fios, o((29, 15), (32, 17), (35, 15), (32, 16))))
    borda = (q.px[..., :3] == rgb['contorno']).all(axis=2) & raiz
    q.px[borda] = antes[borda]


def olhos(q, tipo, piscando):
    for lado in (0, 1):
        cx = 24 if not lado else 39
        if piscando and tipo != 'feliz':
            q.cor(q.m(g((cx - 3, 25), (cx, 27), (cx + 3, 25))), 'preto'); continue
        if tipo == 'feliz':
            q.cor(q.m(g((cx - 4, 27), (cx - 1, 23), (cx + 1, 23), (cx + 4, 27))), 'preto'); continue
        q.cor(q.m(e(cx - 4, 20, cx + 4, 29)), 'escuro')
        q.cor(q.m(e(cx - 3, 20, cx + 3, 28)), 'preto')
        if tipo in ('normal', 'arregalado'):
            q.cor(q.m(p((cx - 2, 21), (cx, 21), (cx, 23), (cx - 2, 23)), o((cx + 2, 26))), 'branco')
            if tipo == 'arregalado': q.cor(q.m(l((cx - 2, 27), (cx, 28)), o((cx + 2, 24))), 'branco')
        elif tipo == 'bravo':
            q.cor(q.m(e(cx - 3, 21, cx + 3, 28)), 'branco')
            q.cor(q.m(e(cx - 2 + (1 - lado), 23, cx + 1 + (1 - lado), 27)), 'preto')
            s = 1 if not lado else -1
            q.cor(q.m(p((cx - 5 * s, 18), (cx - 5 * s, 20), (cx + 4 * s, 25), (cx + 4 * s, 18))), 'pelo')
            q.cor(q.m(g((cx - 5 * s, 19), (cx + 4 * s, 24))), 'contorno')
        elif tipo == 'lado':
            q.cor(q.m(e(cx - 3, 21, cx + 3, 28)), 'branco')
            q.cor(q.m(e(cx, 23, cx + 3, 28)), 'preto')
            q.cor(q.m(p((cx - 4, 19), (cx + 4, 19), (cx + 4, 23), (cx - 4, 23))), 'sombra')
            q.cor(q.m(l((cx - 4, 24), (cx + 4, 24))), 'contorno')
    if piscando: return
    if tipo in ('normal', 'lado'):   # uma sobrancelha levantada: ela já não acredita em você
        q.cor(q.m(l((21, 18), (26, 18))), 'escuro')
        q.cor(q.m(l((36, 17), (38, 15), (42, 16))), 'escuro')
    if tipo == 'arregalado': q.cor(q.m(l((21, 17), (24, 16)), l((39, 16), (42, 17))), 'escuro')


def focinho(q, boca, aberta):
    """aberta: 0 fechada, 1 meio, 2 toda."""
    if aberta:
        b = 41 + aberta * 3
        dentes = [('branco', p((26, 38), (29, 38), (27, 41)), p((34, 38), (37, 38), (36, 41)))]
        if boca == 'brava': dentes = [('branco', p((25, 38), (38, 38), (38, 39), (25, 39)), p((26, 38), (29, 38), (27, 42)), p((34, 38), (37, 38), (36, 42)), l((28, b - 1), (35, b - 1)))]
        q.parte([p((25, 37), (38, 37), (38, 40), (35, b), (28, b), (25, 40))], 'boca',
                *([('lingua', e(28, b - 4, 35, b + 3))] if boca != 'brava' or aberta == 2 else []), *dentes)
    q.parte([e(22, 28, 41, 40)], 'pelo', ('luz', e(24, 26, 34, 35)), ('cinza', p((22, 37), (27, 33), (36, 33), (41, 37), (41, 41), (22, 41))),
            ('creme2', o((25, 37), (28, 38), (36, 38), (39, 37))), contorno=False)
    q.cor(q.m(l((24, 39), (28, 40), (31, 38), (32, 38), (35, 40), (39, 39))), 'contorno')
    if not aberta:
        if boca == 'sorriso': q.cor(q.m(l((23, 38), (22, 36)), l((40, 38), (41, 36)), l((29, 41), (34, 41))), 'contorno')
        elif boca == 'torta': q.cor(q.m(l((39, 39), (42, 36), (42, 34))), 'contorno'); q.cor(q.m(o((38, 40), (38, 41))), 'branco')
        elif boca == 'brava':
            q.parte([p((25, 38), (38, 38), (37, 42), (26, 42))], 'branco', ('contorno', l((25, 40), (38, 40)), l((28, 38), (28, 42)), l((31, 38), (31, 42)), l((34, 38), (34, 42))))
    q.cor(q.m(p((28, 29), (35, 29), (36, 31), (34, 34), (32, 35), (31, 35), (29, 34), (27, 31))), 'preto')
    q.cor(q.m(l((29, 30), (31, 30))), 'metal')
    q.cor(q.m(l((31, 35), (31, 37)), l((32, 35), (32, 37))), 'contorno')


def cabeca(q, olho='normal', boca='sorriso', orelhas=('caida', 'caida'), espetado=False, piscando=False, aberta=0):
    for i, pose in enumerate(orelhas): orelha(q, i, pose)
    q.parte([p((22, 12), (41, 12), (46, 17), (47, 25), (45, 32), (41, 38), (37, 41), (26, 41), (22, 38), (18, 32), (16, 25), (17, 17))], 'pelo',
            ('sombra', p((44, 15), (47, 25), (45, 32), (41, 38), (37, 41), (30, 41), (39, 36), (43, 29))),
            ('luz', e(18, 12, 29, 20), e(19, 29, 24, 34)),
            ('escuro', p((29, 12), (35, 12), (34, 19), (32, 25), (31, 25), (29, 19))),
            ('creme', o((23, 12), (25, 13), (28, 12), (36, 12), (39, 13))),
            ('luz', e(35, 14, 42, 18)))
    topete(q, espetado)
    olhos(q, olho, piscando)
    focinho(q, boca, aberta)


def bola(q, x, y):
    dx, dy = q.dx, q.dy; q.dx = q.dy = 0
    q.parte([e(x, y, x + 12, y + 12)], 'bola', ('bola2', p((x + 3, y + 13), (x + 13, y + 3), (x + 13, y + 13))),
            ('lingua', *[o((x + i, y + j)) for i in range(2, 12, 3) for j in range(2, 12, 3)]), ('branco', l((x + 3, y + 3), (x + 4, y + 2))))
    q.dx, q.dy = dx, dy


def costas(q, n):
    rabo(q, n >= 2)
    for f in (lambda x: x, vira): q.parte(f([e(12, 50, 29, 70)]), 'pelo', ('sombra', *f([e(17, 55, 32, 74)])), ('luz', *f([l((15, 55), (14, 61))])))
    q.parte([p((24, 38), (39, 38), (44, 50), (44, 69), (19, 69), (19, 50))], 'pelo', ('sombra', p((30, 46), (33, 46), (35, 69), (28, 69))), ('luz', l((23, 48), (22, 58)), l((40, 50), (41, 58))),
            ('escuro', l((31, 50), (30, 55)), l((33, 57), (32, 63)), l((29, 61), (28, 65))))
    q.dy = 1 if n == 1 else 0
    q.parte([p((23, 41), (40, 41), (40, 46), (23, 46))], 'amarelo', ('vermelho', p((34, 41), (40, 41), (40, 46), (34, 46))))
    orelha(q, 0, 'caida'); orelha(q, 1, 'tras' if n == 3 else 'caida')
    q.parte([p((22, 12), (41, 12), (46, 17), (47, 27), (43, 37), (38, 42), (25, 42), (20, 37), (16, 27), (17, 17))], 'pelo',
            ('sombra', p((44, 15), (47, 27), (43, 37), (38, 42), (28, 42), (39, 36), (43, 28))), ('luz', e(19, 13, 29, 21)),
            ('escuro', p((29, 12), (34, 12), (33, 22), (31, 28), (30, 20))),
            ('creme', o((24, 12), (27, 13), (36, 12), (39, 13)), l((22, 34), (24, 38)), l((40, 34), (38, 38))))
    topete(q)


def desenhar(humor, n):
    q = Quadro()
    k = dict(piscando=n == 1, aberta=max(0, n - 1))
    if humor == 'entediada': costas(q, n); return q
    if humor == 'neutra':
        rabo(q); corpo(q); coleira(q); cabeca(q, **k)
    elif humor == 'falando':
        rabo(q); corpo(q, ('chao', 'aponta')); coleira(q); cabeca(q, orelhas=('caida', 'em_pe'), **k)
    elif humor == 'feliz':
        rabo(q, n % 2 == 0); corpo(q); coleira(q); k['aberta'] = max(1, k['aberta']); cabeca(q, 'feliz', **k)
    elif humor == 'euforica':
        q.dy = 1 if n % 2 else 0
        rabo(q, True); corpo(q, ('alto', 'alto'), sentada=False); coleira(q); k['aberta'] = max(1, k['aberta'])
        cabeca(q, 'arregalado', orelhas=('tras', 'tras'), espetado=True, **k)
        bola(q, 48, 1 + (n % 2) * 3)
    elif humor == 'brava':
        rabo(q, True); corpo(q, ('cintura', 'aponta')); coleira(q); cabeca(q, 'bravo', 'brava', ('tras', 'tras'), True, **k)
    elif humor == 'debochada':
        rabo(q); corpo(q, ('cintura', 'chao')); coleira(q); cabeca(q, 'lado', 'torta', ('caida', 'em_pe'), **k)
    return q


if __name__ == '__main__':
    for humor in ('neutra', 'falando', 'feliz', 'euforica', 'brava', 'debochada', 'entediada'):
        tira = np.concatenate([desenhar(humor, n).px for n in range(4)], axis=1)
        Image.fromarray(tira).save(os.path.join(SAIDA, f'{humor}.png'), optimize=True)
    rosto = Image.fromarray(desenhar('neutra', 0).px).crop((2, 0, 62, 60)).resize((180, 180), 0)
    icone = Image.new('RGB', (180, 180), '#ffe03a'); icone.paste(rosto, (0, 0), rosto)
    icone.save(os.path.join(SAIDA, 'icone.png'), optimize=True)
