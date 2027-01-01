# A descida — render

Vídeo animado (PT-BR) de 575,9 s, 1920x1080, 30 fps: 17278 quadros. Composição `Video`, legendas de 1 a 3 palavras.

## Render no GitHub
Esta pasta vai num repositório como `descida/` (na raiz). O workflow precisa estar em `.github/workflows/` na raiz do
repositório: copie `render_descida.yml` para lá e rode **render-descida** (Actions → Run workflow).
Ele renderiza 20 partes em paralelo, junta com `descida/audio/narration.mp3` e entrega `final_descida.mp4`
no artefato `final-descida`.

## Local
    cd motor && npm ci
    npx remotion studio src/index.ts          # prévia interativa (sem som: a narração entra na junção final)
    npm run gates                             # verificadores (hard=0)

## Onde mexer
- `projeto/plan.py` — fonte única do plano de planos, ancorado em bloco do roteiro + palavra. Depois de editar (ou de trocar
  `projeto/transcricao.json`): `python3 projeto/plan.py` (gera `PLANO.md`, `shotlist.json`, `shots.ts`, `timeline.ts`).
  Se a duração mudar, atualize `TOTAL` no workflow.
- `motor/src/videos/descida/` — cenários 3D (`set.tsx`, `scenery.tsx`, `creatures.tsx`, `geo.tsx`), pinturas (`art.ts`), ilustrações de detalhe (`inserts.ts`),
  luzes práticas por cenário (`look.ts`), medidor de profundidade (`overlay.tsx`), atuação (`stage.ts`), câmera (`takes.ts`).
- `motor/src/engine/chars/` — personagens, roupas e o cabelo da Lívia (`longHairTex`).
- `motor/src/engine/look/` — luz, água e correção de cor por zona de profundidade (`look.ts`), contorno, desfoque e AO.
- Enquadramento: `plan.py` nunca deixa um rosto cortado pela borda (plano limpo de uma pessoa ou plano com as duas).
