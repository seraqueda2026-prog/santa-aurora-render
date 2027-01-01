#!/usr/bin/env python3
"""Shot plan of "O cartorio" (single source). Run: python3 projeto/plan.py
Reads projeto/transcricao.json + projeto/roteiro.txt, writes projeto/shotlist.json, projeto/PLANO.md,
motor/src/videos/cartorio/{shots.ts,timeline.ts}. Shots are anchored to WORD INDICES of the transcription."""
import json, re, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'motor', 'src', 'videos', 'cartorio')
T = json.load(open(os.path.join(HERE, 'transcricao.json')))
W = T['palavras']
DUR = T['duracao']

# ---------------- speaker of each word (from the script) ----------------
spk = []
for line in open(os.path.join(HERE, 'roteiro.txt'), encoding='utf8').read().split('\n'):
    if not line.strip():
        continue
    m = re.match(r'^([A-ZÍÁÉÓÚÇÃÕÂÊÔ]+):\s*(.*)$', line)
    who, text = (m.group(1), m.group(2)) if m else ('NARRADOR', line)
    spk += [who] * len(text.split())
norm = lambda s: re.sub(r'[^a-zà-ú0-9]', '', s.lower())
assert abs(len(spk) - len(W)) <= 2, (len(spk), len(W))
spk += ['NARRADOR'] * (len(W) - len(spk))

def at(i):   # cut time for a shot that starts on word i
    if i == 0:
        return 0.0
    return round(max(W[i - 1]['end'] - 0.04, W[i]['start'] - 0.12), 3)

# ---------------- DSL ----------------
DROP = set([2, 59, 137, 172, 198, 228, 234, 324, 355, 376, 394, 487, 494, 570, 705, 740, 756, 764, 797, 803, 832, 851, 871, 882, 934, 949, 964, 1000, 1110, 1133, 1167, 1175, 1179, 1213, 1288])   # beats folded into the previous shot (keeps the mean near 2.4 s)
SHOTS = []
CUR = None   # current scene: {set, tod, cast: {who: state}, bg, newtake}

def scene(set_, tod='day', cast=None, bg=None):
    global CUR
    CUR = {'set': set_, 'tod': tod, 'cast': {}, 'bg': bg or [], 'new': True}
    for w, c in (cast or {}).items():
        x, z = c[0], c[1]
        o = dict(c[2]) if len(c) > 2 else {}
        CUR['cast'][w] = {'x': x, 'z': z, 'floor': o.pop('floor', 0), 'e': o.pop('e', 'neutral'), **o}

def S(i, sub, size='MCU', az=0, el=4, fov=36, push=1.06, move=None, cut=False, fx=None, dur=0.7, lead=0.25, **chars):
    """one shot. chars: who=dict(a=act, e=expr, pr=prop, to=(x,z), fr=(x,z), tofloor=y, view=.., d=move fraction, taps=[word idx])"""
    sid = 's%03d' % (len(SHOTS) + 1)
    st = CUR
    if i in DROP:
        for w, o in chars.items():
            if w in st['cast']:
                c = st['cast'][w]
                for k in ('e', 'view', 'gaze'):
                    if k in o:
                        c[k] = o[k]
                if 'to' in o:
                    c['x'], c['z'] = o['to']
                c['floor'] = o.get('tofloor', c['floor'])
        if cut:
            st['new'] = True
        return
    if cut:
        st['new'] = True
    people = {}
    for w, c in st['cast'].items():
        o = chars.pop(w, {})
        if 'e' in o:
            c['e'] = o['e']
        if 'view' in o:
            c['view'] = o['view']
        if 'gaze' in o:
            c['gaze'] = o['gaze']
        if 'fr' in o:
            c['x'], c['z'] = o['fr']
        x0, z0, f0 = c['x'], c['z'], c['floor']
        x1, z1 = o.get('to', (x0, z0))
        f1 = o.get('tofloor', f0)
        p = {'p': [x0, f0, z0], 'e': c['e']}
        if (x1, z1, f1) != (x0, z0, f0):
            p['to'] = [x1, f1, z1]
            p['d'] = o.get('d', 1.0)
        for k in ('view', 'sit', 'kneel', 'gaze', 'seed', 'scale'):
            if k in c:
                p[k] = c[k]
        for k in ('a', 'pr'):
            v = o.get(k, c.get('base_' + k))
            if v:
                p[k] = v
        if 'taps' in o:
            p['taps'] = [round(W[j]['start'] * 30) for j in o['taps']]
        c['x'], c['z'], c['floor'] = x1, z1, f1
        people[w] = p
    assert not chars, (sid, i, 'unknown cast', list(chars))
    subs = [s.strip() for s in sub.split(',')]
    for s in subs:
        assert s.startswith('set') or s in people, (sid, i, s, list(people))
    new = st['new']
    st['new'] = False
    take = sid if new else SHOTS[-1]['take']
    cam = {'size': size, 'az': az, 'el': el, 'fov': fov, 'push': push, 'move': move, 'dur': dur, 'lead': lead}
    SHOTS.append({'id': sid, 'take': take, 'set': st['set'], 'tod': st['tod'], 'wi': i, 'start': at(i), 'subject': subs,
                  'people': people, 'bg': st['bg'], 'cam': cam, 'fx': fx or {}})

def INS(i, name, push=1.08, upto=None, **fx):
    """insert illustration (own hard-cut take). upto = word index where the drawing animation finishes"""
    if i in DROP:
        return
    sid = 's%03d' % (len(SHOTS) + 1)
    f = dict(fx)
    f['ins'] = name
    if upto is not None:
        f['upto'] = round(W[upto]['end'] * 30)
    if 'taps' in f:
        f['taps'] = [round(W[j]['start'] * 30) for j in f['taps']]
    SHOTS.append({'id': sid, 'take': sid, 'set': 'INS', 'tod': 'day', 'wi': i, 'start': at(i), 'subject': ['set:INS'],
                  'people': {}, 'bg': [], 'cam': {'size': 'ECU', 'az': 0, 'el': 0, 'fov': 30, 'push': push, 'move': None, 'dur': 0.7, 'lead': 0.2}, 'fx': f})
    CUR['new'] = True

def D(**k):
    return dict(**k)

