# santa_aurora_10min

Projeto de planejamento no formato do animated-shorts-kit. Horizontal 16:9 (1920x1080, 30 fps), 606,9 s. Nada foi renderizado.

| Arquivo | O que é |
|---|---|
| PLANO.md | blocos, câmera, cenários, som, desvios |
| ELENCO.md | história → personagens do kit |
| shotlist.json | 246 planos: tempo, fala, legendas, personagens, cenário, câmera, som |
| words.json | 1498 palavras com tempo (formato do kit) |
| script_marcado.txt | roteiro com marcadores de plano (entrada do timeline.py) |
| timeline.ts | gerado pelo timeline.py do kit |
| check_projeto.py | conferência sem render: `python3 check_projeto.py <roteiro_10min.txt>` |

## Falta antes de renderizar
1. Copiar `code/src/videos/_template` para `code/src/videos/10_santa_aurora`, trazer `timeline.ts` e escrever `stage.ts`, `takes.ts`, `set.tsx`, `look.ts`, `solids.ts` a partir do shotlist.
2. Criar personagens novos (ELENCO.md), interiores e objetos.
3. Adaptar o motor para horizontal (é vertical fixo):
   - `Root.tsx`: 1920x1080 e prévia 960x540.
   - `engine/camera/camera.ts`: `ASPECT = 16/9`; rever distâncias e enquadramentos.
   - `engine/render/Video.tsx`: escala da legenda usa `width/1080` (ficaria 1,8x maior).
   - `engine/look/ink.ts`: escala usa `height/1920` (linhas e desfoque ficariam finos).
   - `engine/check/check_framing.ts`: fatores 540x960.
4. Rodar os gates de lógica e enquadramento (`check/gates.ts`); eles precisam do stage/takes prontos.
5. Áudio: a narração existente é usada só para medir a duração; copiar para `code/public/` na montagem.

Obs.: três falas entre cerca de 266 s e 298 s tiveram tempo estimado pelas pausas no plano anterior; conferir no áudio.
