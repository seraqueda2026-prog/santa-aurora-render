#!/usr/bin/env python3
"""Shot plan of "A descida" (single source). Run: python3 projeto/plan.py
Reads projeto/transcricao.json + projeto/blocos.json, writes projeto/shotlist.json, projeto/PLANO.md and
motor/src/videos/descida/{shots.ts,timeline.ts}.
Every shot is anchored on a BLOCK of the script (line index) and a word of that block, so a new narration only needs a new
transcricao.json: the cuts move with the words."""
import json, re, os, math, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'motor', 'src', 'videos', 'descida')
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
PEARLS = 3

def scene(set_, cast=None, **fx):
    """cast: who=(x, y, z, {opts}); fx given here persists for the whole scene"""
    global CUR
    CUR = {'set': set_, 'cast': {}, 'new': True, 'fx': fx}
    for who, c in (cast or {}).items():
        o = dict(c[3]) if len(c) > 3 else {}
        o.setdefault('e', 'neutral')
        if who == 'lia':
            o.setdefault('pearls', PEARLS)
        CUR['cast'][who] = {'x': c[0], 'y': c[1], 'z': c[2], **o}

STICKY = ('e', 'view', 'gaze', 'dir', 'pearls', 'ground', 'a', 'pr', 'roll', 'blue', 'glow')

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
            c['x'], c['y'], c['z'] = o['fr']
        x0, y0, z0 = c['x'], c['y'], c['z']
        x1, y1, z1 = o.get('to', (x0, y0, z0))
        p = {'p': [x0, y0, z0]}
        for k in STICKY:
            if c.get(k) not in (None, False):
                p[k] = c[k]
        if (x1, y1, z1) != (x0, y0, z0):
            p['to'] = [x1, y1, z1]
            p['d'] = o.get('d', 1.0)
            if 'after' in o:
                p['after'] = o['after']
        c['x'], c['y'], c['z'] = x1, y1, z1
        people[who] = p
    assert not chars, (b, w, 'unknown cast', list(chars))
    subs = [s.strip() for s in sub.split(',')]
    for s in subs:
        assert ':' in s or s in people, (b, w, s, list(people))
    new = st['new']
    st['new'] = False
    sid = 's%03d' % (len(SHOTS) + 1)
    take = sid if new else SHOTS[-1]['take']
    # close-ups of a thing: the cast stays out of the picture
    f = {**st['fx'], **(fx or {})}
    # framing: a face is never cut by the frame edge. A single of one person is either a clean single (the others are left
    # out: fx.solo) or, for a medium close-up of one of the divers, a two-shot with both faces and the hands.
    if len(subs) == 1 and subs[0] in people and len(people) > 1 and size in ('CU', 'MCU'):
        who = subs[0]
        needs_both = any(k in f for k in ('lose', 'grab', 'necklace', 'loose', 'linkin'))
        prev_two = bool(SHOTS) and len(SHOTS[-1]['subject']) == 2
        diver = who in ('nado', 'lia', 'nadok', 'liak')
        pair_ = [k for k in people if k in ('nado', 'lia', 'nadok', 'liak')]
        if diver and len(pair_) == 2 and (needs_both or (size == 'MCU' and not prev_two)):
            subs, size = pair_, 'MCU'
            az = math.copysign(max(8, abs(az)), az or 1)
        else:
            f['solo'] = who
            size = 'CU' if size == 'CU' else 'MCU'
    if size in ('CU', 'ECU') and all(s.startswith('prop:') for s in subs):
        f['hide'] = True
    # whoever is in the picture is part of the framing (never a passer-by half out of the frame)
    if 'solo' not in f and 'hide' not in f and people and (len(subs) > 1 or ':' in subs[0]):
        subs = subs + [k for k in people if k not in subs]
    # the camera only travels between two framings of the same people; anything else is a straight cut (nothing is
    # ever half in the picture on the way)
    if SHOTS and (SHOTS[-1]['subject'] != subs or SHOTS[-1]['fx'].get('solo') != f.get('solo')):
        take = sid
    cam = {'size': size, 'az': az, 'el': el, 'fov': fov, 'push': push, 'move': move, 'dur': dur, 'lead': lead}
    if all(s in ('prop:relogios', 'prop:tubarao', 'prop:abismo', 'prop:bau', 'prop:olho', 'prop:nome', 'prop:paredes') for s in subs):
        f['hide'] = True
        if subs == ['prop:abismo']:
            f.pop('dog', None)
    SHOTS.append({'id': sid, 'take': take, 'set': st['set'], 'wi': i, 'b': b, 'start': at(i), 'subject': subs,
                  'people': people, 'cam': cam, 'fx': f})

def INS(b, w, name, push=1.07, upto=None, fx=None):
    """insert illustration (own hard-cut take). upto = (block, word) where the drawing animation finishes"""
    i = wi(b, w)
    sid = 's%03d' % (len(SHOTS) + 1)
    f = dict(fx or {})
    f['ins'] = name
    end = wi(*upto) if upto else WB[b][-1]
    f['upto'] = round(W[end]['end'] * 30)
    SHOTS.append({'id': sid, 'take': sid, 'set': 'INS', 'wi': i, 'b': b, 'start': at(i), 'subject': ['set:INS'], 'people': {},
                  'cam': {'size': 'ECU', 'az': 0, 'el': 0, 'fov': 30, 'push': push, 'move': None, 'dur': 0.7, 'lead': 0.2}, 'fx': f})
    CUR['new'] = True

def SEC(label):
    return {'section': label}

# two divers holding hands (x distance 0.8)
def pair(dx=0.0, y=0.4, z=0.0, **o):
    return {'nado': (dx - 0.4, y - 0.02, z, dict(o.get('d', {}))), 'lia': (dx + 0.4, y + 0.03, z, dict(o.get('l', {})))}

def D(**k):
    return dict(**k)