# =====================================================================================
# DIA 5 - cartorio
# =====================================================================================
def cartorio_cast():
    return {'davip': (-2.35, -0.25), 'liviaj': (-0.05, 0.28), 'func': (0.85, -0.92)}
QUEUE = [('c1', -1.45, -1.12), ('c3', 2.05, -1.1), ('c4', -3.6, -0.55), ('c7', 3.1, -0.05)]
scene('CARTORIO', 'day', cartorio_cast(), bg=QUEUE)
S(0, 'set:CARTORIO', 'WS', -8, 8, 40, 1.10, fx={'day': 'DIA 5'}, davip=D(e='shock'), liviaj=D(e='smirk', a='hold', pr='caneta'), func=D(e='happy'))
S(2, 'liviaj', 'MCU', 16, 3, cut=True, liviaj=D(e='smirk', a='hold', pr='caneta'))
S(7, 'liviaj,func', 'MS', -12, 6, move='arc', liviaj=D(a='hold', pr='caneta'))
S(11, 'liviaj', 'MS', -6, 2, push=1.14, move='dolly', liviaj=D(a='proud', e='smug'))
S(19, 'liviaj', 'CU', 22, 2, push=1.1, move='arc', liviaj=D(e='smirk'))
INS(23, 'assinatura', upto=26)
S(27, 'func', 'MCU', 14, 4, cut=True, func=D(a='point', e='happy'))
INS(34, 'autentica', upto=37)
S(38, 'davip', 'MS', 14, 4, cut=True, davip=D(e='shock'))
S(43, 'davip', 'CU', 6, 2, push=1.16, move='dolly', davip=D(e='worried', a='slump'))
INS(46, 'mensagem', upto=53)
scene('CASA', 'workshop', {'davip': (0.35, 0.3), })
S(54, 'davip', 'MS', -12, 4, fx={'perfume': True}, davip=D(a='hold', pr='perfume', e='happy'))
S(59, 'davip', 'CU', 8, 2, push=1.12, move='dolly', davip=D(e='closed', a='proud'), fx={'perfume': True, 'hearts': True})
scene('CARTORIO', 'day', cartorio_cast(), bg=QUEUE)
S(64, 'func', 'MCU', 12, 4, func=D(a='present', e='happy'), liviaj=D(e='smirk'), davip=D(e='shock'))
S(68, 'func', 'CU', 17, 2, push=1.1, move='dolly', func=D(e='grin'))
S(75, 'liviaj', 'MCU', 14, 3, move='pan', liviaj=D(e='smug'))
S(77, 'liviaj', 'CU', -10, 2, move='dolly', liviaj=D(a='ear', e='smirk'))
S(80, 'liviaj', 'MS', -20, 4, move='arc', liviaj=D(a='sleeve'))
S(83, 'liviaj,func', 'MS', 6, 12, move='pan', liviaj=D(a='give', pr='papel', to=(0.2, 0.22)), func=D(a='lookSide', e='neutral'))
INS(89, 'endereco', upto=95)
scene('CASAMAE', 'golden', {'mae': (0.15, 0.35)})
S(99, 'set:CASAMAE', 'WS', 10, 6, 42, 1.12, mae=D(a='wave', e='happy'))
INS(104, 'escritura', upto=108)
scene('CARTORIO', 'day', {'davip': (-2.35, -0.25), 'liviaj': (0.2, 0.22), 'func': (0.85, -0.92)}, bg=QUEUE)
S(110, 'davip', 'CU', -8, 2, push=1.14, davip=D(e='tired', a='slump'))
S(113, 'set:CARTORIO', 'WS', 6, 10, 40, 1.08, cut=True, davip=D(e='rage', a='cheer', to=(-1.25, 0.15), d=0.8), func=D(e='surprised'), liviaj=D(e='smirk'))
S(120, 'davip', 'MCU', 18, 4, cut=True, davip=D(e='rage', a='point'), liviaj=D(e='neutral'))
S(126, 'davip', 'CU', -6, 0, push=1.18, move='dolly', davip=D(e='shock', a='point'))
S(129, 'func', 'CU', 28, 2, cut=True, func=D(e='shock', a='headhands'))
S(130, 'func', 'MS', 10, 4, move='pullpush', func=D(e='angry', a='point'))
S(133, 'liviaj', 'MCU', -12, 3, cut=True, liviaj=D(e='neutral'), davip=D(e='angry'))
S(137, 'liviaj', 'CU', 10, 2, push=1.1, move='dolly', liviaj=D(e='closed'))
S(140, 'liviaj', 'MS', 24, 8, move='arc', liviaj=D(a='hold', pr='caneta', e='neutral'))
S(144, 'davip,liviaj', 'MS', 6, 4, cut=True, davip=D(e='worried', a='present', to=(-0.95, 0.25), d=0.6), liviaj=D(e='neutral'))
S(150, 'liviaj', 'MCU', -22, 3, move='pan', liviaj=D(e='smirk', a='point'))
scene('CORREDOR', 'workshop', {})
S(152, 'set:CORREDOR', 'WS', 0, 4, 38, 1.16, fx={'door2': 'shut'})
scene('CARTORIO', 'day', {'davip': (-0.95, 0.25), 'liviaj': (0.2, 0.22), 'func': (0.85, -0.92)}, bg=QUEUE)
S(156, 'liviaj', 'CU', -8, 2, push=1.18, liviaj=D(e='smirk', a='point'), davip=D(e='shock'))

