#!/usr/bin/env python3
"""Shot plan of "A chuva de dinheiro" (single source). Run: python3 projeto/plan.py
Reads projeto/transcricao.json + projeto/blocos.json, writes projeto/shotlist.json, projeto/PLANO.md and
motor/src/videos/chuva/{shots.ts,timeline.ts,hud.ts}.
Every shot is anchored on a BLOCK of the script (line index) and a word of that block, so a new narration only needs a new
transcricao.json: the cuts move with the words."""
import json, re, os, math, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'motor', 'src', 'videos', 'chuva')
T = json.load(open(os.path.join(HERE, 'transcricao.json'), encoding='utf8'))
BL = json.load(open(os.path.join(HERE, 'blocos.json'), encoding='utf8'))
W = T['palavras']
DUR = T['duracao']
assert len(T['blocos']) == len(BL), ('blocks', len(T['blocos']), len(BL))
WB = {}
for i, w in enumerate(W):
    WB.setdefault(w['bloco'], []).append(i)
assert all(b in WB for b in range(len(BL))), 'block without words'

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', s)

def wi(b, w=0):
    """word index for (block, anchor): int = n-th word of the block, str = first word that starts with it,
    float = that fraction of the block"""
    ws = WB[b]
    if isinstance(w, str):
        for i in ws:
            if norm(W[i]['text']).startswith(norm(w)):
                return i
        print('  aviso: palavra %r nao achada no bloco %d, usando o meio' % (w, b))
        w = 0.5
    if isinstance(w, float):
        return ws[min(len(ws) - 1, int(w * len(ws)))]
    return ws[min(len(ws) - 1, w)]

def at(i):
    if i == 0:
        return 0.0
    return round(max(W[i - 1]['end'] - 0.04, W[i]['start'] - 0.14), 3)

# ------------------------------------------------------------------ DSL
SHOTS = []
CUR = None
STICKY = ('e', 'view', 'gaze', 'dir', 'a', 'pr', 'kneel', 'tear')
SPEAK = {'DAVI': 'dv', 'LÍVIA': 'lv', 'MÃE': 'cida', 'GARÇOM': 'garcom', 'PADEIRO': 'padeiro'}
EXTRA = lambda who: len(who) == 2 and who[0] == 'c' and who[1].isdigit()

def scene(set_, cast=None, **fx):
    """cast: who=(x, z, {opts}); fx given here persists for the whole scene"""
    global CUR
    CUR = {'set': set_, 'cast': {}, 'new': True, 'fx': fx}
    for who, c in (cast or {}).items():
        o = dict(c[2]) if len(c) > 2 else {}
        o.setdefault('e', 'neutral')
        CUR['cast'][who] = {'x': c[0], 'z': c[1], **o}

def D(**k):
    return dict(**k)

def S(b, w, sub, size='MS', az=0, el=3, fov=34, push=1.06, move=None, cut=False, fx=None, dur=0.7, lead=0.2, **chars):
    i = wi(b, w)
    st = CUR
    if cut:
        st['new'] = True
    people = {}
    for who, c in st['cast'].items():
        o = chars.pop(who, {})
        for k in STICKY:
            if k in o:
                c[k] = o[k]
        if 'fr' in o:
            c['x'], c['z'] = o['fr']
        x0, z0 = c['x'], c['z']
        x1, z1 = o.get('to', (x0, z0))
        p = {'p': [x0, 0, z0]}
        for k in STICKY:
            if c.get(k) not in (None, False):
                p[k] = c[k]
        if (x1, z1) != (x0, z0):
            p['to'] = [x1, 0, z1]
            p['d'] = o.get('d', 0.8)
        c['x'], c['z'] = x1, z1
        people[who] = p
    assert not chars, (b, w, 'unknown cast', list(chars))
    wide = size in ('WS', 'FS', 'EWS')
    if not wide:
        people = {k: v for k, v in people.items() if not EXTRA(k)}
    subs = [s.strip() for s in sub.split(',')]
    for s in subs:
        assert ':' in s or s in people, (b, w, s, list(people))
    new = st['new']
    st['new'] = False
    sid = 's%03d' % (len(SHOTS) + 1)
    take = sid if new else SHOTS[-1]['take']
    f = {**st['fx'], **(fx or {})}
    # framing: a face is never cut by the frame edge. A close / medium close-up of one person is a clean single.
    if len(subs) == 1 and subs[0] in people and len(people) > 1 and size in ('CU', 'MCU', 'MS'):
        f['solo'] = subs[0]
    if all(s.startswith('prop:') for s in subs):
        f['hide'] = True
    # whoever is in the picture is part of the framing (never a passer-by half out of the frame)
    if 'solo' not in f and 'hide' not in f and people and (len(subs) > 1 or ':' in subs[0]):
        subs = subs + [k for k in people if k not in subs and not EXTRA(k)]
    if SHOTS and (SHOTS[-1]['subject'] != subs or SHOTS[-1]['fx'].get('solo') != f.get('solo')):
        take = sid
    cam = {'size': size, 'az': az, 'el': el, 'fov': fov, 'push': push, 'move': move, 'dur': dur, 'lead': lead}
    SHOTS.append({'id': sid, 'take': take, 'set': st['set'], 'wi': i, 'b': b, 'start': at(i), 'subject': subs,
                  'people': people, 'cam': cam, 'fx': f})

def INS(b, w, name, upto=None, **fx):
    """insert illustration (own hard-cut take). upto = (block, word) where the drawing animation finishes"""
    i = wi(b, w)
    sid = 's%03d' % (len(SHOTS) + 1)
    f = dict(fx)
    f['ins'] = name
    end = wi(*upto) if upto else WB[b][-1]
    f['upto'] = round(W[end]['end'] * 30)
    SHOTS.append({'id': sid, 'take': sid, 'set': 'INS', 'wi': i, 'b': b, 'start': at(i), 'subject': ['set:INS'], 'people': {},
                  'cam': {'size': 'ECU', 'az': 0, 'el': 0, 'fov': 30, 'push': 1.05, 'move': None, 'dur': 0.7, 'lead': 0.2}, 'fx': f})
    if CUR:
        CUR['new'] = True