# =================================================================== 5 m - A mao
PEARLS = 3
scene('RASO', pair(y=0.7, d={'e': 'puff'}, l={'e': 'neutral'}))
S(0, 0, 'set:RASO', 'WS', -8, 4, 40, 1.1, fx=SEC('5 m'), nado=D(e='puff', fr=(-0.4, 1.25, 0), to=(-0.4, 0.68, 0)), lia=D(fr=(0.4, 1.15, 0), to=(0.4, 0.73, 0)))
S(0, 'se', 'lia', 'MCU', -12, 2, cut=True, lia=D(e='neutral'))
S(1, 0, 'nado', 'MCU', 14, 2, cut=True, nado=D(e='shock', a='flail'))
S(1, 'me', 'nado,lia', 'MS', -6, 4, move='pullpush', nado=D(e='shock'))
S(2, 0, 'lia', 'CU', -14, 0, cut=True, lia=D(e='smirk'), nado=D(e='worried', a='float'))
S(3, 0, 'nado,lia', 'MS', 10, 2, nado=D(e='angry'))
S(4, 0, 'lia', 'MCU', -18, 2, cut=True, lia=D(e='smug'), nado=D(e='puff'))
S(4, 'fundo', 'nado,lia', 'MS', 4, -2, push=1.12, move='dolly')
S(5, 0, 'lia', 'CU', -8, 2, cut=True, lia=D(e='neutral'))
S(5, 'puxa', 'nado', 'CU', 10, 2, cut=True, nado=D(e='puff'))
S(6, 0, 'nado', 'MCU', 18, 4, move='dolly', nado=D(e='worried'))
S(7, 0, 'nado,lia', 'MS', -10, 3, move='arc', lia=D(e='angry'), nado=D(e='puff'))
S(7, 'agora', 'nado', 'CU', 6, 0, cut=True, nado=D(e='surprised'), fx={'kick': True})
S(8, 0, 'nado', 'MCU', -8, 2, move='dolly', nado=D(e='surprised'))
S(8, 'eu', 'set:RASO', 'FS', 12, 6, 40, 1.08, cut=True, nado=D(e='grin', a='cheer'), lia=D(e='smirk'))
S(8, 3, 'nado', 'CU', -10, 2, cut=True, nado=D(e='grin', a='float'))
S(9, 0, 'nado,lia', 'MS', 0, 4, cut=True, lia=D(e='neutral'), nado=D(e='happy'))
S(9, 'pagar', 'lia', 'CU', -16, 0, move='dolly', lia=D(e='smirk'))
S(10, 0, 'nado', 'MCU', 16, 2, cut=True, nado=D(e='surprised'))
S(10, 'eu', 'nado,lia', 'FS', 8, 5, move='pullpush', nado=D(e='worried', a='float'))
S(11, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='smug'))
INS(11, 'qual', 'senha', upto=(11, 'celular'))
S(12, 0, 'nado', 'MCU', 12, 2, nado=D(e='smug'), lia=D(e='neutral'))
S(12, 'e', 'nado', 'CU', 4, 1, push=1.14, move='dolly', nado=D(e='worried'))
S(12, 'como', 'nado,lia', 'MS', -6, 3, cut=True, fx={'lose': 'senha'}, nado=D(e='shock'), lia=D(e='neutral', pearls=4))
PEARLS = 4
S(13, 0, 'lia', 'CU', -10, 1, cut=True, lia=D(e='neutral'), nado=D(e='worried'))
S(13, 'quer', 'nado,lia', 'MS', -18, 4, move='arc', lia=D(e='smirk'))
S(13, 'ver', 'set:RASO', 'FS', 0, 12, 40, 1.1, cut=True)
S(14, 0, 'nado', 'MCU', 20, 2, cut=True, nado=D(e='worried'))
S(15, 0, 'lia', 'MCU', -8, 2, cut=True, lia=D(e='sad'))
S(15, 'o', 'lia', 'CU', -14, 0, push=1.1, move='dolly', lia=D(e='neutral'))
S(15, 'so', 'nado,lia', 'FS', 6, 14, move='pullpush', lia=D(e='neutral'), nado=D(e='worried'))
S(16, 0, 'nado', 'CU', 10, 2, cut=True, nado=D(e='angry'))
S(17, 0, 'lia', 'MCU', -20, 3, cut=True, lia=D(e='smirk'))

# =================================================================== 50 m - O jardim vivo
scene('JARDIM', pair(dx=-0.5, y=0.45, d={'e': 'surprised'}), turtle=True, fg=True)
S(18, 0, 'set:JARDIM', 'WS', -10, 6, 42, 1.14, fx=SEC('50 m'), nado=D(fr=(-1.0, 1.15, 0), to=(-0.9, 0.43, 0), e='surprised'), lia=D(fr=(-0.2, 1.2, 0), to=(-0.1, 0.48, 0), e='happy'))
S(18, 'coisa', 'nado', 'MCU', 14, 2, cut=True, nado=D(e='grin'))
S(18, 'aquela', 'prop:tartaruga', 'MS', -4, 2, cut=True)
S(18, 'olhando', 'nado,lia', 'MS', 10, 3, cut=True, nado=D(e='worried', gaze=(1.5, 1.3, -0.3)))
S(19, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='smirk'), nado=D(e='neutral', gaze=None))
S(19, 'novo', 'prop:casco', 'MS', 0, 2, push=1.1, cut=True)
S(20, 0, 'nado', 'CU', 12, 2, cut=True, nado=D(e='worried'))
S(21, 0, 'lia', 'CU', -12, 2, cut=True, lia=D(e='smug'))
S(22, 0, 'nado', 'MCU', 8, 2, cut=True, nado=D(e='surprised', gaze=(1.5, 1.3, -0.3)))
S(22, 'casco', 'prop:casco', 'CU', 6, 4, push=1.12, cut=True)
S(22, 'igual', 'nado,lia', 'MS', -8, 3, cut=True, nado=D(e='shock', gaze=None), lia=D(e='neutral'))
S(23, 0, 'lia', 'MCU', -16, 2, cut=True, lia=D(e='smirk'))
S(23, 'desce', 'nado,lia', 'FS', 4, 8, move='pullpush', lia=D(e='happy'), nado=D(e='worried'))
scene('ATALHO', {'nado': (-0.38, 0.86, 0.02), 'lia': (0.40, 0.90, 0.02)}, school=True)
S(24, 0, 'nado,lia', 'FS', -10, 6, cut=True, lia=D(e='happy'), nado=D(e='worried'))
S(24, 'ela', 'prop:atalho', 'MS', 14, 2, move='arc')
S(25, 0, 'nado', 'MCU', 16, 0, cut=True, nado=D(e='grin', a='cheer'))
S(25, 'montanha', 'set:ATALHO', 'FS', -14, 2, 40, 1.1, cut=True, lia=D(e='closed'))
S(25, 'voando', 'nado,lia', 'MS', 8, -3, cut=True, nado=D(e='grin', a='cheer'), lia=D(e='happy'))
S(26, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='happy'), nado=D(a='float', e='happy'))
S(26, 'la', 'set:ATALHO', 'FS', 10, 12, 42, 1.14, cut=True, lia=D(e='sad'), nado=D(e='neutral'))
scene('BALEIA', pair(dx=0.7, y=0.35), fg=True)
S(27, 0, 'nado', 'MCU', -14, 2, cut=True, nado=D(e='surprised', gaze=(-2.0, 2.2, -4)), lia=D(e='neutral'))
S(27, 'baleias', 'prop:baleia', 'MS', 0, 0, 40, 1.08, cut=True)
S(27, 'cantando', 'set:BALEIA', 'WS', 8, 2, 42, 1.08, move='pullpush', nado=D(e='happy', a='point'))
S(28, 0, 'lia', 'CU', 12, 2, cut=True, lia=D(e='worried'), nado=D(a='float'))
S(28, 'e', 'nado,lia', 'MS', -10, 3, move='arc', lia=D(e='neutral'), nado=D(e='worried', gaze=None))
S(28, 'chamando', 'prop:baleia', 'FS', -6, 2, 40, 1.14, cut=True, fx={'pass': True})
S(29, 0, 'nado', 'CU', -8, 2, cut=True, nado=D(e='worried'))
S(30, 0, 'lia', 'MCU', 14, 2, cut=True, lia=D(e='sad'))
S(30, 'pagar', 'set:BALEIA', 'FS', -8, 4, 40, 1.12, cut=True, fx={'pass': True})
S(31, 0, 'nado', 'MCU', 10, 2, cut=True, nado=D(e='shock'), lia=D(e='neutral'), fx={'lose': 'pudim', 'kick': True})
S(31, 'essa', 'nado,lia', 'MS', -6, 3, move='pullpush', lia=D(pearls=5), nado=D(e='worried'))
PEARLS = 5
S(32, 0, 'lia', 'CU', 8, 2, cut=True, lia=D(e='neutral'))
INS(32, 'pudim', 'pudim', upto=(33, 'so'))
S(33, 'so', 'nado', 'CU', -10, 2, nado=D(e='sad'))
S(34, 0, 'lia', 'MCU', -16, 2, cut=True, lia=D(e='sad', glow=1))
S(35, 0, 'nado,lia', 'MS', 8, 3, cut=True, nado=D(e='surprised'), lia=D(e='neutral'))
INS(35, 'lembrancas', 'colar', upto=(36, 'guardar'))
S(36, 'alguem', 'lia', 'CU', -8, 2, lia=D(e='sad', glow=0.5))
S(37, 0, 'nado', 'MCU', 16, 2, cut=True, nado=D(e='angry'))
S(37, 'so', 'nado,lia', 'MS', -12, 3, move='arc', nado=D(e='worried', a='offer'))
S(38, 0, 'lia', 'CU', -14, 1, cut=True, lia=D(e='worried'), nado=D(a='float'))
INS(38, 'lembranca', 'mae_perola', upto=(38, 'dissolve'))
S(38, 'quer', 'lia', 'MCU', -6, 2, lia=D(e='neutral'))
S(39, 0, 'nado', 'CU', 10, 2, cut=True, nado=D(e='sad'))
S(39, 'mas', 'nado,lia', 'FS', -6, 5, move='pullpush', nado=D(e='neutral'), lia=D(e='happy', glow=0))

