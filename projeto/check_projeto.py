#!/usr/bin/env python3
"""Checks that need no render: files, timeline coverage, all spoken words."""
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); fail = []
def ok(name, cond):
    print('PASS' if cond else 'FAIL', name)
    if not cond: fail.append(name)
for f in ['README.md', 'PLANO.md', 'ELENCO.md', 'shotlist.json', 'words.json', 'script_marcado.txt', 'timeline.ts']:
    ok('file ' + f, os.path.getsize(os.path.join(D, f)) > 0)
rd = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
J = json.loads(rd('shotlist.json')); S = J['shots']; W = json.loads(rd('words.json'))
ok('starts at 0 and ends at 606.9', S[0]['start'] == 0 and S[-1]['end'] == 606.9)
ok('no gap, no overlap', all(a['end'] == b['start'] for a, b in zip(S, S[1:])))
ok('every shot has positive length', all(s['end'] > s['start'] for s in S))
idx = [i for s in S for i in range(s['words_index'][0], s['words_index'][1] + 1)]
ok('each word in exactly one shot (%d)' % len(W), idx == list(range(len(W))))
ok('each word starts inside its shot', all(s['start'] - .001 <= W[i]['s'] < s['end'] for s in S for i in range(s['words_index'][0], s['words_index'][1] + 1)))
n = lambda t: [x for x in (re.sub(r'[^\w]', '', y.lower()) for y in t.split()) if x]
ok('captions hold all words in order', n(' '.join(c for s in S for c in s['captions'])) == n(' '.join(w['w'] for w in W)))
if len(sys.argv) > 1:
    script = open(sys.argv[1], encoding='utf-8').read()
    ok('lines identical to approved script', ' '.join(s['fala'] for s in S).split() == script.split())
ts = rd('timeline.ts')
sr = json.loads(re.search(r'SHOT_REAL: Record<string, number> = (\{.*?\});', ts).group(1))
ok('timeline.ts matches shot list', list(sr) == [s['id'] for s in S] and all(abs(sr[s['id']] - s['start']) < .002 for s in S))
end = float(re.search(r'VOICE_END = ([\d.]+)', ts).group(1)); print('voice duration', end)
ok('voice fits the timeline', abs(end - 606.9) < 0.1)
print('RESULT:', 'PASS' if not fail else 'FAIL %d' % len(fail)); sys.exit(bool(fail))