# =====================================================================================
# DIA 4 - sidewalk table
# =====================================================================================
TABLE = {'davip': (-0.72, 0.0, {'sit': True}), 'liviap': (0.72, 0.0, {'sit': True}), 'caio': (0.0, -0.62, {'sit': True})}
STREET = [('c2', -3.6, -1.5, 0.35), ('c5', 3.9, -1.95, -0.3)]
scene('CALCADA', 'day', TABLE, bg=STREET)
S(159, 'set:CALCADA', 'WS', -10, 10, 40, 1.1, fx={'day': 'DIA 4'}, davip=D(e='happy'), liviap=D(e='happy'), caio=D(e='neutral'))
S(161, 'davip,liviap,caio', 'MS', 8, 10, move='dolly', davip=D(e='happy'))
S(168, 'liviap,davip', 'MS', -10, 8, move='arc', liviap=D(e='grin'))
S(172, 'caio', 'CU', 10, 3, move='pan', caio=D(e='smirk'))
S(176, 'caio', 'MCU', -14, 4, move='dolly', caio=D(e='happy', a='wave'))
S(182, 'liviap', 'MCU', -20, 4, move='pan', liviap=D(e='smug', a='proud'))
INS(188, 'pastel', upto=194)
S(195, 'liviap', 'MCU', -8, 2, cut=True, liviap=D(e='grin', a='proud'), davip=D(e='neutral'))
S(198, 'davip', 'CU', 10, 2, move='pan', davip=D(e='grin', a='bounce'))
S(201, 'liviap', 'MS', 14, 6, move='arc', liviap=D(e='smirk', a='slouch'), davip=D(a='slouch', e='neutral'))
S(209, 'davip,liviap', 'MS', 0, 12, move='pullpush', liviap=D(a='slouch'), davip=D(a='slouch', e='happy'), fx={'footup': True})
S(216, 'caio', 'MCU', 12, 4, move='pan', caio=D(e='smirk', a='present'), davip=D(e='neutral'))
S(221, 'caio', 'CU', -6, 2, move='dolly', caio=D(e='smug'))
S(225, 'liviap', 'MCU', -18, 4, cut=True, liviap=D(e='neutral', a='talk'))
S(228, 'liviap', 'CU', -8, 2, move='dolly', liviap=D(e='smirk', a='point'))
S(233, 'davip', 'CU', 14, 2, cut=True, davip=D(e='surprised'))
S(234, 'davip', 'MCU', 22, 4, move='arc', davip=D(e='proud', a='proud'))
S(238, 'liviap', 'MCU', -16, 4, cut=True, liviap=D(e='smug', a='point'), davip=D(e='neutral'))
S(244, 'davip', 'CU', 8, 2, move='pan', davip=D(a='bite', pr='caneta', e='worried'), liviap=D(e='smirk'))
scene('CALCADA', 'day', {**TABLE, 'garcom': (3.4, -0.5)}, bg=STREET)
S(246, 'garcom,liviap', 'MS', 6, 10, garcom=D(to=(1.5, -0.42), d=0.7, a='hold', pr='papel', e='happy'), davip=D(e='happy'), liviap=D(e='neutral'), caio=D(e='neutral'))
S(255, 'liviap', 'MS', -22, 8, move='arc', liviap=D(a='tap', pr='caneta', e='smirk', taps=[263, 264, 265]), garcom=D(a='idle'))
INS(263, 'toc', taps=[263, 264, 265])
INS(266, 'fiado', upto=269)
INS(270, 'fiado_d', upto=274)
INS(276, 'fiado_a', upto=280)
INS(281, 'pai', upto=285)
S(286, 'liviap', 'MCU', -14, 4, cut=True, liviap=D(e='happy', a='present'), davip=D(e='surprised'), garcom=D(fr=(3.5, -0.9), e='neutral'))
S(293, 'liviap', 'CU', -6, 2, push=1.16, move='dolly', liviap=D(e='wink'))
S(295, 'davip', 'CU', 12, 2, cut=True, davip=D(e='surprised'))
S(301, 'davip,liviap', 'MS', 0, 8, move='pullpush', liviap=D(a='reach', e='closed'), davip=D(e='grin'))
S(308, 'davip', 'CU', -6, 2, move='dolly', davip=D(e='closed', a='proud'), fx={'hearts': True})
S(311, 'davip', 'MCU', 8, 4, move='pullpush', davip=D(e='happy', a='hold', pr='caneta'), fx={'hearts': True})
S(315, 'davip', 'MCU', -10, 4, move='arc', davip=D(e='smug', a='proud'), liviap=D(e='smirk'))
S(320, 'caio', 'CU', 4, 2, cut=True, caio=D(e='angry'), davip=D(e='happy'))
S(324, 'caio', 'MS', -14, 12, move='pullpush', caio=D(a='lookSide', e='worried'))
INS(328, 'copo', upto=336)
INS(337, 'copo_toc', taps=[337, 338, 339])
scene('RUA', 'golden', {'davip': (-1.9, 0.25), 'caio': (-2.75, 0.2)}, bg=[('c6', 4.0, -1.3, -0.3)])
S(340, 'davip,caio', 'MS', 20, 6, 38, davip=D(to=(-0.9, 0.25), a='walk', e='happy'), caio=D(to=(-1.75, 0.2), a='walk', e='worried'))
S(346, 'davip,caio', 'MS', -10, 5, move='arc', davip=D(to=(0.1, 0.25), a='walk'), caio=D(to=(-0.75, 0.2), a='walk'))
S(349, 'caio', 'MCU', 16, 4, cut=True, caio=D(e='angry', a='point'), davip=D(to=(0.3, 0.25), e='neutral'), )
S(355, 'caio', 'CU', 6, 2, move='dolly', caio=D(e='worried'))
S(362, 'davip', 'CU', -12, 2, move='pan', davip=D(e='wink', a='proud'), caio=D(e='tired'))
S(368, 'caio', 'MCU', 14, 4, move='pan', caio=D(e='angry', a='talk'), davip=D(e='neutral'))
S(371, 'caio', 'CU', 8, 2, move='dolly', caio=D(e='worried', a='present'))
S(376, 'davip,caio', 'MS', 0, 6, move='pullpush', davip=D(e='smug', a='shrug', to=(0.5, 0.25)), caio=D(e='tired', a='cross'))