# ---------------- the counter: updated exactly on the "Restam ..." lines ----------------
HUD = []
MONEY = [None]
def COUNT(b):
    """the big counter insert for a "Restam R$ X. Restam N horas." line, plus the HUD events"""
    o = BL[b].get('original', BL[b]['texto'])
    money = int(re.search(r'R\$ ([\d.]+\d|\d)', o).group(1).replace('.', ''))
    t = re.search(r'(\d+) (horas?|segundos?)', o)
    ws = WB[b]
    marks = [i for i in ws if norm(W[i]['text']).startswith(('resta', 'sobr'))]
    assert len(marks) == 2, (b, o)
    t0, t1 = W[marks[0]]['start'], W[marks[1]]['start']
    HUD.append({'t': t0, 'money': money})
    HUD.append({'t': t1, 'time': int(t.group(1)), 'unit': t.group(2).upper()})
    prev = MONEY[0] if MONEY[0] is not None else 0
    MONEY[0] = money
    INS(b, 0, 'contador', upto=(b, len(ws) - 1), val=money, prev=prev, h=int(t.group(1)), unit=t.group(2).upper(),
        hat=round((t1 - at(ws[0])) * 30))

# =================================================================== the rain
Q = {'rain': 1.0, 'pile': 0.35}
scene('QUARTO', {'dv': (-0.15, -0.1, D(e='closed'))}, **Q)
S(0, 0, 'set:QUARTO', 'WS', -8, 5, push=1.1, dv=D(e='tired'))
S(0, 'próprio', 'dv', 'MCU', 10, 3, cut=True, dv=D(e='shock'))
S(0, 'chovendo', 'dv', 'FS', -6, 5, dv=D(e='surprised', a='cheer'))
S(1, 0, 'set:QUARTO', 'WS', 12, 9, push=1.08, cut=True, fx={'pile': 0.65}, dv=D(a='idle'))
S(1, 'sobre', 'set:QUARTO', 'WS', 0, 2, push=1.1, cut=True, fx={'pile': 0.8, 'counter': True}, dv=D(e='surprised'))
Q['pile'] = 0.8
CUR['fx']['pile'] = 0.8
COUNT(2)
S(3, 0, 'dv', 'MCU', -10, 2, cut=True, dv=D(e='grin', a='wave'))
S(3, 'chovendo', 'dv', 'MS', 8, 4, dv=D(e='shock', a='cheer'))
scene('QUARTO', {'dv': (-0.55, -0.1, D(e='grin')), 'cida': (2.1, -0.1, D(e='neutral'))}, rain=1.0, pile=0.9)
S(4, 0, 'set:QUARTO', 'FS', -6, 4, cida=D(to=(0.6, -0.1), a='walk', d=0.75), dv=D(a='point'))
S(4, 'sem', 'cida', 'MCU', -8, 2, cut=True, cida=D(a='idle', e='neutral'))
S(5, 0, 'cida', 'MCU', -14, 2, cida=D(e='smirk', a='shrug'), dv=D(a='idle', e='surprised'))
S(5, 'levanta', 'dv,cida', 'MS', 4, 3, cut=True, cida=D(a='point', e='angry'))
INS(6, 0, 'regra', upto=(6, 'destruir'))
INS(6, 'cada', 'apaga')
INS(7, 0, 'perde')
scene('BANCO', {'lv': (-0.25, -0.1, D(e='happy'))})
S(8, 0, 'set:BANCO', 'WS', -10, 4, push=1.08, lv=D(fr=(-1.6, -0.1), to=(-0.25, -0.1), a='walk', d=0.9))
S(8, 'também', 'lv', 'MCU', 10, 2, cut=True, lv=D(a='think', e='worried'))
scene('QUARTO', {'dv': (-0.45, -0.1, D(e='neutral')), 'cida': (0.5, -0.1, D(e='happy'))}, rain=0.8, pile=0.9)
S(9, 0, 'dv', 'MCU', 12, 2, dv=D(e='worried', a='think'))
INS(9, 'chaveiro', 'chaveiro')
S(10, 0, 'cida', 'MCU', -12, 2, cut=True, cida=D(e='smirk', a='point'))
S(10, 'ouviu', 'dv,cida', 'MS', 6, 3, cut=True, dv=D(e='happy', a='idle'))
scene('COZINHA', None, photo='ok')
S(11, 0, 'prop:geladeira', 'MS', -10, 4, push=1.12)
INS(11, 'mostrava', 'polaroid', state='ok', where='geladeira')
scene('COZINHA', {'dv': (-0.3, -0.1, D(e='neutral'))})
S(12, 0, 'dv', 'MS', 8, 3, dv=D(e='happy', a='hold', pr='caderno'))
INS(12, 'sabia', 'caderno', page='precos')
S(13, 0, 'dv', 'MCU', -10, 2, cut=True, dv=D(e='surprised', a='think', pr=None))
S(13, 'vou', 'dv', 'CU', 4, 1, push=1.12, cut=True, dv=D(e='smug'))

# =================================================================== the car
S(14, 0, 'dv', 'MS', 10, 4, cut=True, dv=D(e='smirk', a='hold', pr='celular'))
INS(14, 'comprou', 'celular')
scene('QUINTAL', None)
S(15, 0, 'set:QUINTAL', 'WS', -8, 6, push=1.06, fx={'drop': True})
S(15, 'esmagou', 'prop:carro', 'MS', 14, 8, push=1.12, cut=True)
scene('COZINHA', {'cida': (0.65, -0.3, D(e='happy'))}, photo='ok')
S(15, 'diante', 'cida', 'MS', -10, 3)
S(16, 0, 'cida', 'MCU', -12, 2, cut=True, cida=D(e='happy', a='wave'))
S(16, 1.0 / 2, 'cida', 'CU', -6, 1, cut=True, cida=D(e='worried', a='think'))
S(17, 0, 'cida', 'MCU', 10, 2, cut=True, cida=D(e='worried', a='think'))
INS(17, 'durante', 'apelido')
S(18, 0, 'cida', 'MCU', -8, 2, cut=True, cida=D(e='neutral', a='idle'))
scene('COZINHA', {'dv': (-0.6, -0.1, D(e='worried')), 'cida': (0.55, -0.2, D(e='neutral'))}, photo='ok')
S(19, 0, 'dv', 'MCU', 14, 2, dv=D(e='shock'))
S(20, 0, 'cida', 'MCU', -14, 2, cut=True, cida=D(e='neutral', a='shrug'))
COUNT(21)