# =================================================================== 150 m - O ladrao
scene('LADRAO', {'nado': (-0.55, 0.36, 0), 'lia': (-1.33, 0.42, 0)}, octo=True, grab=True, fg=True)
S(40, 0, 'nado,prop:polvo', 'MS', 0, 3, cut=True, fx={**SEC('150 m'), 'kick': True}, nado=D(e='shock', a='flail'), lia=D(e='worried'))
S(40, 'devolve', 'nado', 'CU', 12, 2, cut=True, nado=D(e='rage'))
S(40, 'isso', 'prop:polvo', 'MS', -8, 2, cut=True)
S(41, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='angry'))
S(41, 'tentaculo', 'set:LADRAO', 'FS', 0, 5, 40, 1.08, move='pullpush', nado=D(e='rage'), lia=D(e='worried', to=(-1.25, 0.42, 0)))
scene('LADRAO', {'nado': (-0.4, 0.36, 0), 'lia': (0.4, 0.42, 0)}, octo='far', fg=True)
S(42, 0, 'nado', 'MCU', 10, 2, cut=True, nado=D(e='sad'), lia=D(e='neutral', pearls=6))
PEARLS = 6
S(42, 'parte', 'nado,lia', 'MS', -10, 4, move='arc', fx={'lose': 'cachorro'}, nado=D(e='sad', a='slump'))
scene('ABISMO', pair(dx=-0.7, y=0.35), dog='swim')
S(43, 0, 'prop:cao', 'MS', -10, 3, cut=True)
S(43, 'de', 'nado,lia', 'MS', 8, 3, cut=True, nado=D(e='happy', gaze=(0.95, 0.9, 0)), lia=D(e='neutral'))
S(44, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='sad', gaze=(-1.1, 1.0, 0)))
S(44, 'pacoca', 'prop:cao', 'CU', 4, 2, push=1.1, cut=True, fx={'dog': 'swim'})
S(45, 0, 'nado', 'CU', 12, 2, cut=True, nado=D(e='neutral', gaze=None), lia=D(e='sad', gaze=None))
S(46, 0, 'set:ABISMO', 'FS', 6, 8, 40, 1.08, cut=True, fx={'dog': 'point'}, nado=D(e='surprised', gaze=(2.5, 0.3, -1)))
S(46, 'apontando', 'prop:cao', 'MS', 0, 3, cut=True, fx={'dog': 'point'})
S(46, 'abismo', 'prop:abismo', 'MS', -10, 10, push=1.14, cut=True, fx={'dog': 'point'})
S(47, 0, 'lia', 'CU', -10, 2, cut=True, fx={'dog': 'point'}, lia=D(e='neutral'), nado=D(gaze=None, e='neutral'))
S(47, 'quem', 'prop:abismo', 'CU', 8, 8, push=1.14, cut=True, fx={'dog': 'point'})
S(48, 0, 'nado', 'MCU', 14, 2, cut=True, fx={'dog': 'point'}, nado=D(e='happy'))
S(48, 'entao', 'nado,lia', 'MS', -8, 3, move='pullpush', fx={'dog': 'point'}, nado=D(e='grin', a='cheer'))
S(49, 0, 'lia', 'MCU', -16, 2, cut=True, lia=D(e='worried'), nado=D(a='float'))
S(50, 0, 'nado', 'CU', 10, 2, cut=True, nado=D(e='worried'))
S(50, 'mas', 'nado,lia', 'MS', 6, 0, move='arc', fx={'dog': 'point'}, nado=D(e='proud'), lia=D(e='happy'))
S(50, 'faltando', 'set:ABISMO', 'FS', -8, 10, 40, 1.12, cut=True, fx={'dog': 'point'})
scene('ESTRADA', pair(y=0.4))
S(51, 0, 'set:ESTRADA', 'FS', 0, 8, 42, 1.14, cut=True, nado=D(e='surprised'), lia=D(e='neutral'))
S(51, 'iluminando', 'prop:luzes', 'MS', -12, 6, move='arc')
S(51, 'gente', 'nado', 'MCU', 14, 2, cut=True, nado=D(e='happy'))
S(52, 0, 'lia', 'CU', -12, 2, cut=True, lia=D(e='worried'), nado=D(e='neutral'))
S(52, 'pro', 'set:ESTRADA', 'FS', 10, 2, 42, 1.06, cut=True, fx={'behind': True}, nado=D(e='shock'))