# =====================================================================================
# DIA 3 - square
# =====================================================================================
BENCHX = {'davi': (-0.55, 0.0, {'sit': True}), 'liviat': (0.55, 0.0, {'sit': True})}
PARK = [('c4', -4.6, -1.8, 0.25), ('c8', 4.8, -2.0, -0.2)]
scene('PRACA', 'day', BENCHX, bg=PARK)
S(381, 'set:PRACA', 'WS', 8, 8, 40, 1.1, fx={'day': 'DIA 3', 'bag': True}, davi=D(e='happy'), liviat=D(e='neutral'))
scene('PRACA', 'day', {'davi': (-0.55, 0.0, {'sit': True}), 'liviat': (0.75, 0.35)}, bg=PARK)
S(383, 'davi,liviat', 'FS', -8, 6, fx={'bag': True}, liviat=D(to=(3.6, 0.5), d=0.9, a='walk', e='neutral'), davi=D(e='happy', a='lookSide'))
S(391, 'davi', 'MS', 24, 16, cut=True, fx={'bag': True, 'open': True}, davi=D(e='surprised', a='lookSide'), liviat=D(fr=(5.5, 0.6)))
INS(394, 'cad_capa', upto=397)
INS(398, 'cad_andar', upto=403)
INS(404, 'cad_jaqueta', upto=408)
INS(409, 'cad_frase', upto=415)
INS(416, 'cad_60', upto=429, push=1.04)
INS(430, 'cad_primeiras', upto=435)
INS(436, 'cad_ultimas', upto=445)
INS(446, 'rodape', upto=450, push=1.04)
INS(454, 'rodape2', upto=459)
scene('PRACA', 'day', {'davi': (-0.55, 0.0, {'sit': True})}, bg=PARK)
S(460, 'davi', 'CU', 10, 3, fx={'hearts': True, 'bag': True, 'open': True}, davi=D(e='closed', a='hold', pr='caderno'))
INS(464, 'sonho', upto=473)
S(474, 'davi', 'CU', -8, 2, cut=True, fx={'bag': True}, davi=D(e='proud', a='proud'))
scene('PRACA', 'day', {'davi': (-0.55, 0.0, {'sit': True}), 'liviat': (0.6, 0.35)}, bg=PARK)
S(481, 'davi', 'MCU', 18, 4, fx={'bag': True}, davi=D(e='happy', a='hold', pr='caderno'), liviat=D(e='neutral'))
S(485, 'liviat', 'MCU', -18, 3, move='pan', liviat=D(e='sad'))
S(487, 'liviat', 'CU', -8, 2, move='dolly', liviat=D(e='worried'))
S(493, 'davi', 'CU', 12, 2, move='pan', davi=D(e='happy'))
S(494, 'davi', 'MCU', 22, 4, move='arc', davi=D(e='proud', a='proud'))
S(498, 'liviat', 'MCU', -14, 3, cut=True, liviat=D(e='sad'), davi=D(e='neutral'))
S(506, 'liviat', 'MS', -6, 6, move='pullpush', liviat=D(a='hold', pr='caderno', e='sad'), davi=D(e='worried'))
S(511, 'davi,liviat', 'FS', 0, 7, cut=True, liviat=D(to=(3.9, 0.5), a='walk', pr='bolsa'), davi=D(e='worried', a='lookSide'))
S(518, 'davi', 'FS', -14, 10, cut=True, davi=D(e='sad', a='slump'), liviat=D(fr=(6.0, 0.6), a='idle'))
S(524, 'davi', 'CU', 0, 4, push=1.16, move='dolly', davi=D(e='worried', a='slump'))
scene('CASA', 'workshop', {'davi': (-0.55, 0.3), 'caio': (0.6, 0.25)})
S(532, 'davi,caio', 'MS', -10, 5, fx={'night': True}, davi=D(a='hold', pr='celular', e='happy'), caio=D(e='neutral'))
INS(537, 'foto', upto=540)
S(541, 'caio', 'MCU', 16, 3, cut=True, fx={'night': True}, caio=D(a='hold', pr='celular', e='worried'), davi=D(e='neutral'))
INS(545, 'foto_zoom', upto=547)
INS(549, 'apagar', upto=555)
S(556, 'davi,caio', 'MS', 8, 5, cut=True, fx={'night': True}, caio=D(a='present', pr='celular', e='neutral'), davi=D(e='surprised'))
S(560, 'davi', 'CU', 12, 2, move='pan', davi=D(e='worried'))
S(565, 'caio', 'MCU', -12, 3, move='pan', caio=D(e='neutral', a='talk'))
S(570, 'caio', 'CU', -4, 1, push=1.18, move='dolly', caio=D(e='angry'))
S(576, 'davi', 'CU', 14, 2, cut=True, davi=D(e='wink'))
INS(579, 'senha', upto=581)
INS(582, 'gaveta', upto=592)
S(593, 'davi', 'MCU', 12, 3, cut=True, fx={'night': True}, davi=D(e='happy', a='shrug'), caio=D(e='neutral'))
S(597, 'davi,caio', 'MS', 0, 4, move='pullpush', davi=D(e='closed', a='hug', to=(-0.15, 0.3), d=0.5), caio=D(e='happy', to=(0.4, 0.25), d=0.5))
S(602, 'caio', 'CU', -10, 2, cut=True, fx={'night': True}, caio=D(e='smug'), davi=D(e='neutral'))

# =====================================================================================
# DIA 2
# =====================================================================================
scene('PRACA', 'day', {'livia': (0.2, 0.55)}, bg=PARK)
S(609, 'set:PRACA', 'WS', -12, 8, 40, 1.1, fx={'day': 'DIA 2'}, livia=D(e='happy'))
S(611, 'livia', 'MS', -10, 4, cut=True, livia=D(e='happy', a='wave'), fx={'tag': 'SEGUNDA'})
S(615, 'livia', 'MS', 38, 6, move='arc', livia=D(e='closed', a='idle'), fx={'tag': 'SEGUNDA'})
def padaria_table(extra=None):
    return {'davi': (-0.8, 0.1, {'sit': True}), 'liviat': (0.8, 0.1, {'sit': True}), **(extra or {})}