# =================================================================== the building
scene('SALA', {'dv': (-0.4, -0.15, D(e='worried'))}, pile=1.0)
S(22, 0, 'set:SALA', 'WS', 10, 8, dv=D(a='think'))
S(22, 'gastar', 'dv', 'MCU', -10, 3, cut=True, dv=D(e='worried', a='headhands'))
scene('PREDIO', {'dv': (0.0, -0.1, D(e='grin'))})
S(23, 0, 'dv', 'FS', -8, 3, dv=D(fr=(-2.2, -0.1), to=(-0.2, -0.1), a='walk', d=1.0, view='side', dir=1))
scene('IMOB', {'dv': (-0.75, -0.1, D(e='grin')), 'corretor': (0.6, -0.3, D(e='neutral'))})
S(23, 'entrou', 'set:IMOB', 'FS', -6, 5, dv=D(fr=(-2.0, -0.1), to=(-0.75, -0.1), a='walk', d=0.9))
S(24, 0, 'dv', 'MCU', 14, 2, cut=True, dv=D(a='point', e='smirk'))
S(25, 0, 'corretor', 'MCU', -14, 2, cut=True, corretor=D(e='smug', a='shrug'))
S(25, 'mil', 'dv,corretor', 'MS', 4, 3, cut=True, dv=D(a='idle', e='neutral'))
S(26, 0, 'dv', 'MCU', 10, 1, cut=True, dv=D(e='smug', a='point'))
S(27, 0, 'corretor', 'MCU', -6, 2, cut=True, corretor=D(e='shock', a='hold', pr='celular'), dv=D(a='cross'))
S(27, 'serviu', 'dv,corretor', 'MS', -8, 5, cut=True, fx={'cake': True}, corretor=D(e='grin', a='offer', pr='bolo'), dv=D(e='happy', a='idle'))
scene('PREDIO', {'dv': (-1.9, -0.2, D(e='happy'))})
S(28, 0, 'set:PREDIO', 'WS', -10, -2, push=1.06, dv=D(a='cheer', e='grin'))
S(28, 'elevador', 'prop:predio', 'MS', 12, -4, push=1.18, cut=True)
S(28, 'antena', 'dv', 'MCU', 8, 0, cut=True, dv=D(e='proud', a='proud'))
scene('BANCO', {'lv': (0.15, -0.1, D(e='neutral'))})
S(29, 0, 'set:BANCO', 'FS', 10, 4, lv=D(a='think'))
S(29, 'esqueceu', 'lv', 'MCU', -10, 2, cut=True, lv=D(e='worried'))
INS(29, 'dia', 'conheceram')
COUNT(30)

# =================================================================== the watches and the bicycle
scene('JOALHERIA', {'dv': (-0.8, 0.0, D(e='smug')), 'joalheira': (0.85, -0.2, D(e='neutral'))}, jewel='relogios')
S(31, 0, 'set:JOALHERIA', 'FS', -8, 6, dv=D(a='point'), joalheira=D(e='surprised'))
S(31, 'coleção', 'prop:relogios', 'MS', 8, 12, push=1.14, cut=True)
S(31, 'oitenta', 'dv', 'MCU', 12, 2, cut=True, dv=D(e='proud', a='proud'))
scene('SALA', {'cida': (-0.85, -0.25, D(e='neutral'))})
S(32, 0, 'set:SALA', 'FS', -6, 5, cida=D(fr=(0.6, -0.25), to=(-0.85, -0.25), a='walk', d=0.85))
S(32, 'velha', 'prop:bicicleta', 'MS', 14, 8, push=1.12, cut=True)
S(33, 0, 'cida', 'MCU', 10, 2, cut=True, cida=D(a='think', e='happy'))
S(33, 'ensinou', 'cida', 'CU', -8, 1, push=1.1, cut=True, cida=D(e='worried'))
INS(34, 0, 'bicicleta')
COUNT(35)

# =================================================================== the yacht and the promise
scene('PORTO', {'dv': (-1.0, 0.0, D(e='grin'))})
S(36, 0, 'set:PORTO', 'WS', -8, 4, push=1.08, dv=D(a='point'))
S(36, 'iate', 'prop:iate', 'MS', 10, 2, push=1.14, cut=True)
S(36, 'duzentos', 'dv', 'MCU', 12, 2, cut=True, dv=D(e='proud', a='cheer'))
S(37, 0, 'dv', 'MS', -8, 3, cut=True, dv=D(e='surprised', a='hold', pr='celular'))
scene('BANCO', {'lv': (0.0, -0.1, D(e='worried', a='hold', pr='celular'))})
S(38, 0, 'lv', 'MCU', -10, 2)
S(38, 'sinto', 'lv', 'MS', 8, 3, cut=True, lv=D(e='sad'))
scene('PORTO', {'dv': (-0.4, 0.0, D(e='sad', a='hold', pr='celular'))})
S(39, 0, 'dv', 'MCU', 12, 2)
INS(39, 'nunca', 'promessa')
scene('BANCO', {'lv': (0.0, -0.1, D(e='worried', a='hold', pr='celular'))})
S(40, 0, 'lv', 'CU', -12, 1, push=1.1)
COUNT(41)