# =================================================================== 300 m - A cidade
PEARLS = 7
scene('CIDADE', pair(y=0.35, d={'e': 'surprised'}))
S(53, 0, 'set:CIDADE', 'WS', -10, 6, 42, 1.12, fx=SEC('300 m'), nado=D(fr=(-0.4, 1.5, 0), to=(-0.4, 0.33, 0), e='surprised'), lia=D(fr=(0.4, 1.55, 0), to=(0.4, 0.38, 0), e='neutral'))
S(53, 'tem', 'nado', 'MCU', 16, 2, cut=True, nado=D(e='grin'))
S(53, 'rua', 'set:CIDADE', 'FS', 14, 4, 40, 1.1, cut=True, nado=D(a='point', e='happy'))
S(54, 0, 'lia', 'CU', -10, 2, cut=True, lia=D(e='worried', a='float'), nado=D(a='float', e='neutral'))
S(54, 'eles', 'nado,lia', 'MS', 8, 3, move='arc')
scene('PRACA', {'nado': (-0.45, 0.35, 0), 'lia': (0.35, 0.4, 0), 't1': (-1.9, 0.0, -1.0, {'ground': True, 'a': 'sweep', 'pr': 'vassoura'}), 't2': (1.9, 0.0, -1.1, {'ground': True, 'a': 'sweep', 'pr': 'vassoura'})})
S(55, 0, 'set:PRACA', 'FS', 0, 6, 40, 1.08, cut=True, nado=D(e='surprised'))
S(55, 'relogios', 'prop:relogios', 'MS', 0, 0, push=1.14, cut=True)
S(56, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='sad'), nado=D(e='worried'))
S(56, 'ai', 'prop:relogios', 'FS', 8, -4, push=1.06, cut=True)
S(56, 'amanha', 'nado,lia', 'MS', -8, 3, cut=True)
scene('CIDADE', {'nado': (-0.75, 0.25, 0.1), 'lia': (-1.55, 0.35, 0), 't3': (0.35, 0.0, 0.0, {'ground': True, 'a': 'sweep', 'pr': 'vassoura'})})
S(57, 0, 'nado,t3', 'MS', 6, 3, cut=True, nado=D(e='happy', a='wave'), t3=D(e='neutral'))
S(57, 2, 't3', 'MCU', -12, 2, cut=True, t3=D(e='neutral'))
S(57, 'qual', 'nado', 'CU', 14, 2, cut=True, nado=D(e='worried', a='float'))
scene('PRACA', {'nado': (-0.75, 0.3, 0), 'lia': (-1.55, 0.36, -0.1), 'senhora': (0.55, 0.0, -0.1, {'ground': True})})
S(58, 0, 'senhora', 'MCU', -14, 3, cut=True, senhora=D(e='happy'))
S(59, 0, 'nado', 'CU', 12, 2, cut=True, nado=D(e='surprised'))
S(59, 'nunca', 'nado,senhora', 'MS', 0, 3, cut=True, nado=D(e='worried'))
S(60, 0, 'senhora', 'CU', -8, 2, cut=True, senhora=D(e='sad'))
S(60, 'quem', 'set:PRACA', 'FS', -8, 5, 40, 1.1, cut=True)
S(60, 'nao', 'senhora', 'MCU', -18, 2, cut=True)
S(61, 0, 'nado,senhora', 'MS', 8, 3, cut=True, nado=D(e='neutral'), senhora=D(e='neutral'))
S(62, 0, 'senhora', 'MCU', -10, 2, cut=True, senhora=D(e='surprised'))
S(62, 'eu', 'senhora', 'CU', -16, 2, push=1.1, move='dolly', senhora=D(e='closed'))
S(62, 'mas', 'nado,senhora', 'MS', 6, 3, cut=True, senhora=D(e='happy', a='hold', pr='foto'), nado=D(e='neutral'))
INS(62, 'foto', 'foto', upto=(64, 'bom'))
S(64, 'ela', 'senhora', 'CU', -6, 2, senhora=D(e='closed', a='hold', pr='foto'))
S(65, 0, 'nado,lia', 'MS', 8, 3, cut=True, nado=D(e='sad'), lia=D(e='sad'), senhora=D(a='idle', pr=None))
S(65, 'pagou', 'set:PRACA', 'FS', 12, 8, 40, 1.08, cut=True)
S(66, 0, 'lia', 'CU', -12, 2, cut=True, lia=D(e='sad'))
S(67, 0, 'nado', 'MCU', 16, 2, cut=True, nado=D(e='worried'))
S(67, 'eu', 'lia', 'MCU', -10, 2, cut=True, lia=D(e='neutral', glow=0.5))
S(68, 0, 'senhora', 'CU', 8, 2, cut=True, senhora=D(e='sad'))
S(68, 'nao', 'lia', 'CU', -6, 0, push=1.14, cut=True, lia=D(e='closed', glow=0))
S(69, 0, 'nado,lia', 'MS', -8, 3, cut=True, nado=D(e='surprised'))
S(70, 0, 'lia', 'CU', -14, 2, cut=True, lia=D(e='sad'))
S(70, 'agora', 'nado,lia', 'FS', 10, 5, cut=True, fx={'kick': True}, lia=D(e='worried', a='swim', to=(-2.5, 1.2, 0), after=0.2), nado=D(e='surprised', to=(-1.7, 1.1, 0), after=0.2))

# =================================================================== 500 m - O tubarao
PEARLS = 7
scene('TUBARAO', pair(dx=-0.9, y=0.55))
S(71, 0, 'set:TUBARAO', 'FS', -8, 4, 42, 1.12, fx={**SEC('500 m'), 'shark': {'p': [4.4, 1.9, -2.4], 'to': [2.4, 1.6, -1.2]}}, nado=D(e='shock', gaze=(2.5, 1.6, -1)), lia=D(e='worried'))
S(71, 'eu', 'nado', 'CU', 12, 2, cut=True, nado=D(e='shock'))
S(72, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='worried'))
S(72, 'pior', 'prop:tubarao', 'MS', -6, 0, cut=True, fx={'shark': {'p': [1.9, 1.55, -0.5], 'to': [1.4, 1.55, -0.5], 'open': 1}, 'kick': True})
S(72, 'so', 'nado,lia', 'MS', 8, 3, cut=True, fx={'shark': {'p': [2.9, 1.7, -2.2], 'to': [2.4, 1.6, -2.0]}}, nado=D(e='worried', gaze=(2.5, 1.6, -1)))
S(73, 0, 'lia', 'CU', -8, 2, cut=True, lia=D(e='worried', glow=0.5))
S(73, 'nao', 'set:TUBARAO', 'FS', 10, 5, 40, 1.06, cut=True, fx={'shark': {'p': [3.4, 2.3, -2], 'to': [-2.4, 2.3, -2]}})
S(74, 0, 'nado', 'MCU', 14, 2, cut=True, nado=D(e='worried', gaze=None))
S(75, 0, 'lia', 'CU', -14, 2, cut=True, lia=D(e='sad'))
S(76, 0, 'lia', 'MCU', -6, 2, cut=True, lia=D(e='surprised', glow=1), nado=D(e='surprised'))
scene('TUBARAO', {'nado': (-1.05, 0.6, 0), 'lia': (0.9, 0.55, 0, {'glow': 1})}, nolink=True)
S(77, 0, 'nado', 'MCU', 10, 2, cut=True, fx={'kick': True}, nado=D(e='shock', a='choke', blue=True), lia=D(e='worried'))
S(77, 'nao', 'nado', 'CU', 4, 0, push=1.16, move='dolly', nado=D(e='shock', a='choke', blue=True))
S(78, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='angry', a='offer'))
S(78, 'rapido', 'nado,lia', 'FS', 0, 5, move='pullpush', nado=D(e='shock', a='choke', blue=True))
S(79, 0, 'nado', 'CU', 14, 2, cut=True, fx={'necklace': {'p': [-0.2, 0.75, 0.1]}}, nado=D(e='shock', a='choke', blue=True), lia=D(pearls=0, e='surprised'))
S(79, 'ele', 'set:TUBARAO', 'FS', -6, 3, 40, 1.08, cut=True, fx={'necklace': {'p': [-0.1, 1.7, 0.0], 'to': [0.1, 1.6, 0.0]}, 'shark': {'p': [2.9, 1.65, -0.4], 'to': [1.5, 1.6, -0.3], 'open': 2}}, nado=D(a='swim', view='side', dir=1, roll=-0.5, to=(-0.65, 0.9, 0)))
S(80, 0, 'lia', 'MCU', -10, 2, cut=True, lia=D(e='angry', a='offer'), nado=D(view=None, dir=None, roll=0, a='choke', blue=True))
S(80, 'pega', 'nado,lia', 'MS', 6, 3, cut=True, fx={'necklace': {'p': [0.0, 1.75, -0.2]}}, lia=D(e='angry', a='offer'), nado=D(e='worried', a='offer'))
S(81, 0, 'nado', 'CU', -10, 2, cut=True, nado=D(e='angry', a='flail', blue=True), fx={'necklace': {'p': [-0.4, 1.6, -0.3]}})
S(81, 'eu', 'set:TUBARAO', 'FS', 10, 2, 40, 1.12, cut=True, fx={'necklace': {'p': [-0.35, 1.65, 0.0]}, 'shark': {'p': [2.6, 1.9, -0.9], 'to': [1.9, 1.8, -0.9], 'open': 1}}, nado=D(a='offer', e='angry'))
scene('TUBARAO', pair(dx=-0.5, y=0.55, l={'glow': 0}))
PEARLS = 7
S(82, 0, 'nado,lia', 'MS', -4, 3, cut=True, fx={'linkin': False}, nado=D(e='closed', a='float', blue=False), lia=D(e='neutral', a='float', pearls=7))
S(82, 'comigo', 'lia', 'CU', -10, 2, cut=True, lia=D(e='closed'))
S(82, 'pronto', 'nado', 'CU', 8, 2, cut=True, nado=D(e='surprised'))
S(83, 0, 'nado', 'MCU', -12, 2, move='dolly', nado=D(e='tired'))
S(83, 'quase', 'nado,lia', 'MS', 10, 4, move='pullpush', nado=D(e='tired'), lia=D(e='worried'))
S(84, 0, 'lia', 'MCU', -16, 2, cut=True, lia=D(e='angry'))
S(84, 'na', 'lia', 'CU', -6, 0, push=1.12, move='dolly', lia=D(e='sad'))
S(85, 0, 'nado', 'MCU', 14, 2, cut=True, fx={'loose': {'mem': 'bike', 'p': [0.7, 2.0, -0.2], 'to': [1.2, 1.9, -0.2]}, 'shark': {'p': [3.2, 1.8, -0.9], 'to': [2.6, 1.7, -0.8], 'open': 1}}, nado=D(e='worried', gaze=(1.5, 1.8, 0)))
S(85, 'engoliu', 'prop:tubarao', 'MS', 6, 0, cut=True, fx={'loose': {'mem': 'bike', 'p': [0.0, 1.5, -0.4], 'to': [0.62, 1.47, -0.45], 's': 1.3}, 'shark': {'p': [1.8, 1.55, -0.5], 'to': [1.45, 1.55, -0.5], 'open': 2}})
S(86, 0, 'lia', 'CU', -8, 2, cut=True, lia=D(e='sad'), nado=D(gaze=None))
INS(86, 'seu', 'bicicleta', upto=(86, 'sozinho'))
S(87, 0, 'nado', 'CU', 10, 2, nado=D(e='surprised'), lia=D(e='sad'))
S(88, 0, 'lia', 'MCU', -14, 2, cut=True)
S(88, 'essa', 'nado,lia', 'FS', 6, 10, move='pullpush', nado=D(e='sad', a='slump'), fx={'shark': {'p': [-0.5, 2.6, -3.5], 'to': [4.5, 2.8, -3.5], 's': 0.8, 'flip': True}})
S(89, 0, 'nado', 'MCU', 12, 2, cut=True, nado=D(e='neutral', a='float'))
S(89, 'colar', 'nado,lia', 'MS', -8, 3, move='arc')
S(90, 0, 'lia', 'CU', -16, 2, cut=True, lia=D(e='closed'))
S(91, 0, 'nado', 'CU', 14, 2, cut=True, nado=D(e='worried'))
S(92, 0, 'lia', 'CU', -6, 2, push=1.12, cut=True, lia=D(e='sad', glow=0.5))
S(92, 'anda', 'set:TUBARAO', 'FS', -6, 4, 40, 1.08, cut=True, lia=D(e='neutral', glow=0, to=(0.9, 0.75, 0)), nado=D(to=(0.1, 0.72, 0), e='neutral'))