scene('PADARIA', 'day', padaria_table(), bg=[('c3', -3.3, -1.0, 0), ('c7', 3.5, -0.2, 0)])
S(619, 'liviat', 'MCU', -12, 3, fx={'tag': 'TERÇA'}, liviat=D(e='smug', a='proud'), davi=D(e='surprised'))
S(626, 'liviat', 'MS', -24, 8, move='arc', liviat=D(a='drink', pr='xicara', e='closed'))
INS(631, 'relogio', upto=638)
S(639, 'davi,liviat', 'MS', 0, 7, cut=True, davi=D(e='neutral'), liviat=D(e='smirk'))
S(648, 'davi,liviat', 'MS', 0, 4, push=1.12, move='dolly', davi=D(a='cross', e='neutral'), liviat=D(a='cross', e='smug'))
S(654, 'davi,liviat', 'MS', 0, 4, cut=True, davi=D(a='bite', pr='caneta', e='worried'), liviat=D(a='bite', pr='caneta', e='smug'))
S(662, 'davi', 'MCU', 20, 3, cut=True, davi=D(e='tired'), liviat=D(e='neutral'))
S(668, 'liviat', 'CU', -14, 2, move='pan', liviat=D(e='tired'))
S(669, 'liviat', 'MCU', -20, 3, move='dolly', liviat=D(e='happy', a='talk'))
S(673, 'davi', 'CU', 14, 2, cut=True, davi=D(e='surprised'), liviat=D(e='neutral'))
S(679, 'liviat', 'CU', -10, 2, cut=True, liviat=D(e='wink'))
S(683, 'liviat,davi', 'MS', 6, 12, move='pullpush', liviat=D(a='give', pr='guardanapo', e='happy'), davi=D(e='happy'))
INS(687, 'guardanapo', upto=690, n=1)
INS(691, 'guardanapo3', upto=697)
S(698, 'liviat', 'MCU', -16, 5, cut=True, liviat=D(a='pocket', pr='guardanapo', e='smirk'), davi=D(e='happy'))
S(705, 'liviat', 'CU', -6, 2, move='dolly', liviat=D(e='smug'))
scene('RUA', 'day', {'davi': (-1.6, 0.4), 'liviat': (-2.7, 0.35)}, bg=[('c2', 4.5, -1.3, -0.35), ('c5', -5.0, -1.5, 0.3)])
S(709, 'davi,liviat', 'FS', 22, 6, davi=D(to=(-0.5, 0.4), a='walk', e='happy'), liviat=D(to=(-1.6, 0.35), a='limp', e='smirk'))
S(716, 'liviat', 'FS', -6, 8, move='arc', liviat=D(to=(-0.6, 0.35), a='limp'), davi=D(to=(0.7, 0.4), a='walk'))
S(720, 'davi', 'MCU', -24, 4, cut=True, davi=D(e='surprised', to=(0.9, 0.4), a='lookSide'), liviat=D(to=(-0.2, 0.35), a='idle'))
scene('CASA', 'golden', {'davi': (-0.6, 0.3), 'caio': (0.65, 0.2)})
S(728, 'davi,caio', 'MS', 8, 5, davi=D(a='present', e='happy'), caio=D(e='neutral'))
S(736, 'caio', 'MCU', -8, 2, move='pan', caio=D(e='grin', a='shrug'))
S(740, 'caio', 'MCU', -18, 4, move='dolly', caio=D(e='happy', a='shrug'), davi=D(e='neutral'))
S(748, 'caio', 'CU', -10, 2, move='arc', caio=D(e='smirk', a='point'), fx={'hook': True})
S(755, 'davi', 'CU', 14, 2, cut=True, davi=D(e='happy', a='shrug'), caio=D(e='neutral'))
S(756, 'caio', 'CU', -8, 2, move='pan', caio=D(e='wink'))
S(757, 'caio', 'MS', -6, 5, move='pullpush', caio=D(a='hold', pr='jaqueta', e='smug'))

# =====================================================================================
# DIA 1 - bakery
# =====================================================================================
scene('PADARIA', 'day', {'davi': (-0.75, 0.15), 'livia': (2.0, 0.1)}, bg=[('c3', -3.4, -0.9, 0), ('c8', 3.6, 0.45, 0)])
S(762, 'set:PADARIA', 'WS', -10, 9, 40, 1.08, fx={'day': 'DIA 1'}, davi=D(e='neutral'), livia=D(e='worried', view='side'))
S(764, 'davi', 'MS', 16, 4, cut=True, davi=D(e='neutral', a='hold', pr='xicara'))
S(770, 'davi', 'CU', 6, 2, move='dolly', davi=D(e='wink', a='lookSide'), fx={'hearts': True})
S(776, 'davi,livia', 'MS', 4, 6, cut=True, livia=D(to=(0.35, 0.15), a='walk', view='front', e='worried', d=0.75), davi=D(e='surprised'))
S(782, 'livia', 'CU', -10, 2, cut=True, livia=D(e='worried', a='idle'))
S(788, 'davi', 'MCU', 20, 4, cut=True, davi=D(e='smirk', a='wave'), livia=D(e='worried'))
S(793, 'livia', 'MCU', -18, 3, move='pan', livia=D(e='worried', a='talk'))
S(797, 'livia', 'CU', -8, 2, move='dolly', livia=D(e='angry'))
S(801, 'davi', 'CU', 12, 2, cut=True, davi=D(e='neutral'))
S(803, 'davi', 'MCU', 22, 4, move='dolly', davi=D(e='neutral', a='shrug'))
S(807, 'livia', 'CU', -14, 2, cut=True, livia=D(e='worried', a='point'))
S(813, 'davi', 'MCU', 18, 4, cut=True, davi=D(e='happy', a='talk'), livia=D(e='worried'))
S(817, 'davi', 'CU', 8, 2, move='dolly', davi=D(e='wink', a='proud'))
S(823, 'davi', 'CU', -6, 2, move='arc', davi=D(a='ear', e='neutral'))
S(827, 'davi,livia', 'MS', 0, 5, move='pullpush', davi=D(a='ear'), livia=D(e='neutral', a='ear'))
S(832, 'livia', 'CU', -12, 2, move='dolly', livia=D(a='ear', e='neutral'))
S(838, 'davi', 'CU', 10, 2, cut=True, davi=D(e='grin', a='idle'), livia=D(e='worried', a='idle'), fx={'hearts': True})
scene('RUA', 'golden', {'davi': (-1.3, 0.4)}, bg=[('c2', 3.5, -1.3, -0.3), ('c6', -5.0, -1.5, 0.3)])
S(845, 'davi', 'FS', 24, 6, davi=D(to=(0.2, 0.4), a='walk', e='happy'), fx={'hearts': True})
S(851, 'davi', 'MCU', -8, 3, move='arc', davi=D(to=(0.5, 0.4), a='walk', e='closed'), fx={'hearts': True})