# =================================================================== the notebook and the party
scene('NOITE', {'dv': (0.25, -0.6, D(e='sad', a='hold', pr='caderno'))}, pile=0.5)
S(42, 0, 'set:NOITE', 'FS', -8, 5)
INS(42, 'caderninho', 'caderno', page='lista', upto=(43, 'promessa'))
S(44, 0, 'dv', 'MCU', -10, 2, cut=True, dv=D(e='sad', a='think', pr=None))
S(44, 'minha', 'dv', 'CU', 6, 0, push=1.14, cut=True, dv=D(e='worried', tear=True))
scene('SALA', {'cida': (0.2, -0.3, D(e='happy'))})
S(45, 0, 'set:SALA', 'FS', 8, 4, cida=D(a='idle'))
scene('NOITE', {'dv': (0.25, -0.6, D(e='angry'))}, pile=0.5)
S(45, 'então', 'dv', 'MCU', 10, 1, push=1.1)
scene('REST', {'dv': (-0.55, -0.05, D(e='neutral')), 'garcom': (0.7, -0.2, D(e='happy')), 'c1': (-1.5, -1.35, D(e='grin', a='cheer')), 'c2': (1.5, -1.35, D(e='happy', a='wave'))})
S(46, 0, 'set:REST', 'WS', -8, 6, push=1.1, dv=D(a='idle'), garcom=D(a='wave'))
S(46, 'sessenta', 'dv,garcom', 'MS', 8, 3, cut=True, dv=D(e='sad'))
S(47, 0, 'garcom', 'MCU', -12, 2, cut=True, garcom=D(e='grin', a='present'))
S(48, 0, 'dv', 'MCU', 12, 2, cut=True, dv=D(e='sad', a='shrug'))
S(49, 0, 'set:REST', 'WS', 6, 2, cut=True, fx={'rise': True}, dv=D(a='slump'), garcom=D(a='idle', e='neutral'))
scene('SALA', {'cida': (0.35, -0.3, D(e='worried', a='think'))})
S(49, 'dona', 'cida', 'MCU', -8, 2)
INS(49, 'foto', 'polaroid', state='formatura', where='mesa')
S(49, 'não', 'cida', 'CU', 8, 1, cut=True, cida=D(e='surprised'))
COUNT(50)

# =================================================================== jewels, the theatre
scene('JOALHERIA', {'dv': (-0.8, 0.0, D(e='neutral')), 'joalheira': (0.85, -0.2, D(e='happy'))}, jewel='joias')
S(51, 0, 'set:JOALHERIA', 'FS', 8, 6, joalheira=D(a='present'))
S(51, 'diamantes', 'prop:relogios', 'MS', -6, 14, push=1.18, cut=True)
S(51, 'noventa', 'dv', 'MCU', 10, 2, cut=True, dv=D(e='sad'))
scene('BANCO', {'lv': (-0.2, -0.1, D(e='worried'))})
S(52, 0, 'lv', 'MCU', -10, 2, lv=D(a='think'))
INS(52, 'primeira', 'onibus')
COUNT(53)
scene('TEATRO', {'dv': (-1.0, -0.05, D(e='proud'))})
S(54, 0, 'set:TEATRO', 'WS', -8, 5, push=1.1, dv=D(a='present'))
S(54, 'piano', 'prop:piano', 'MS', 10, 10, push=1.14, cut=True)
S(54, 'quarenta', 'dv', 'MCU', 12, 2, cut=True, dv=D(e='happy', a='idle'))
scene('TEATRO', {'dv': (-1.2, -0.05, D(e='neutral')), 'cida': (-0.25, -0.35, D(e='neutral'))})
S(55, 0, 'set:TEATRO', 'FS', -10, 4, cida=D(fr=(-0.75, -0.3), to=(-0.1, -0.35), a='walk', d=0.5))
S(55, 'cantarolar', 'cida', 'MCU', -10, 2, cut=True, cida=D(a='idle', e='closed'))
INS(55, 'canção', 'cancao', upto=(56, 'canção'))
S(56, 'pra', 'cida', 'MCU', -14, 2, cut=True, cida=D(e='sad', a='think'))
S(57, 0, 'dv', 'MCU', 14, 2, cut=True, dv=D(e='sad'))
S(58, 0, 'cida', 'CU', -8, 1, cut=True, cida=D(e='worried', a='idle'))
COUNT(59)

# =================================================================== trust
scene('SALA', {'dv': (-0.55, -0.1, D(e='worried')), 'lv': (2.0, -0.6, D(e='neutral'))}, pile=0.4, door='open')
S(60, 0, 'dv', 'MCU', -6, 3, dv=D(a='think'))
S(60, 'lívia', 'set:SALA', 'FS', 6, 4, cut=True, lv=D(to=(0.65, -0.15), a='walk', d=0.55), dv=D(a='idle'))
S(60, 'cara', 'dv', 'CU', 10, 1, cut=True, lv=D(a='idle', e='worried'), dv=D(e='shock'))
CUR['fx']['door'] = None
S(61, 0, 'lv', 'MCU', -14, 2, cut=True, lv=D(e='angry', a='point'))
S(62, 0, 'dv', 'MCU', 14, 2, cut=True, dv=D(e='sad', a='shrug'))
S(62, 'parar', 'dv,lv', 'MS', -6, 3, cut=True, dv=D(e='worried'), lv=D(a='idle', e='worried'))
S(63, 0, 'lv', 'MCU', -10, 2, cut=True, lv=D(e='angry', a='cross'))
scene('HANGAR', {'dv': (-0.65, -0.05, D(e='grin')), 'lv': (0.6, -0.05, D(e='neutral'))})
S(64, 0, 'set:HANGAR', 'WS', -8, 4, push=1.08, dv=D(a='present'), lv=D(a='cross'))
S(64, 'avião', 'prop:jato', 'MS', 10, 2, push=1.14, cut=True)
S(64, 'cento', 'dv,lv', 'MS', 4, 2, cut=True, dv=D(e='happy', a='present'), lv=D(e='surprised', a='idle'))
S(65, 0, 'lv', 'MCU', -12, 2, cut=True, lv=D(e='worried', a='think'))
S(65, 'confiava', 'lv', 'CU', -6, 1, push=1.12, cut=True, lv=D(e='neutral', a='idle'))
S(66, 0, 'lv', 'MCU', -16, 2, cut=True, lv=D(e='sad', a='cross'))
S(66, 'acreditei', 'dv', 'CU', 12, 1, cut=True, dv=D(e='shock', a='idle'))
scene('SALA', {'dv': (-0.75, -0.2, D(e='sad')), 'lv': (0.6, -0.15, D(e='sad'))}, key=True)
S(67, 0, 'dv,lv', 'MS', 4, 6, lv=D(a='reach'))
S(67, 'foi', 'set:SALA', 'FS', -6, 4, cut=True, fx={'door': 'opening'}, lv=D(to=(2.1, -0.9), a='walk', d=0.95, view='side', dir=1))
COUNT(68)

