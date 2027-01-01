# Adaptação vertical → 16:9 (1920x1080, 30 fps)

Caminhos relativos a `motor/`. Todos os itens abaixo foram alterados.

| Onde | Suposição vertical | Agora |
|---|---|---|
| src/Root.tsx | Video 1080x1920, Preview 540x960 | 1920x1080 e 960x540 |
| src/engine/camera/camera.ts `ASPECT` | 9/16 | 16/9 |
| camera.ts `SINGLE` (ECU/CU/MCU/MS) | largura da cabeça como fração da largura | multiplicada por `SINGLE_K = 0.41` |
| camera.ts `KICKS` | meia altura 960 px | 540 px |
| src/engine/check/check_framing.ts `SINGLE_HW` | mesma fração de largura | usa `SINGLE_K` |
| check_framing.ts zona da legenda (`CAPT`) | y NDC -0.47 a -0.34 | -0.75 a -0.62 |
| check_framing.ts `jitter` | 540 x 960 | 960 x 540 |
| src/engine/render/Video.tsx legenda | centro a 70 % da altura, escala pela largura | 84 %, escala pelo lado menor (1-3 palavras, como no kit) |
| src/engine/look/ink.ts contorno e desfoque | px escalados por altura/1920 | lado menor/1080 |
| src/engine/look/premium.ts `aspect` inicial | 0.5625 | 16/9 |
| src/engine/tools/stills.sh | miniaturas 270x480 | 480x270 |
| render.command | textos 540x960 / 1080x1920 | 960x540 / 1920x1080 |

Não alterado: retângulos de enquadramento de grupo, gesto e plano aberto (limitados pela altura; só conferidos no plano 1), `CODE_README.md`.

## Primeiro take (src/videos/10_santa_aurora)
- Take t001, 0 a 5,0 s (s001 inteiro e parte do s002). Sem áudio.
- `preacher` sem chapéu e de cabelo branco; `zuleide` criada em charparts (chars e chars_full).
- Barraca de bolos simples em set.tsx; não entra nos verificadores (solids).
- Davi não aparece neste take e ainda não foi criado.

## Quadro de teste (teste_plano1.jpg, quadro 75)
```
VIDEO=10_santa_aurora npx remotion still src/index.ts Preview teste_plano1.jpg --frame=75 \
  --image-format=jpeg --browser-executable=<chrome-headless-shell> --gl=swangle
```
