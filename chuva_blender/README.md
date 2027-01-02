# A chuva de dinheiro — render (versão com Blender)

Vídeo animado (PT-BR) de 597,6 s, 1920x1080, 30 fps: 17928 quadros, 237 planos. Composição `Video`, legendas de 1 a 3
palavras (valores e prazos aparecem em algarismos), contador fixo de dinheiro e horas no canto superior esquerdo.

## Render no GitHub
Rode **render-chuva-blender** (Actions → Run workflow; `.github/workflows/render_chuva_blender.yml`).
Ele renderiza 20 partes em paralelo, junta com `chuva_blender/audio/narration.mp3` e entrega `final_chuva_blender.mp4`
no artefato `final-chuva-blender`. O workflow não precisa do Blender: os modelos já vão prontos em `motor/assets/models/`.

## Modelos (Blender)
Personagens (cabeça, cabelo, chapéus, roupa, braços, pernas, mãos com dedos, sapatos) e objetos dos cenários (móveis,
veículos, fachadas, árvores, pães, forno, joias, montes de notas) são modelados por scripts em `blender/`, com oclusão
de ambiente assada nas cores dos vértices. A animação, a câmera, as legendas, os rostos e a montagem continuam no motor.

    pip install bpy                     # Blender como módulo Python (testado com 5.3)
    python blender/build_all.py         # gera motor/assets/models/*.glb e manifest.json
    python blender/characters.py dv lv  # só alguns personagens
    python blender/props.py sofa        # só os objetos cujo nome contém "sofa"

`blender/cast.json` (cores e proporções do elenco) sai de `blender/dump_cast.ts`.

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
- `blender/characters.py`, `blender/props.py` — formas de personagens e objetos (rode `build_all.py` depois de editar).
- `motor/src/engine/chars/rig3d.tsx` — monta os modelos nas articulações; `rig.tsx` continua fazendo a atuação.
- `motor/src/engine/models/models.tsx` — carrega os GLB e aplica os materiais cartunescos e o contorno.
- `motor/src/engine/look/` — luz e cor por cenário (`look.ts`), contorno, desfoque e oclusão de ambiente.