# =================================================================== schools and the portrait
scene('ESCOLA', {'dv': (-0.55, 0.15, D(e='neutral')), 'vendedor': (0.65, 0.05, D(e='happy'))})
S(69, 0, 'set:ESCOLA', 'WS', -8, 5, push=1.1, vendedor=D(a='present'))
S(69, 'comprou', 'prop:carga', 'MS', 10, 10, push=1.14, cut=True)
S(69, 'noventa', 'dv,vendedor', 'MS', 6, 3, cut=True, dv=D(a='point', e='happy'))
S(70, 0, 'vendedor', 'MCU', -14, 2, cut=True, vendedor=D(a='hold', pr='contrato', e='neutral'))
S(71, 0, 'dv', 'MCU', 14, 2, cut=True, dv=D(e='neutral', a='idle'))
S(71, 'pelo', 'dv', 'CU', 8, 1, push=1.12, cut=True, dv=D(e='sad'))
scene('SALA', {'dv': (-0.75, -0.1, D(e='neutral')), 'cida': (0.5, -0.2, D(e='happy', a='hold', pr='foto'))})
S(72, 0, 'set:SALA', 'FS', -8, 4, dv=D(fr=(-2.0, -0.1), to=(-0.75, -0.1), a='walk', d=0.6))
INS(72, 'retrato', 'retrato')
S(73, 0, 'cida', 'MCU', -12, 2, cut=True, cida=D(e='happy'), dv=D(a='idle'))
S(73, 'é', 'dv', 'CU', 10, 1, cut=True, dv=D(e='sad', tear=True))
COUNT(74)

# =================================================================== the polaroid
scene('SALA', {'dv': (-0.5, -0.1, D(e='sad')), 'lv': (2.0, -0.6, D(e='neutral'))})
S(75, 0, 'dv', 'FS', -8, 5, dv=D(a='slump', kneel=True, e='closed', tear=False))
S(75, 'então', 'set:SALA', 'FS', 8, 4, cut=True, fx={'door': 'opening'}, dv=D(e='sad'))
S(75, 'era', 'lv', 'MS', -10, 3, cut=True, fx={'door': 'open'}, lv=D(to=(0.75, -0.2), a='walk', d=0.8, e='worried'))
INS(76, 0, 'polaroid', state='almost', where='mesa')
scene('COZINHA', {'lv': (0.5, -0.2, D(e='surprised', a='hold', pr='foto'))}, photo='almost')
S(77, 0, 'lv', 'MCU', -12, 2)
INS(78, 0, 'polaroid', state='almost', where='mesa', finger=True, upto=(78, 'dentro'))
INS(78, 'risada', 'onibus', upto=(78, 'quebrado'))
S(79, 0, 'lv', 'MCU', -8, 2, cut=True, lv=D(e='surprised', a='hold'))
S(79, 'estão', 'lv', 'CU', 10, 1, push=1.1, cut=True, lv=D(e='happy', a='idle', pr=None))
INS(80, 0, 'polaroid', state='filling', where='mesa', upto=(80, 'cheia'))
INS(80, 'cada', 'dentro')
COUNT(81)
INS(82, 0, 'polaroid', state='filling', where='mesa', coin=True, upto=(82, 'polaroid'))
INS(82, 'voz', 'vozjovem')

# =================================================================== the flashback
scene('ANTIGO', {'cidaj': (0.0, -0.1, D(e='shock', a='hold', pr='bebe'))}, rain=1.0, pile=0.8, nohud=True)
S(83, 0, 'set:ANTIGO', 'WS', -8, 5, push=1.12)
S(83, 'bebê', 'cidaj', 'MCU', 10, 2, cut=True)
S(83, 'gritando', 'cidaj', 'MS', -10, 3, cut=True, cidaj=D(e='rage'))
S(84, 0, 'cidaj', 'MCU', -6, 2, cut=True, cidaj=D(e='worried'))
S(84, 'gastou', 'set:ANTIGO', 'FS', 10, 6, cut=True, fx={'rain': 0.25, 'pile': 0.2}, cidaj=D(e='tired'))
INS(84, 'perdeu', 'pai')
INS(85, 0, 'fura')
scene('QUARTO', {'cida': (0.0, -0.1, D(e='worried'))}, rain=1.0, pile=0.9)
S(86, 0, 'set:QUARTO', 'FS', -6, 4, cida=D(fr=(1.7, -0.1), to=(-0.2, -0.1), a='walk', d=0.95, view='side', dir=-1))
S(86, 'alguma', 'cida', 'MCU', 8, 2, cut=True, cida=D(a='idle', view=None, dir=None, e='worried'))
INS(87, 0, 'dentro')
scene('COZINHA', {'dv': (-0.55, -0.1, D(e='neutral')), 'lv': (0.5, -0.15, D(e='neutral'))}, photo='filling')
S(88, 0, 'lv', 'MCU', -12, 2, lv=D(e='sad'))
S(88, 'estou', 'dv,lv', 'MS', 6, 3, cut=True, lv=D(e='happy'), dv=D(e='happy'))

# =================================================================== the bakery block
scene('PADRUA', {'dv': (-1.25, 0.1, D(e='neutral')), 'lv': (-0.4, 0.15, D(e='neutral')), 'padeiro': (0.85, -0.85, D(e='tired'))})
S(89, 0, 'set:PADRUA', 'WS', -8, 4, push=1.08, dv=D(fr=(-2.9, 0.1), to=(-1.25, 0.1), a='walk', d=0.55), lv=D(fr=(-2.1, 0.15), to=(-0.4, 0.15), a='walk', d=0.55))
S(89, 'dono', 'padeiro', 'MS', -8, 2, cut=True, padeiro=D(e='tired'), dv=D(a='idle'), lv=D(a='idle'))
S(90, 0, 'padeiro', 'MCU', -12, 2, cut=True, padeiro=D(e='surprised', a='shrug'))
S(91, 0, 'dv,padeiro', 'MS', 6, 3, cut=True, dv=D(e='happy', a='offer', pr='celular'), padeiro=D(a='idle', e='shock'))
S(91, 'quarteirão', 'prop:padaria', 'MS', -6, 0, push=1.12, cut=True)
S(92, 0, 'lv', 'MCU', -10, 2, cut=True, lv=D(e='wink'))
S(93, 0, 'lv', 'MCU', -14, 2, lv=D(e='worried', a='think'))
S(94, 0, 'dv', 'CU', 8, 1, push=1.16, cut=True, dv=D(e='shock', a='idle', pr=None))
S(94, 'pareceu', 'dv,lv', 'MS', 0, 4, cut=True, dv=D(e='sad'), lv=D(e='neutral', a='idle'))
COUNT(95)

