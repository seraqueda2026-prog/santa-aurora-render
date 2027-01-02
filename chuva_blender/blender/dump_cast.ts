// Dumps the cast designs (looks, head shapes, body silhouettes) of the engine to cast.json for the Blender scripts.
// run from motor/:  npx tsx ../blender/dump_cast.ts
import {writeFileSync} from 'fs';
import {join, dirname} from 'path';
import {SK, LOOKS, SHAPES, FACE, sackFor} from '../motor/src/engine/chars/charparts';
const who = ['dv', 'lv', 'cida', 'cidaj', 'corretor', 'vendedor', 'motoqueiro', 'padeiro', 'joalheira', 'garcom', 'c1', 'c2', 'c3', 'c7'] as const;
const out = {SK, FACE, cast: Object.fromEntries(who.map((w) => [w, {look: LOOKS[w], shape: SHAPES[w], sack: sackFor(w, 'front')}]))};
writeFileSync(join(dirname(__filename), 'cast.json'), JSON.stringify(out, null, 1));