# =================================================================== 650 m - A isca
PEARLS = 7
scene('ISCA', {'nado': (-0.85, 0.35, 0), 'lia': (-1.65, 0.4, -0.05), 'maef': (1.3, 0.25, -0.65, {'e': 'happy', 'a': 'wave'})}, nolink=False)
S(93, 0, 'nado,maef', 'MS', -6, 2, cut=True, fx=SEC('650 m'), nado=D(e='surprised', gaze=(1.3, 1.2, -0.6)), maef=D(e='happy', a='wave'), lia=D(e='neutral'))
S(93, 'ela', 'maef', 'MCU', -10, 2, cut=True, maef=D(e='happy', a='reach'))
S(94, 0, 'lia', 'MCU', 14, 2, cut=True, lia=D(e='shock'))
S(94, 'olha', 'set:ISCA', 'FS', 0, 4, 42, 1.08, cut=True, fx={'reveal': 0.35})
S(95, 0, 'maef', 'MS', 6, 0, cut=True, maef=D(e='happy', a='hold', pr='xicara'), nado=D(to=(-0.35, 0.35, 0)), lia=D(to=(-1.15, 0.4, -0.05)))
S(95, 'eu', 'nado', 'CU', 14, 2, cut=True, nado=D(e='happy', a='offer', to=(-0.1, 0.35, 0), d=1.0))
S(96, 0, 'lia', 'CU', -10, 2, cut=True, lia=D(e='worried'), nado=D(to=(0.0, 0.35, 0)))
S(96, 'com', 'prop:peixao', 'MS', -8, 2, cut=True, fx={'reveal': 1.0, 'mouth': 1, 'kick': True})
S(97, 0, 'nado', 'MCU', 8, 2, cut=True, fx={'reveal': 0.6}, nado=D(e='sad', a='float'), maef=D(a='idle', e='neutral'))
S(98, 0, 'lia', 'MCU', -12, 2, cut=True, fx={'reveal': 0.8}, lia=D(e='sad'))
S(98, 'em', 'maef', 'CU', 0, 2, push=1.12, cut=True, fx={'reveal': 0.35}, maef=D(e='sad'))
scene('ISCA', {'nado': (0.0, 0.45, 0), 'lia': (-0.8, 0.5, -0.05)}, reveal=1.0, mouth=1, lureoff=True)
S(98, 'nada', 'set:ISCA', 'FS', -8, 3, 40, 1.06, cut=True, fx={'kick': True}, nado=D(e='shock', a='swim', view='side', dir=-1, roll=0.55, to=(-1.5, 1.0, 0)), lia=D(e='angry', a='swim', view='side', dir=-1, roll=0.55, to=(-2.3, 1.1, 0)))
scene('ISCA', pair(dx=-0.9, y=0.55), lureoff=False, reveal=0.25, mouth=0)
S(99, 0, 'nado', 'MCU', 12, 2, cut=True, nado=D(e='worried', gaze=(1.3, 1.6, -0.6)), lia=D(e='neutral'))
S(99, 'quantos', 'set:ISCA', 'FS', -4, 6, 40, 1.1, cut=True)
S(100, 0, 'lia', 'CU', -12, 2, cut=True, lia=D(e='sad'))
S(100, 'e', 'prop:isca', 'MS', 6, 0, push=1.16, cut=True, fx={'reveal': 0.7})