# =====================================================================================
# back to day 5
# =====================================================================================
scene('CARTORIO', 'day', {'davip': (1.35, 0.35), 'liviaj': (0.1, 0.25), 'func': (0.85, -0.92)}, bg=QUEUE)
S(861, 'set:CARTORIO', 'WS', 14, 10, 40, 1.08, fx={'day': 'DIA 5'}, davip=D(e='worried', to=(2.35, 0.35), a='walk'), liviaj=D(e='neutral'), func=D(e='surprised'))
scene('ESCADA', 'workshop', {'davip': (-1.5, 0.15, {'floor': 0.0})})
S(866, 'davip', 'MS', -14, 4, davip=D(e='worried', a='walk', to=(1.0, 0.15), tofloor=1.0))
S(871, 'davip', 'FS', 10, 2, move='arc', davip=D(e='tired', a='walk', to=(1.2, 0.15), tofloor=1.23))
scene('CORREDOR', 'workshop', {'davip': (0.35, 0.05)})
S(875, 'davip', 'MS', 20, 4, fx={'door2': 'open'}, davip=D(e='worried', a='give', to=(0.75, -0.2)))
def sala(view='back'):
    return {'caioc': (-0.25, -0.15, {'view': view}), 'comprador': (1.05, -0.35), 'davip': (-2.5, 0.25)}
scene('SALA', 'workshop', sala())
S(879, 'set:SALA', 'WS', 0, 7, 40, 1.1, comprador=D(a='hold', pr='pasta', e='neutral'), davip=D(e='shock'))
S(882, 'caioc', 'MCU', -12, 6, cut=True)
S(886, 'caioc', 'MS', 14, 6, move='arc', comprador=D(a='hold', pr='pasta'))
S(890, 'comprador', 'MS', -10, 4, move='pan', comprador=D(a='hold', pr='pasta', e='happy'))
S(897, 'davip', 'CU', 22, 2, cut=True, davip=D(e='closed'), fx={'scent': True})
S(903, 'davip', 'CU', 14, 2, push=1.16, move='dolly', davip=D(e='surprised'), fx={'scent': True})
S(908, 'comprador', 'MCU', -16, 3, cut=True, comprador=D(a='present', e='happy'))
S(912, 'caioc', 'MS', 30, 10, cut=True, caioc=D(a='tap', pr='caneta', taps=[923, 924, 925]), comprador=D(a='hold', pr='pasta'))
INS(917, 'toc', taps=[923, 924, 925])
S(926, 'caioc', 'MCU', 0, 3, cut=True, caioc=D(view='side', e='neutral'), comprador=D(a='hold', pr='pasta'))
S(931, 'caioc', 'CU', 0, 2, push=1.2, move='dolly', caioc=D(view='front', e='shock'), fx={'flash': True})
S(934, 'caioc', 'MCU', -10, 3, move='pullpush', caioc=D(e='worried'))
S(938, 'caioc', 'FS', 8, 6, move='pullpush', caioc=D(e='worried', a='shrug'))
INS(941, 'venda', upto=945)
scene('SALA', 'workshop', {'caioc': (-0.25, -0.15, {'view': 'front'}), 'comprador': (1.35, -0.55), 'davip': (-1.4, 0.2)})
S(947, 'caioc', 'MCU', -14, 3, caioc=D(e='worried', a='present'), davip=D(e='rage'), comprador=D(e='surprised', a='hold', pr='pasta'))
S(949, 'caioc', 'CU', -6, 2, move='dolly', caioc=D(e='fake'))
S(954, 'davip', 'MCU', 20, 3, cut=True, davip=D(e='rage', a='point'), caioc=D(e='worried'))
S(964, 'davip', 'CU', 12, 2, move='dolly', davip=D(e='angry', a='shrug'))
S(967, 'caioc', 'MCU', -18, 3, cut=True, caioc=D(e='smug', a='shrug'), davip=D(e='angry'))
S(973, 'davip', 'CU', 8, 2, push=1.16, cut=True, davip=D(e='sad'), caioc=D(e='neutral'))
def terreo():
    return {'liviaj': (-0.15, 0.3), 'policial': (0.95, 0.35), 'davip': (-1.9, 0.15), 'func': (0.9, -0.92)}