# =================================================================== the collection, the coffee, the street party
scene('GARAGEM', {'dv': (0.0, 0.0, D(e='neutral'))})
S(96, 0, 'set:GARAGEM', 'WS', -8, 6, push=1.08, dv=D(a='present'))
S(96, 'carros', 'prop:carros', 'MS', 12, 8, push=1.12, cut=True)
S(96, 'quarenta', 'dv', 'MCU', 10, 2, cut=True, dv=D(e='tired', a='idle'))
scene('COZINHA', {'dv': (-0.7, -0.1, D(e='sad')), 'cida': (0.55, -0.2, D(e='happy'))}, photo='almost')
S(97, 0, 'cida', 'MS', -8, 3, cida=D(a='think'))
S(97, 'puxou', 'dv,cida', 'MS', 6, 5, cut=True, cida=D(a='reach'))
S(98, 0, 'cida', 'MCU', -14, 2, cut=True, cida=D(e='happy', a='hold', pr='xicara'))
S(99, 0, 'dv', 'CU', 12, 1, cut=True, dv=D(e='sad'))
S(99, 'estranho', 'cida', 'MCU', -8, 2, cut=True, cida=D(e='happy'))
S(100, 0, 'dv', 'MCU', 14, 2, cut=True, dv=D(e='fake'))
COUNT(101)
scene('FESTA', {'dv': (0.0, 0.25, D(e='neutral')), 'c1': (-1.45, -0.9, D(e='grin', a='cheer')), 'c2': (-0.85, -1.5, D(e='happy', a='wave')), 'c3': (0.9, -1.4, D(e='grin', a='cheer')), 'c7': (1.5, -0.8, D(e='happy', a='wave'))})
S(102, 0, 'set:FESTA', 'WS', -8, 6, push=1.12, dv=D(a='hold', pr='celular'))
S(102, 'jantar', 'dv', 'MCU', 10, 2, cut=True, dv=D(e='tired'))
S(102, 'rua', 'set:FESTA', 'WS', 12, 10, push=1.08, cut=True, dv=D(a='present', e='happy'))
S(102, 'trinta', 'set:FESTA', 'FS', -6, 3, cut=True, dv=D(a='idle', pr=None))
INS(103, 0, 'polaroid', state='white', where='geladeira')
COUNT(104)

# =================================================================== the exact price
scene('LOJA', {'dv': (-0.6, -0.05, D(e='worried')), 'motoqueiro': (0.35, -0.3, D(e='happy'))})
S(105, 0, 'dv', 'MCU', -8, 2, dv=D(a='think'))
S(105, 'nada', 'set:LOJA', 'FS', 6, 6, cut=True, dv=D(a='headhands'))
S(106, 0, 'motoqueiro', 'MCU', -12, 2, cut=True, motoqueiro=D(a='present', e='grin'))
S(107, 0, 'dv', 'MCU', 14, 2, cut=True, dv=D(e='shock', a='flail'))
S(107, 'vão', 'dv,motoqueiro', 'MS', 0, 3, cut=True, motoqueiro=D(e='surprised', a='idle'))
S(108, 0, 'dv', 'MCU', 8, 2, cut=True, dv=D(e='neutral', a='hold', pr='caderno'))
INS(108, 'letras', 'caderno', page='capa')
INS(109, 0, 'caderno', page='precos', upto=(109, 'sonho'))
INS(109, 'canto', 'caderno', page='forno')
scene('PADARIA', {'padeiro': (0.3, -0.05, D(e='happy'))})
S(110, 0, 'set:PADARIA', 'FS', -8, 5, padeiro=D(a='present'))
S(110, 'forno', 'prop:forno', 'MS', -10, 6, push=1.14, cut=True)
scene('PADARIA', {'dv': (-0.55, 0.15, D(e='neutral')), 'padeiro': (0.75, 0.0, D(e='neutral'))})
S(111, 0, 'dv', 'MCU', 14, 2, dv=D(e='happy'))
S(112, 0, 'padeiro', 'MCU', -14, 2, cut=True, padeiro=D(e='shock'))
S(112, 'menino', 'padeiro', 'CU', -8, 1, push=1.1, cut=True, padeiro=D(e='surprised'))
S(113, 0, 'dv', 'CU', 10, 1, cut=True, dv=D(e='happy'))
S(114, 0, 'dv,padeiro', 'MS', 4, 3, cut=True, dv=D(a='offer', pr='celular'), padeiro=D(e='happy'))
S(114, 'forno', 'prop:forno', 'MS', -6, 8, push=1.1, cut=True)
S(114, 'faltava', 'prop:baleiro', 'MS', 4, 8, push=1.1, cut=True)
INS(114, 'bala', 'bala')
scene('PADARIA', {'dv': (-1.15, 0.2, D(e='neutral')), 'cida': (1.7, 0.2, D(e='worried')), 'padeiro': (1.05, -0.35, D(e='neutral'))})
S(115, 0, 'set:PADARIA', 'FS', -6, 4, cida=D(to=(-0.05, 0.25), a='walk', d=0.6))
S(115, 'ficou', 'dv,cida', 'MS', 6, 3, cut=True, cida=D(a='idle', e='worried'), dv=D(e='sad'))
S(116, 0, 'cida', 'MCU', -12, 2, cut=True, cida=D(e='angry'))
S(116, 'chamando', 'dv', 'CU', 10, 1, cut=True, dv=D(e='worried'))
scene('PADARIA', {'dv': (-1.15, 0.2, D(e='sad')), 'cida': (-0.05, 0.25, D(e='worried')), 'lv': (1.05, 0.25, D(e='neutral'))})
S(117, 0, 'lv', 'MS', -10, 3, lv=D(a='present', pr='foto', e='happy'))
INS(117, 'meio', 'polaroid', state='hug', where='mesa')
S(118, 0, 'cida', 'MCU', -8, 2, cut=True, cida=D(e='surprised'))
INS(118, 'depois', 'chaveiro')
S(119, 0, 'cida', 'MCU', -12, 2, cut=True, cida=D(e='surprised'))
S(119, 'daria', 'cida', 'CU', -6, 1, push=1.12, cut=True, cida=D(e='happy', tear=True))
COUNT(120)
S(121, 0, 'dv', 'MCU', 14, 2, cut=True, dv=D(e='happy'))
S(121, 'aquela', 'prop:baleiro', 'MS', -4, 8, push=1.14, cut=True)
INS(122, 0, 'bala', upto=(122, 'infância'))
S(122, 'dona', 'dv,cida', 'MS', 0, 4, cut=True, dv=D(a='reach', e='happy'), cida=D(a='reach', e='happy'))
scene('PADARIA', {'padeiro': (-1.35, -0.95, D(e='happy'))})
S(122, 'padeiro', 'set:PADARIA', 'FS', -10, 8, push=1.1, fx={'press': True}, padeiro=D(a='reach'))
COUNT(123)
INS(124, 0, 'explode', upto=(124, 'salva'))

