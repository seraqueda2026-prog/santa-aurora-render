# A chuva de dinheiro — render

Vídeo animado (PT-BR) de 597,6 s, 1920x1080, 30 fps: 17928 quadros, 237 planos. Composição `Video`, legendas de 1 a 3
palavras (valores e prazos aparecem em algarismos), contador fixo de dinheiro e horas no canto superior esquerdo.

## Render no GitHub
Esta pasta vai num repositório como `chuva/` (na raiz). O workflow precisa estar em `.github/workflows/` na raiz do
repositório: copie `render_chuva.yml` para lá e rode **render-chuva** (Actions → Run workflow).
Ele renderiza 20 partes em paralelo, junta com `chuva/audio/narration.mp3` e entrega `final_chuva.mp4`
no artefato `final-chuva`.

## Local
    cd motor && npm ci
    npx remotion studio src/index.ts          # prévia interativa (sem som: a narração entra na junção final)
    npm run gates                             # verificadores (hard=0)

## Onde mexer
- `projeto/plan.py` — fonte única do plano de planos, ancorado em bloco do roteiro + palavra. Depois de editar (ou de trocar
  `projeto/transcricao.json` / `blocos.json`): `python3 projeto/plan.py` (gera `PLANO.md`, `shotlist.json`, `shots.ts`,
  `timeline.ts`, `hud.ts`). Se a duração mudar, atualize `TOTAL` no workflow.
- `motor/src/videos/chuva/` — cenários 3D (`set.tsx`, `kit.tsx`, `geo.tsx`), pinturas (`art.ts`), ilustrações em tela cheia
  (`inserts.ts`), luzes práticas por cenário (`look.ts`), contador fixo (`overlay.tsx`), atuação (`stage.ts`), câmera (`takes.ts`).
- `motor/src/engine/chars/` — personagens, cabelos e roupas.
- `motor/src/engine/look/` — luz e cor por cenário (`look.ts`), contorno, desfoque e oclusão de ambiente.