scene('CARTORIO', 'golden', terreo(), bg=[('c1', -3.6, -0.6)])
S(977, 'liviaj,policial', 'MS', -8, 7, liviaj=D(e='worried', a='present'), policial=D(e='neutral', a='hold', pr='agenda'), davip=D(e='tired'), func=D(e='worried'))
S(984, 'davip', 'MS', 16, 5, cut=True, davip=D(e='worried', a='tremble'))
scene('CARTORIO', 'day', {'livia': (0.85, -0.92), 'caioc': (0.25, 0.28)})
S(989, 'livia', 'MCU', 18, 7, fx={'tag': 'VÉSPERA DO DIA 1', 'sepia': True}, livia=D(e='happy'), caioc=D(e='neutral', view='front'))
S(993, 'caioc,livia', 'MS', 22, 12, move='pullpush', caioc=D(a='slump', e='closed'), livia=D(e='worried'), fx={'tag': 'VÉSPERA DO DIA 1', 'sepia': True})
S(1000, 'caioc', 'MCU', -8, 12, move='dolly', caioc=D(a='ear', e='closed'), fx={'tag': 'VÉSPERA DO DIA 1', 'sepia': True})
INS(1006, 'agenda', upto=1012)
S(1013, 'livia', 'CU', 32, 5, cut=True, fx={'tag': 'VÉSPERA DO DIA 1', 'sepia': True}, livia=D(e='surprised'))
scene('PADARIA', 'day', {'davi': (1.0, 0.1), 'livia': (-0.9, 0.25)}, bg=[('c3', -3.4, -0.9, 0)])
S(1019, 'livia,davi', 'MS', -10, 5, fx={'tag': '4 MESES ANTES', 'sepia': True}, davi=D(e='neutral', view='front', a='hold', pr='xicara', gaze=(4.0, 1.0, 0.5)), livia=D(e='closed'))
S(1026, 'livia', 'CU', 8, 2, push=1.16, move='dolly', livia=D(e='happy'), fx={'tag': '4 MESES ANTES', 'sepia': True, 'hearts': True})
scene('CARTORIO', 'golden', terreo(), bg=[('c1', -3.6, -0.6)])
S(1030, 'liviaj', 'MCU', -14, 3, liviaj=D(a='ear', e='neutral'), policial=D(e='neutral'), davip=D(e='surprised'), func=D(e='neutral'))
S(1035, 'liviaj', 'CU', -6, 2, move='dolly', liviaj=D(e='sad', a='idle'))
S(1040, 'policial', 'MCU', -20, 4, move='pan', policial=D(a='point', e='neutral'))
S(1047, 'liviaj', 'MCU', 18, 3, move='pan', liviaj=D(e='worried', a='talk'))
S(1053, 'liviaj', 'CU', 10, 2, move='dolly', liviaj=D(e='sad', a='talk'))
scene('CARTORIO', 'day', {'livia': (-1.15, 0.35), 'liviat': (0.0, 0.35), 'liviaj': (1.15, 0.35)})
S(1061, 'livia,liviat,liviaj', 'MS', 0, 6, fx={'morph': True}, livia=D(e='neutral'), liviat=D(e='smirk'), liviaj=D(e='smug', a='proud'))
S(1065, 'liviat', 'MCU', -10, 3, move='pullpush', liviat=D(a='ear', e='smirk'), fx={'morph': True})
S(1072, 'liviaj', 'MCU', 12, 3, move='pan', liviaj=D(a='proud', e='smug'), fx={'morph': True})
INS(1076, 'isca', upto=1080)
INS(1081, 'ficha', upto=1092)
INS(1093, 'ficha_sem', upto=1095)
scene('CARTORIO', 'golden', {'professora': (-0.35, 0.3), 'policial': (0.65, 0.35), 'liviaj': (-1.6, 0.2)})
S(1096, 'professora,policial', 'MS', 8, 6, professora=D(a='present', pr='papel', e='happy'), policial=D(e='neutral'), liviaj=D(e='neutral'))
S(1104, 'policial', 'MCU', -12, 5, move='pan', policial=D(a='hold', pr='papel', e='surprised'))
S(1110, 'liviaj', 'MCU', 16, 3, cut=True, liviaj=D(e='smirk', a='hold', pr='caneta'))
S(1114, 'liviaj', 'CU', 6, 2, move='dolly', liviaj=D(e='smug', a='point'))
INS(1119, 'tres', upto=1126)
scene('SALA', 'workshop', {'caioc': (-0.25, -0.15, {'view': 'front'}), 'comprador': (1.05, -0.35)})
S(1127, 'caioc', 'MCU', 14, 3, fx={'tag': 'MOMENTOS ANTES'}, caioc=D(e='smug', a='think'), comprador=D(a='hold', pr='pasta'))
S(1133, 'caioc', 'CU', 6, 2, move='dolly', caioc=D(e='smirk'), fx={'tag': 'MOMENTOS ANTES'})
S(1139, 'caioc', 'MS', -18, 8, move='arc', caioc=D(a='tap', pr='caneta', taps=[1140, 1143, 1146], e='smug'), fx={'tag': 'MOMENTOS ANTES'})
INS(1149, 'camera', upto=1151, taps=[1149])
S(1152, 'comprador', 'MCU', -12, 3, cut=True, comprador=D(a='point', e='angry'), caioc=D(e='shock'))
scene('FACHADA', 'golden', {'caioc': (-0.5, 0.35), 'policial': (0.45, 0.3)}, bg=[('c2', -3.6, -0.5, 0), ('c7', 3.4, -0.4, 0)])
S(1155, 'caioc,policial', 'FS', -14, 8, caioc=D(a='cuffed', e='sad'), policial=D(a='idle', e='neutral'), fx={'cuffs': True})
S(1162, 'caioc', 'MS', 12, 4, move='pullpush', caioc=D(a='cuffed', e='fake'), fx={'cuffs': True})
S(1167, 'caioc', 'CU', 4, 2, move='dolly', caioc=D(a='cuffed', e='fake'))
scene('FACHADA', 'golden', {'caioc': (-0.5, 0.35), 'davip': (0.75, 0.35), 'policial': (-1.55, 0.25)}, bg=[('c7', 3.4, -0.4, 0)])
S(1171, 'caioc', 'MCU', -20, 3, caioc=D(a='cuffed', e='sad'), davip=D(e='neutral'))
S(1175, 'caioc', 'CU', -8, 2, move='dolly', caioc=D(a='cuffed', e='worried'))
S(1178, 'davip', 'CU', 18, 2, cut=True, davip=D(e='sad'))
S(1179, 'davip', 'MCU', 22, 4, move='dolly', davip=D(e='angry', a='point'), caioc=D(e='sad'))
scene('PRACA', 'golden', BENCHX, bg=PARK)
S(1187, 'davi,liviat', 'MS', -6, 8, fx={'day': 'MAIS TARDE'}, davi=D(e='neutral'), liviat=D(a='present', pr='caderno', e='happy'))
INS(1194, 'ultima', upto=1197)
S(1198, 'liviat', 'MCU', -18, 3, cut=True, liviat=D(e='sad', a='talk'), davi=D(e='neutral', a='hold', pr='caderno'))
S(1207, 'davi', 'CU', 14, 2, move='pan', davi=D(e='surprised'))
S(1209, 'liviat', 'CU', -14, 2, move='pan', liviat=D(e='happy'), davi=D(e='neutral'))
S(1213, 'davi,liviat', 'MS', 0, 5, move='pullpush', davi=D(e='happy'), liviat=D(e='closed'), fx={'hearts': True})
S(1215, 'set:PRACA', 'WS', 10, 7, 40, 1.12, cut=True, davi=D(e='happy', a='wave'), liviat=D(e='happy', a='wave'))
S(1223, 'davi,liviat', 'MS', 18, 5, move='dolly', davi=D(e='closed'), liviat=D(e='happy'))
scene('CASA', 'workshop', {'davi': (-0.75, 0.35), 'caio': (0.75, -0.4)})
S(1230, 'caio', 'MCU', -10, 3, fx={'night': True, 'sepia': True, 'tag': '3 ANOS'}, caio=D(e='smug', a='think'), davi=D(e='happy', a='eureka'))
S(1236, 'davi,caio', 'MS', 14, 6, move='pullpush', fx={'night': True, 'sepia': True, 'tag': '3 ANOS'}, davi=D(e='happy', a='present'), caio=D(e='smirk', a='hold', pr='caderno'))
scene('PRACA', 'golden', BENCHX, bg=PARK)
S(1243, 'liviat', 'MCU', -12, 3, liviat=D(e='proud', a='hold', pr='caderno'), davi=D(e='neutral'))
INS(1250, 'duas', upto=1256)
INS(1257, 'nome', upto=1264)
scene('CASA', 'workshop', {'caio': (0.1, 0.25)})
S(1265, 'caio', 'CU', -8, 3, fx={'night': True}, caio=D(e='angry'))
scene('PRACA', 'golden', BENCHX, bg=PARK)
S(1272, 'liviat', 'CU', -12, 2, liviat=D(e='happy'), davi=D(e='happy'))
S(1276, 'davi,liviat', 'MS', -4, 6, move='pullpush', davi=D(e='happy'), liviat=D(e='happy'))
S(1283, 'davi', 'MCU', 4, 3, cut=True, davi=D(e='neutral', a='present', gaze='cam'), liviat=D(e='neutral'))
S(1288, 'davi', 'CU', 0, 2, push=1.12, move='dolly', davi=D(e='wink', gaze='cam'))
S(1291, 'davi,liviat', 'MS', 0, 7, move='pullpush', davi=D(e='worried', gaze='cam'), liviat=D(e='smirk', gaze='cam'))