# =================================================================== 800 m - O navio
PEARLS = 7
scene('NAVIO', pair(dx=-2.1, y=0.45), fg=True)
S(101, 0, 'set:NAVIO', 'WS', -10, 4, 42, 1.14, fx=SEC('800 m'), nado=D(e='surprised', gaze=(0.4, 1.5, -2.6)), lia=D(e='neutral'))
S(101, 'nome', 'prop:nome', 'MS', 0, 0, push=1.12, cut=True)
S(102, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='sad'), nado=D(gaze=None, e='neutral'))
S(102, 'eu', 'prop:nome', 'CU', 10, 2, push=1.08, cut=True)
S(102, 'pra', 'lia', 'CU', -6, 2, cut=True, lia=D(e='closed'))
scene('PORAO', pair(dx=0.0, y=0.5), mast=True)
S(103, 0, 'set:PORAO', 'FS', 8, 6, 40, 1.08, cut=True, nado=D(fr=(-1.35, 1.7, 0), to=(-0.5, 0.48, 0), e='neutral'), lia=D(fr=(-0.55, 1.75, 0), to=(0.3, 0.53, 0), e='worried'))
S(103, 'e', 'lia', 'MCU', -12, 2, cut=True, lia=D(e='worried'))
S(104, 0, 'prop:paredes', 'MS', 0, 0, push=1.12, cut=True, nado=D(fr=(-1.9, 0.48, 0)), lia=D(fr=(1.9, 0.53, 0)))
S(104, 'ele', 'nado', 'MCU', 16, 2, cut=True, lia=D(fr=(0.3, 0.53, 0)), nado=D(fr=(-0.5, 0.48, 0), e='surprised', gaze=(0.0, 1.9, -1.8)))
S(104, 7, 'nado,lia', 'MS', -8, 3, cut=True, nado=D(e='worried', gaze=None))
S(105, 0, 'lia', 'CU', -10, 2, cut=True, lia=D(e='sad'))
S(105, 'sempre', 'set:PORAO', 'FS', -10, 4, 40, 1.1, cut=True)
S(106, 0, 'nado', 'CU', 12, 2, cut=True, nado=D(e='worried'))
S(107, 0, 'lia', 'CU', -4, 2, push=1.14, cut=True, lia=D(e='neutral'))
INS(107, 'dez', 'dez', upto=(107, 'anos'))
S(108, 0, 'nado', 'MCU', 14, 2, cut=True, nado=D(e='shock'), lia=D(e='neutral'))
S(108, 'voce', 'nado,lia', 'MS', -10, 3, move='arc', nado=D(e='surprised'))
INS(109, 0, 'dias', upto=(109, 'hoje'))
S(109, 'hoje', 'lia', 'CU', -8, 2, lia=D(e='sad'), nado=D(e='shock'))
S(110, 0, 'nado', 'MCU', 18, 2, cut=True, nado=D(e='surprised'))
INS(110, 'celular', 'turma', upto=(110, 'molhado'))
S(111, 0, 'lia', 'MCU', -14, 2, lia=D(e='happy'), nado=D(e='worried'))
S(111, 'precisava', 'lia', 'CU', -8, 0, push=1.12, move='dolly', lia=D(e='sad'))
S(112, 0, 'nado', 'CU', 10, 2, cut=True, nado=D(e='worried'))
S(112, 'livia', 'nado,lia', 'MS', 4, 3, cut=True, nado=D(e='angry'))
S(113, 0, 'nado', 'MCU', -10, 2, cut=True, nado=D(e='shock', a='headhands'), lia=D(e='sad'))
S(113, 'livia', 'nado', 'CU', 8, 2, push=1.16, move='dolly', nado=D(e='sad', a='headhands'))
S(114, 0, 'lia', 'CU', -12, 2, cut=True, lia=D(e='sad'), nado=D(a='float'))
S(115, 0, 'nado', 'MCU', 16, 2, cut=True, nado=D(e='worried'))
S(115, 'canta', 'nado,lia', 'MS', -6, 3, move='pullpush', nado=D(e='sad'))
S(115, 'briga', 'nado', 'CU', -8, 2, cut=True)
S(116, 0, 'lia', 'MCU', -10, 2, cut=True, lia=D(e='happy'))
INS(116, 'enquanto', 'cafe', upto=(116, 'desafinada'))
S(116, 'ta', 'lia', 'CU', -14, 2, lia=D(e='neutral', glow=1), nado=D(e='surprised'))
S(117, 0, 'nado', 'CU', 12, 2, cut=True, nado=D(e='surprised'), lia=D(glow=0))
S(118, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='sad'))
INS(118, 'foram', 'colar', upto=(118, 'tempo'))
S(119, 0, 'nado', 'MCU', 10, 2, cut=True, nado=D(e='angry'), lia=D(e='worried'))
S(119, 'voce', 'nado', 'CU', 14, 2, push=1.14, move='dolly', nado=D(e='rage', a='point'))
S(119, 0.72, 'nado,lia', 'FS', -8, 5, cut=True, nado=D(e='rage', a='flail'), lia=D(e='sad'))
S(120, 0, 'lia', 'CU', -6, 2, cut=True, lia=D(e='neutral'), nado=D(a='float', e='angry'))
S(120, 'depois', 'nado,lia', 'MS', 6, 3, move='pullpush', lia=D(e='sad'))

# =================================================================== 1.000 m - O tesouro
PEARLS = 7
scene('BAU', {'nado': (-0.95, 0.38, 0), 'lia': (0.95, 0.45, 0)}, open=False, nolink=True)
S(121, 0, 'set:BAU', 'FS', 0, 8, 40, 1.08, fx={**SEC('1.000 m'), 'open': False}, nado=D(e='neutral', gaze=(0, 0.6, 0)), lia=D(e='neutral', gaze=(0, 0.6, 0)))
scene('BAU', {'nado': (-0.95, 0.38, 0, {'gaze': (0, 0.8, 0)}), 'lia': (0.95, 0.45, 0, {'gaze': (0, 0.8, 0)})}, open=True, nolink=True, mem='mao')
S(121, 'so', 'prop:bau', 'MS', 0, 10, push=1.12, cut=True)
S(122, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='happy', gaze=None))
S(123, 0, 'nado', 'MCU', 14, 2, cut=True, nado=D(e='angry', gaze=None))
S(124, 0, 'lia', 'CU', -10, 2, cut=True, lia=D(e='neutral'))
S(124, 'comecou', 'prop:bau', 'CU', 6, 8, push=1.16, cut=True)
S(125, 0, 'nado', 'CU', 12, 2, cut=True, nado=D(e='surprised', gaze=(0, 0.9, 0)))
S(125, 'davi', 'prop:bau', 'MS', -8, 6, cut=True, fx={'mem': 'nome'})
S(126, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='neutral'))
S(126, 'nela', 'nado,lia', 'MS', 0, 4, cut=True, nado=D(a='offer', e='worried', to=(-0.7, 0.4, 0)))
INS(127, 0, 'afogando', upto=(129, 'vida'), fx={'section': None})
S(128, 0, 'lia', 'CU', -8, 2, cut=True, lia=D(e='sad', gaze=None), nado=D(a='float', e='closed'))
INS(129, 0, 'oferta', upto=(129, 'cima'))
scene('BAU', pair(dx=0.0, y=0.75, z=0.2), open=True, mem='mao')
S(130, 0, 'nado', 'CU', 10, 2, cut=True, nado=D(e='surprised', a='float'))
S(131, 0, 'lia', 'CU', -10, 2, push=1.14, cut=True, lia=D(e='happy'))
S(132, 0, 'nado', 'MCU', 14, 2, cut=True, nado=D(e='sad'))
INS(132, 'sonhando', 'sonho', upto=(132, 'pesadelo'))
S(133, 0, 'lia', 'MCU', -12, 2, lia=D(e='neutral'), nado=D(e='neutral'))
S(133, 'por', 'nado,lia', 'MS', 6, 3, move='arc', nado=D(e='sad'))
S(134, 0, 'nado', 'CU', -8, 2, cut=True, nado=D(e='surprised'))
S(135, 0, 'lia', 'MCU', -10, 2, cut=True, lia=D(e='sad'))
S(135, 'esquecendo', 'lia', 'CU', -16, 2, push=1.1, move='dolly', lia=D(e='worried'))
S(135, 'amanha', 'set:BAU', 'FS', -10, 10, 40, 1.08, cut=True, lia=D(e='sad'), nado=D(e='sad'))
S(135, 'queria', 'lia', 'MCU', 14, 2, cut=True, lia=D(e='happy'))
S(136, 0, 'nado,lia', 'MS', -6, 3, cut=True, nado=D(e='neutral'), lia=D(e='neutral'))
S(137, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='happy', a='hold', pr='colar', pearls=0), nado=D(e='surprised'))
S(137, 'guardei', 'lia', 'CU', -6, 2, move='dolly', lia=D(e='sad'))
S(137, 'coloca', 'nado,lia', 'MS', 4, 3, cut=True, fx={'nolink': True}, lia=D(a='offer', e='happy', pr='colar'), nado=D(a='offer'))
S(138, 0, 'nado', 'CU', 12, 2, cut=True, nado=D(e='happy', a='hold', pr='colar'), lia=D(a='float', pr=None, e='happy'))
S(138, 'pudim', 'nado', 'MCU', -8, 2, move='pullpush', nado=D(e='grin'))
S(139, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='neutral'))
S(139, 'menos', 'lia', 'CU', -8, 2, push=1.08, move='dolly', lia=D(e='sad'))
S(139, 'voce', 'set:BAU', 'FS', 8, 8, 40, 1.1, cut=True, nado=D(e='neutral'))
S(140, 0, 'nado', 'CU', 10, 2, cut=True, nado=D(e='worried'))
S(141, 0, 'lia', 'CU', -10, 2, push=1.14, cut=True, lia=D(e='happy'))
S(142, 0, 'nado', 'MCU', 16, 2, cut=True, nado=D(e='worried'))
S(143, 0, 'lia', 'CU', -4, 2, push=1.16, cut=True, lia=D(e='sad'))
scene('PRACA', {'lia': (0.0, 0.0, -0.1, {'ground': True, 'a': 'sweep', 'pr': 'vassoura', 'e': 'neutral', 'pearls': 0}), 't1': (-1.8, 0.0, -1.0, {'ground': True, 'a': 'sweep', 'pr': 'vassoura'}), 't4': (1.8, 0.0, -1.1, {'ground': True, 'a': 'sweep', 'pr': 'vassoura'})})
S(144, 0, 'set:PRACA', 'FS', -6, 5, 40, 1.1, cut=True, fx={'tag': 'E DEPOIS?'})
S(144, 'varrendo', 'lia', 'MCU', 12, 3, push=1.1, cut=True, fx={'tag': 'E DEPOIS?'})
scene('BAU', {'nado': (-0.65, 0.55, 0), 'lia': (0.65, 0.6, 0, {'pearls': 0})}, open=True, mem='mao', nolink=True)
S(145, 0, 'lia', 'MCU', -10, 2, cut=True, lia=D(e='happy'), nado=D(e='sad', a='hold', pr='colar'))
S(145, 'pra', 'lia', 'CU', -14, 2, move='dolly', lia=D(e='closed'))
S(146, 0, 'nado', 'CU', 8, 0, push=1.14, cut=True, fx={'kick': True}, nado=D(e='rage', a='flail', pr=None))