# =================================================================== home
scene('SALA', {'dv': (-0.75, -0.1, D(e='closed')), 'cida': (0.2, -0.2, D(e='happy')), 'lv': (1.1, -0.15, D(e='happy'))}, nohud=True)
S(125, 0, 'set:SALA', 'WS', -8, 6, push=1.08, fx={'lastnote': [-0.15, 2.55, 0.15]}, dv=D(a='slouch', e='neutral'))
S(125, 'dessa', 'cida', 'MCU', -8, 2, cut=True, cida=D(e='happy', gaze=(0.0, 3.4, 1.0), a='idle'))
S(126, 0, 'cida', 'MCU', -12, 2, cida=D(gaze=(-0.75, 1.0, 0.0), a='present'))
S(126, 'chuva', 'dv,cida', 'MS', 4, 3, cut=True, dv=D(e='happy', a='idle'), cida=D(gaze=None))
S(127, 0, 'dv', 'MCU', 14, 2, cut=True, dv=D(e='surprised'))
S(128, 0, 'cida', 'CU', -10, 1, cut=True, cida=D(e='happy', a='idle', tear=True))
S(129, 0, 'lv', 'MCU', -10, 2, cut=True, lv=D(e='happy'))
S(129, 'confio', 'set:SALA', 'FS', 6, 4, push=1.1, cut=True, dv=D(e='happy'), lv=D(e='grin'))
INS(130, 0, 'inscreva')
INS(131, 0, 'escolha')

# ---------------- pacing: long 3D shots get a second angle on a word boundary ----------------
SHOTS.sort(key=lambda s: (s['start']))
extra = []
for k, s in enumerate(SHOTS):
    end = SHOTS[k + 1]['start'] if k + 1 < len(SHOTS) else DUR
    if s['set'] == 'INS' or end - s['start'] < 3.6 or any('to' in p for p in s['people'].values()) or s['fx'].get('drop') or s['fx'].get('press'):
        continue
    nxt = SHOTS[k + 1]['wi'] if k + 1 < len(SHOTS) else len(W)
    mid = s['start'] + (end - s['start']) * 0.52
    cand = [i for i in range(s['wi'] + 1, nxt) if s['start'] + 1.4 < at(i) < end - 1.2]
    if not cand:
        continue
    i = min(cand, key=lambda i: abs(at(i) - mid) - (0.6 if W[i - 1]['text'][-1] in '.,?!:' else 0))
    n = json.loads(json.dumps(s))
    n['id'] = s['id'] + 'b'
    n['wi'], n['start'], n['b'] = i, at(i), W[i]['bloco']
    ppl = [p for p in n['people'] if not EXTRA(p)]
    az = s['cam']['az']
    if len(ppl) >= 1 and (s['subject'][0].startswith(('set:', 'prop:'))):
        if s['fx'].get('hide') or s['cam']['size'] == 'WS' and s['fx'].get('counter'):
            n['cam'].update(size='MS', az=-az or 8, push=1.12)
            n['take'] = n['id']
        else:
            who = ppl[k % len(ppl)]
            n['subject'], n['take'] = [who], n['id']
            n['cam'].update(size='MCU', az=-az or 10, el=2, push=1.08)
            n['fx'].pop('hide', None)
            n['fx']['solo'] = who
            n['people'] = {p: v for p, v in n['people'].items() if not EXTRA(p)}
    elif len(s['subject']) == 1 and s['subject'][0] in ppl:
        n['take'] = n['id']
        n['cam'].update(size='CU' if s['cam']['size'] == 'MCU' else 'MCU', az=-az * 0.6, push=1.1)
        if len(ppl) > 1:
            n['fx']['solo'] = s['subject'][0]
    else:
        n['cam'].update(az=-az, push=1.12, move='arc')
    extra.append(n)
SHOTS = sorted(SHOTS + extra, key=lambda s: s['start'])
# merge shots shorter than 0.7 s into the previous one
kept = []
for s in SHOTS:
    if kept and s['start'] - kept[-1]['start'] < 0.7:
        print('  merged', kept[-1]['id'], s['id'])
        kept[-1] = {**s, 'start': kept[-1]['start']}
        continue
    kept.append(s)
SHOTS = kept
seen = set()
for k, s in enumerate(SHOTS):
    if s['take'] != s['id'] and (k == 0 or s['take'] != SHOTS[k - 1]['take']):
        old = s['take']
        for t in SHOTS[k:]:
            if t['take'] != old:
                break
            t['take'] = s['id']