# ---------------- captions: 1-3 words ----------------
caps = []
i = 0
starts = {s['wi'] for s in SHOTS}
while i < len(W):
    j = i
    while j + 1 < len(W) and j - i < 2:
        a, b = W[j]['text'], W[j + 1]
        if a[-1] in '.?!:,' or b['bloco'] != W[j]['bloco'] or b['start'] - W[j]['end'] > 0.3:
            break
        if len(' '.join(w['text'] for w in W[i:j + 2])) > 20:
            break
        j += 1
    caps.append([i, j])
    i = j + 1

# ---------------- emit ----------------
for k, s in enumerate(SHOTS):
    assert k == 0 or s['start'] > SHOTS[k - 1]['start'], (s['id'], s['wi'], s['start'], SHOTS[k - 1]['start'])
total = math.ceil(DUR * 30)
words = [[w['text'], w['start'], w['end']] for w in W]
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
ss = {s['id']: round(s['start'] * 30) for s in SHOTS}
open(os.path.join(OUT, 'timeline.ts'), 'w').write(
    '// GENERATED by projeto/plan.py from the real narration (identity timeline).\nexport const FPS = 30;\n'
    f'export const OLD_TOTAL = {total};\nexport const WORDS: [string, number, number][] = {J(words)};\n'
    f'export const CAPS: [number, number][] = {J(caps)};\nexport const SHOT_START: Record<string, number> = {J(ss)};\n'
    f'export const SHOT_REAL: Record<string, number> = {J({s["id"]: s["start"] for s in SHOTS})};\n'
    f'export const WORDS_REAL = WORDS;\nexport const END_REAL = {DUR};\nexport const VOICE_END = {DUR};\n'
    f'export const WARP: [number, number][] = [[0, 0], [{DUR}, {DUR}]];\nexport const warp = (t: number) => t;\n'
    f'/** speaker of every word (script) */\nexport const SPEAKER: string[] = {J(spk)};\n')
open(os.path.join(OUT, 'shots.ts'), 'w').write(
    '// GENERATED by projeto/plan.py - do not edit here.\n'
    'export type P = {p: number[]; to?: number[]; d?: number; e: string; a?: string; pr?: string; view?: string; sit?: boolean; kneel?: boolean; gaze?: any; taps?: number[]};\n'
    'export type Shot = {id: string; take: string; set: string; tod: \'day\' | \'golden\' | \'workshop\'; wi: number; start: number; subject: string[]; people: Record<string, P>; bg: any[];\n'
    '  cam: {size: string; az: number; el: number; fov: number; push: number; move: string | null; dur: number; lead: number}; fx: any};\n'
    f'export const SHOTS = {J(SHOTS)} as unknown as Shot[];\n')
sl = []
for k, s in enumerate(SHOTS):
    end = SHOTS[k + 1]['start'] if k + 1 < len(SHOTS) else DUR
    wj = SHOTS[k + 1]['wi'] if k + 1 < len(SHOTS) else len(W)
    sl.append({'id': s['id'], 'take': s['take'], 'start': s['start'], 'end': round(end, 3), 'set': s['set'], 'tod': s['tod'], 'subject': s['subject'],
               'size': s['cam']['size'], 'move': s['cam']['move'] or 'cut', 'insert': s['fx'].get('ins'), 'characters': sorted(s['people']),
               'words': ' '.join(w['text'] for w in W[s['wi']:wj]), 'speaker': spk[s['wi']]})
json.dump(sl, open(os.path.join(HERE, 'shotlist.json'), 'w'), ensure_ascii=False, indent=1)
lens = [x['end'] - x['start'] for x in sl]
md = ['# Plano de planos', '', f'{len(sl)} planos, {len({s["take"] for s in sl})} takes, {DUR} s, media {DUR/len(sl):.2f} s por plano (min {min(lens):.2f}, max {max(lens):.2f}). Total: {total} quadros.', '',
      '| id | inicio | dur | cenario | plano | assunto | fala |', '|---|---|---|---|---|---|---|']
for x in sl:
    md.append(f"| {x['id']} | {x['start']:.2f} | {x['end']-x['start']:.2f} | {x['set']} | {x['size']} | {x['insert'] or ', '.join(x['subject'])} | {x['words']} |")
open(os.path.join(HERE, 'PLANO.md'), 'w').write('\n'.join(md) + '\n')
print(len(sl), 'shots', len({s['take'] for s in sl}), 'takes', total, 'frames; mean %.2f min %.2f max %.2f' % (sum(lens) / len(lens), min(lens), max(lens)))