# =================================================================== 1.200 m - A cobranca
scene('COBRANCA', {'nado': (-1.75, 0.45, 0), 'lia': (-0.95, 0.5, 0, {'pearls': 0})})
S(147, 0, 'set:COBRANCA', 'WS', -6, -2, 44, 1.12, fx={**SEC('1.200 m'), 'kick': True}, nado=D(e='shock', gaze=(1.2, 2.3, -3), pr='colar'), lia=D(e='worried', gaze=(1.2, 2.3, -3)))
S(147, 'quer', 'prop:olho', 'MS', 0, 0, push=1.12, cut=True)
S(148, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='worried', gaze=None))
S(148, 'veio', 'prop:leviata', 'MS', 8, -3, cut=True)
S(149, 0, 'nado', 'MCU', 14, 2, cut=True, nado=D(e='angry', gaze=None))
S(149, 'eu', 'nado,lia', 'MS', -6, 3, move='pullpush')
S(150, 0, 'lia', 'CU', -10, 2, cut=True, lia=D(e='sad'))
S(151, 0, 'prop:olho', 'CU', -6, 0, push=1.1, cut=True)
S(151, 'e', 'set:COBRANCA', 'FS', 6, 0, 44, 1.1, cut=True)
S(151, 'uma', 'lia', 'CU', -14, 2, cut=True, lia=D(e='worried'))
S(152, 0, 'nado', 'CU', 10, 2, cut=True, nado=D(e='neutral'))
S(153, 0, 'lia', 'MCU', -8, 2, cut=True, lia=D(e='shock'))
S(154, 0, 'nado,lia', 'MS', 4, 3, cut=True, nado=D(e='angry'), lia=D(e='worried'))
scene('COBRANCA', {'nado': (-1.25, 0.4, 0, {'pr': 'colar'}), 'lia': (-2.15, 0.48, -0.05, {'pearls': 0}), 'senhora': (1.2, 0.2, -0.4, {'e': 'sad', 'a': 'float'})}, eye=0.8)
S(155, 0, 'senhora', 'MCU', -12, 2, cut=True, senhora=D(e='sad'))
S(155, 'dela', 'lia', 'CU', -6, 2, cut=True, lia=D(e='closed'))
S(155, 'sua', 'nado', 'MCU', 10, 2, cut=True, nado=D(e='surprised', a='hold', pr='colar'))
S(156, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='shock', a='flail'), senhora=D(e='neutral'))
S(156, 'voce', 'lia', 'CU', -8, 2, move='dolly', lia=D(e='worried', a='float'))
INS(156, 'pacoca', 'casa', upto=(156, 'porta'))
S(157, 0, 'nado', 'CU', 12, 2, cut=True, nado=D(e='sad'))
S(158, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='worried'))
INS(158, 'vi', 'varanda', upto=(158, 'acesa'))
INS(158, 'seu', 'garagem', upto=(158, 'bicicleta'))
S(159, 0, 'nado', 'MCU', 16, 2, cut=True, nado=D(e='surprised'))
S(159, 'olhando', 'nado,lia', 'MS', -4, 3, move='pullpush', lia=D(e='neutral'))
S(160, 0, 'lia', 'CU', -10, 2, cut=True, lia=D(e='sad'))
S(161, 0, 'lia', 'MCU', -16, 2, cut=True, lia=D(e='angry', a='flail'), nado=D(e='sad'))
S(161, 'bota', 'nado,lia', 'MS', 6, 3, cut=True, fx={'kick': True}, lia=D(e='angry', a='point'), nado=D(a='hold', pr='colar'))
scene('COBRANCA', pair(dx=-1.2, y=0.5, d={'pr': None}, l={'pearls': 0}), eye=1.0)
S(162, 0, 'nado', 'CU', 8, 2, cut=True, nado=D(e='sad'))
S(163, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='sad'))
S(163, 'faz', 'lia', 'CU', -6, 2, move='dolly', lia=D(e='closed'))
INS(163, 'minha', 'dez', upto=(163, 'procurar'))
S(164, 0, 'nado', 'MCU', 14, 2, cut=True, nado=D(e='neutral'), lia=D(e='sad'))
INS(164, 'voce', 'porta', upto=(164, 'porta'))
S(165, 0, 'nado', 'CU', 10, 2, cut=True, nado=D(e='sad'))
S(165, 'e', 'nado,lia', 'MS', -8, 3, move='arc', lia=D(e='neutral'))
S(166, 0, 'lia', 'CU', -14, 2, cut=True, lia=D(e='neutral'))
S(167, 0, 'nado', 'MCU', 6, 2, cut=True, nado=D(e='proud'))
S(167, 'agora', 'nado', 'CU', 4, 0, push=1.14, move='dolly', nado=D(e='smirk'))
scene('COBRANCA', {'nado': (-0.65, 0.5, 0, {'pr': 'colar'}), 'lia': (-1.65, 0.55, 0, {'pearls': 0})}, eye=1.0)
S(168, 0, 'lia', 'MCU', -12, 2, cut=True, lia=D(e='shock'), nado=D(e='neutral', a='hold'))
S(168, 'voce', 'set:COBRANCA', 'FS', -4, 2, 42, 1.08, cut=True, nado=D(a='offer', e='happy'))
S(169, 0, 'nado', 'CU', -8, 2, cut=True, nado=D(e='happy', a='hold'))
S(169, 'talvez', 'nado,lia', 'MS', 6, 3, move='pullpush', nado=D(a='offer'), lia=D(e='sad'))
S(170, 0, 'lia', 'MCU', -14, 2, cut=True, lia=D(e='sad'))
S(171, 0, 'nado', 'MCU', 12, 2, cut=True, nado=D(e='happy', a='float'))
INS(171, 'agora', 'nome', upto=(171, 'nome'))
S(172, 0, 'nado,lia', 'MS', -4, 3, cut=True, nado=D(e='happy'), lia=D(e='worried', to=(-1.45, 0.55, 0)))
S(172, 'lembra', 'nado', 'CU', 8, 2, cut=True, nado=D(e='closed'))
S(173, 0, 'lia', 'CU', -10, 2, cut=True, lia=D(e='worried'))
INS(174, 0, 'promessa', upto=(174, 'agradecer'))
# the necklace goes to the sea: her hand never reaches him
scene('COBRANCA', {'nado': (-0.75, 0.55, 0), 'lia': (-1.95, 0.5, 0, {'pearls': 0})}, nolink=True, eye=1.0)
S(175, 0, 'set:COBRANCA', 'FS', 0, 2, 42, 1.06, cut=True, fx={'necklace': {'p': [-0.25, 1.5, 0.1], 'to': [0.9, 2.2, -1.5]}, 'kick': True}, nado=D(a='offer', e='happy'), lia=D(e='shock', a='flail', gaze=(-0.75, 1.4, 0)))
S(175, 'davi', 'lia', 'CU', -12, 2, cut=True, lia=D(e='shock', a='offer'))
scene('COBRANCA', {'nado': (-0.85, 0.6, 0, {'pr': None}), 'lia': (0.15, 0.7, 0.0, {'pearls': 0})}, nolink=True, eye=1.0)
S(175, 0.66, 'nado,lia', 'MS', 4, 3, cut=True, fx={'lose': 'nome', 'kick': True}, nado=D(e='neutral', a='float'), lia=D(e='shock', a='offer'))
S(176, 0, 'nado', 'CU', 6, 2, push=1.12, cut=True, nado=D(e='surprised'))
S(177, 0, 'lia', 'MCU', -10, 2, cut=True, lia=D(e='sad', a='offer'))
INS(177, 'gosta', 'pudim', upto=(177, 'pudim'))
INS(177, 'sua', 'cafe', upto=(177, 'cafe'))
S(178, 0, 'nado', 'MCU', 10, 2, cut=True, nado=D(e='happy', a='shrug'), lia=D(e='sad', a='float'))
S(178, 'cara', 'set:COBRANCA', 'FS', -4, -2, 44, 1.14, cut=True, fx={'rise': True}, nado=D(e='happy', a='float'), lia=D(e='sad', a='float', to=(1.0, 2.6, -1.5), d=1.0))