# ---------------- captions: 1-3 words; money / number lines use the digit form of the script ----------------
# two spoken prices are written out in the script too: show them as digits
SHOW = {106: 'Faço essa moto por R$ 49.900.', 111: 'R$ 49.999.'}
import difflib
UNITS = []   # (text, start, end, block, number?)
for b in range(len(BL)):
    ws = [W[i] for i in WB[b]]
    orig = re.sub(r'R\$ ', 'R$_', SHOW.get(b, BL[b].get('original', BL[b]['texto']))).split()
    orig = [t.replace('_', ' ') for t in orig]
    sm = difflib.SequenceMatcher(None, [norm(w['text']) for w in ws], [norm(t) or t for t in orig], autojunk=False)
    ops = sm.get_opcodes()
    local = []
    for tag, i1, i2, j1, j2 in ops:
        if tag == 'equal':
            local += [[orig[j1 + k], ws[i1 + k]['start'], ws[i1 + k]['end'], b, False] for k in range(i2 - i1)]
        else:
            assert i2 > i1 and j2 > j1, (b, tag, [w['text'] for w in ws[i1:i2]], orig[j1:j2])
            local.append([' '.join(orig[j1:j2]), ws[i1]['start'], ws[i2 - 1]['end'], b, True])
    out = []
    for u in local:
        if out and out[-1][4] and norm(u[0]) in ('horas', 'hora', 'segundos', 'anos', 'reais') and out[-1][0][-1] not in '.?!,:':
            out[-1] = [out[-1][0] + ' ' + u[0], out[-1][1], u[2], b, True]
        else:
            out.append(u)
    UNITS += out
caps = []
i = 0
while i < len(UNITS):
    j = i
    while not UNITS[i][4] and j + 1 < len(UNITS) and j - i < 2:
        a, n = UNITS[j], UNITS[j + 1]
        if a[0][-1] in '.?!:,' or n[3] != a[3] or n[4] or n[1] - a[2] > 0.3 or len(' '.join(u[0] for u in UNITS[i:j + 2])) > 20:
            break
        j += 1
    caps.append([round(UNITS[i][1], 3), round(UNITS[j][2], 3), ' '.join(u[0] for u in UNITS[i:j + 1])])
    i = j + 1

# ---------------- emit ----------------
total = math.ceil(DUR * 30)
spk = [w['voz'] for w in W]
words = [[w['text'], w['start'], w['end']] for w in W]
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
ss = {s['id']: round(s['start'] * 30) for s in SHOTS}
open(os.path.join(OUT, 'timeline.ts'), 'w', encoding='utf8').write(
    '// GENERATED by projeto/plan.py from the real narration (identity timeline).\nexport const FPS = 30;\n'
    f'export const OLD_TOTAL = {total};\nexport const WORDS: [string, number, number][] = {J(words)};\n'
    f'export const CAPS: [number, number, string][] = {J(caps)};\nexport const SHOT_START: Record<string, number> = {J(ss)};\n'
    f'export const SHOT_REAL: Record<string, number> = {J({s["id"]: s["start"] for s in SHOTS})};\n'
    f'export const WORDS_REAL = WORDS;\nexport const END_REAL = {DUR};\nexport const VOICE_END = {DUR};\n'
    f'export const WARP: [number, number][] = [[0, 0], [{DUR}, {DUR}]];\nexport const warp = (t: number) => t;\n'
    f'/** speaker of every word (script) */\nexport const SPEAKER: string[] = {J(spk)};\n')
open(os.path.join(OUT, 'shots.ts'), 'w', encoding='utf8').write(
    '// GENERATED by projeto/plan.py - do not edit here.\n'
    'export type P = {p: number[]; to?: number[]; d?: number; after?: number; e: string; a?: string; pr?: string; view?: string; dir?: number; gaze?: any; kneel?: boolean; tear?: boolean};\n'
    'export type Shot = {id: string; take: string; set: string; wi: number; b: number; start: number; subject: string[]; people: Record<string, P>;\n'
    '  cam: {size: string; az: number; el: number; fov: number; push: number; move: string | null; dur: number; lead: number}; fx: any};\n'
    f'export const SHOTS = {J(SHOTS)} as unknown as Shot[];\n')
open(os.path.join(OUT, 'hud.ts'), 'w', encoding='utf8').write(
    '// GENERATED by projeto/plan.py: the counter changes on the "Restam ..." lines.\n'
    f'export const HUD: {{t: number; money?: number; time?: number; unit?: string}}[] = {J(HUD)};\n')
sl = []
for k, s in enumerate(SHOTS):
    end = SHOTS[k + 1]['start'] if k + 1 < len(SHOTS) else DUR
    wj = SHOTS[k + 1]['wi'] if k + 1 < len(SHOTS) else len(W)
    sl.append({'id': s['id'], 'take': s['take'], 'block': s['b'], 'start': s['start'], 'end': round(end, 3), 'set': s['set'], 'subject': s['subject'],
               'size': s['cam']['size'], 'move': s['cam']['move'] or 'cut', 'insert': s['fx'].get('ins'), 'characters': sorted(s['people']),
               'words': ' '.join(w['text'] for w in W[s['wi']:wj]), 'speaker': spk[s['wi']]})
json.dump(sl, open(os.path.join(HERE, 'shotlist.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
lens = [x['end'] - x['start'] for x in sl]
md = ['# Plano de planos', '', f'{len(sl)} planos, {len({s["take"] for s in sl})} takes, {DUR} s, media {DUR/len(sl):.2f} s por plano (min {min(lens):.2f}, max {max(lens):.2f}). Total: {total} quadros.', '',
      '| id | bloco | inicio | dur | cenario | plano | assunto | fala |', '|---|---|---|---|---|---|---|---|']
for x in sl:
    md.append(f"| {x['id']} | {x['block']} | {x['start']:.2f} | {x['end']-x['start']:.2f} | {x['set']} | {x['size']} | {x['insert'] or ', '.join(x['subject'])} | {x['words']} |")
open(os.path.join(HERE, 'PLANO.md'), 'w', encoding='utf8').write('\n'.join(md) + '\n')
print(len(sl), 'shots', len({s['take'] for s in sl}), 'takes', total, 'frames; mean %.2f min %.2f max %.2f' % (sum(lens) / len(lens), min(lens), max(lens)))
print('money captions:', [c[2] for c in caps if any(ch.isdigit() for ch in c[2])])
