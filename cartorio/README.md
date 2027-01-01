# O cartório — render

Vídeo animado (PT-BR) de 499,3 s, 1920x1080, 30 fps: 14981 quadros, 213 planos em 140 takes.

## Render no GitHub
Rode o workflow **render-cartorio** (Actions → Run workflow).
Ele renderiza 20 partes em paralelo, junta e coloca `audio/narration.mp3`. O resultado sai no artefato `final-cartorio`.

## Local
    cd motor && npm ci
    npx remotion studio src/index.ts          # prévia interativa
    npm run gates                             # verificadores (0 falhas graves)

## Onde mexer
- `projeto/plan.py` — fonte única do plano de planos (ancorado nas palavras da transcrição). Depois de editar:
  `python3 projeto/plan.py` (gera `projeto/PLANO.md`, `shotlist.json`, `shots.ts`, `timeline.ts`).
- `motor/src/videos/cartorio/` — cenários (`set.tsx`), ilustrações de detalhe (`inserts.ts`), luz e etiquetas de dia (`look.tsx`),
  atuação (`stage.ts`), câmera (`takes.ts`).
- `motor/src/engine/chars/` — personagens e roupas.

A narração não toca no Studio: ela entra só na junção final.