# =================================================================== Praia
scene('PRAIA', {'nado': (0.0, 0.0, 0.2, {'ground': True, 'e': 'neutral'})}, nolink=True)
S(179, 0, 'set:PRAIA', 'WS', -8, 6, 42, 1.14, fx=SEC('0 m'), nado=D(a='slump', e='neutral'))
S(179, 'quem', 'nado', 'MCU', 12, 2, cut=True, nado=D(a='idle', e='worried'))
S(179, 'so', 'nado', 'MS', -6, 2, push=1.12, move='dolly', nado=D(a='offer', e='surprised'))
INS(179, 'mao', 'mao_aberta', upto=(179, 'fechar'))
INS(180, 0, 'inscreva', upto=(180, 'se'), fx={'cta': True})
S(180, 'voce', 'nado', 'MCU', 0, 2, cut=True, nado=D(a='present', e='happy', gaze='cam'))
INS(180, 'subia', 'cta', upto=(180, 'subir'), fx={'cta': True})

# ------------------------------------------------------------------ order, merge beats shorter than MIN, carry state
SHOTS.sort(key=lambda s: s['start'])
MIN = 0.7
BIG = ('lose', 'necklace', 'loose', 'ins', 'shark', 'reveal', 'mem', 'section', 'cta', 'rise')
weight = lambda s: sum(k in s['fx'] for k in BIG)
kept = []
for s in SHOTS:
    if kept and s['start'] - kept[-1]['start'] < MIN:
        prev = kept[-1]
        if weight(s) > weight(prev):
            s['start'] = prev['start']; s['wi'] = prev['wi']
            if prev['fx'].get('section'):
                s['fx']['section'] = prev['fx']['section']
            kept[-1] = s
        else:
            if s['fx'].get('kick'):
                prev['fx']['kick'] = True
        continue
    kept.append(s)
SHOTS = kept
seen = None
for k, s in enumerate(SHOTS):
    if k and s['take'] != s['id'] and s['take'] != SHOTS[k - 1]['take']:
        s['take'] = s['id']   # its take opener was merged away
        for t in SHOTS[k + 1:]:
            if t['take'] == seen:
                t['take'] = s['id']
    seen = s['take']

# ---------------- captions: 1-3 words ----------------
caps = []
i = 0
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
total = math.ceil(DUR * 30)
spk = [w['voz'] for w in W]
words = [[w['text'], w['start'], w['end']] for w in W]
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
ss = {s['id']: round(s['start'] * 30) for s in SHOTS}
open(os.path.join(OUT, 'timeline.ts'), 'w', encoding='utf8').write(
    '// GENERATED by projeto/plan.py from the real narration (identity timeline).\nexport const FPS = 30;\n'
    f'export const OLD_TOTAL = {total};\nexport const WORDS: [string, number, number][] = {J(words)};\n'
    f'export const CAPS: [number, number][] = {J(caps)};\nexport const SHOT_START: Record<string, number> = {J(ss)};\n'
    f'export const SHOT_REAL: Record<string, number> = {J({s["id"]: s["start"] for s in SHOTS})};\n'
    f'export const WORDS_REAL = WORDS;\nexport const END_REAL = {DUR};\nexport const VOICE_END = {DUR};\n'
    f'export const WARP: [number, number][] = [[0, 0], [{DUR}, {DUR}]];\nexport const warp = (t: number) => t;\n'
    f'/** speaker of every word (script) */\nexport const SPEAKER: string[] = {J(spk)};\n')
open(os.path.join(OUT, 'shots.ts'), 'w', encoding='utf8').write(
    '// GENERATED by projeto/plan.py - do not edit here.\n'
    'export type P = {p: number[]; to?: number[]; d?: number; after?: number; e: string; a?: string; pr?: string; view?: string; dir?: number; gaze?: any; ground?: boolean; roll?: number; blue?: boolean; glow?: number; pearls?: number};\n'
    'export type Shot = {id: string; take: string; set: string; wi: number; b: number; start: number; subject: string[]; people: Record<string, P>;\n'
    '  cam: {size: string; az: number; el: number; fov: number; push: number; move: string | null; dur: number; lead: number}; fx: any};\n'
    f'export const SHOTS = {J(SHOTS)} as unknown as Shot[];\n')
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
missing = sorted(set(range(len(BL))) - {b for s in SHOTS for b in range(s['b'], s['b'] + 1)})
print(len(sl), 'shots', len({s['take'] for s in sl}), 'takes', total, 'frames; mean %.2f min %.2f max %.2f' % (sum(lens) / len(lens), min(lens), max(lens)))
print('blocos sem corte proprio (seguem o plano anterior):', missing)
