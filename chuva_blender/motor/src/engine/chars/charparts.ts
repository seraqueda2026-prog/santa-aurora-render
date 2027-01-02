// Cut-out character parts (Ricks-Clips / flat-cartoon look): every body part is painted ONCE into its own Canvas2D
// texture (cached by key) and mounted on an alpha-tested plane by rig.tsx. Units are metres; canvas drawings use a
// y-DOWN frame whose origin is the part's pivot (anchor).
import * as THREE from 'three';
export const INK = '#241726';

// ---------- skeleton (metres, adult, before Look.scale) ----------
export const SK = {
  T: 0.18, S: 0.18, FH: 0.035,          // FACES: thigh, shin, ankle height - legs ~0.8 head heights (RC 0.6-0.9; was 0.30/0.29 = 1.3-1.6)
  HX: 0.06,                             // hip half spacing (front view; narrower body)
  NECK: 0.49, HC: 0.205,                // neck pivot above hips, head centre above neck
  SX: 0.135, SY: 0.375,                 // shoulder (front view) relative to hips (arms hug the narrower body)
  UA: 0.215, FA: 0.2,                   // upper arm, forearm (hands hang at the hip line, not the knees)
  RX: 0.258, RY: 0.252,                 // FACES: head radii - white ball, h:w ~0.96 after SHAPES (RC 0.9-1.05)
  TOP: 0.56, BOT: 0.075,                // body top above hips / bottom below hips
};
/** FACES: leg length removed vs the old rig (m) - in-car seats and props that sat on the old hip height move up/down by this */
export const LEG_DROP = 0.23;
/** ENGINE v1.1: props sized to the short-legged cast. Shopping cart scale (handle 1.0 m -> 0.65 m, just above the hips; heads stay above the basket) */
export const CART_K = 0.65;
/** FACES: every head is an unlit near-white ball (RC #fcf7f4, luma 0.97-1.0); Look.skin is kept for big bare arms only */
export const FACE = '#fdf9f6';
const OUT = 0.0135;                     // main outline width (m) ~2.8% of head width (reference 2.5-3.2%)
const INK_DX = 0.005, INK_DY = 0.007;   // SHAPE: brush weight - ink is heavier on the lower/back edge (offset ink under the fill)
const LIMB = '#3a2a2c';                 // stick limbs (reference: dark sticks + ball hands)
const LIMB_INK = 0.0105;                // limb/hand/foot outline (was 9 mm)

export type Who = 'nado' | 'lia' | 'nadok' | 'liak' | 'senhora' | 'maef' | 'mae2' | 'pai' | 't1' | 't2' | 't3' | 't4' | 'davi' | 'davie' | 'davik' | 'bia' | 'lucia' | 'nina' | 'professora' | 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6' | 'c7' | 'c8' | 'zuleide' | 'goldman' | 'woman' | 'man' | 'grandma' | 'youngman' | 'youngwoman' | 'shopper' | 'shopper2' | 'kid' | 'magee' | 'preacher' | 'rancher' | 'cop' | 'leo' | 'judge' | 'oldleo' | 'bakergirl' | 'driver' | 'vicente' | 'vicentecop' | 'celeste' | 'thief' | 'chalkboy' | 'baker' | 'postman' | 'mayor' | 'liar' | 'anna' | 'hunk' | 'nurse'
  | 'davip' | 'livia' | 'liviat' | 'liviap' | 'liviaj' | 'caio' | 'caioc' | 'func' | 'comprador' | 'policial' | 'garcom' | 'mae'
  | 'dv' | 'lv' | 'cida' | 'cidaj' | 'corretor' | 'vendedor' | 'motoqueiro' | 'padeiro' | 'joalheira';
export type View = 'front' | 'side' | 'back';
type HairStyle = 'part' | 'bob' | 'bun' | 'slick' | 'kid' | 'wave' | 'long' | 'curly';
type HatKind = 'fedora' | 'cloche' | 'cap' | 'boater' | 'gorro';
type Outfit = 'suit' | 'vest' | 'overalls' | 'dress' | 'kid' | 'jacket' | 'plaid' | 'swim' | 'pijama';
export type Look = {
  skin: string; pony?: boolean; bags?: boolean; hair: string; hairStyle: HairStyle; hat?: HatKind; hatCol?: string; hatBand?: string;
  outfit: Outfit; main: string; second: string; accent: string; pants?: string; apron?: boolean; dots?: string; lace?: boolean;
  /** cartorio story: sleeves painted over the stick arms, waist-long braids, lashes + earrings, chin beard, wrist watch */
  sleeve?: string; braids?: boolean; fem?: boolean; goatee?: string; watch?: boolean;
  shorts?: string; glasses?: boolean; mustache?: boolean; bigArms?: boolean; scale?: number; headK?: number; wide?: number; shoe?: string;
};
// 1930s Oklahoma cast, palette kept to the set's oranges / teals / creams
export const LOOKS: Record<Who, Look> = {
  davi: {skin: '#f0d2b6', hair: '#4a2a16', hairStyle: 'slick', outfit: 'jacket', main: '#cc3b2e', second: '#f6efe0', accent: '#f2b234', pants: '#34466b', sleeve: '#cc3b2e', shoe: '#3a2620'},
  davie: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'slick', outfit: 'vest', main: '#1f9e6a', second: '#f4ead6', accent: '#f2b234', pants: '#384a6b', shoe: '#3a2620'},
  davik: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'slick', outfit: 'vest', main: '#1f9e6a', second: '#f4ead6', accent: '#f2b234', pants: '#384a6b', shoe: '#3a2620', scale: 0.6, headK: 1.12},
  bia: {skin: '#f8e6d6', hair: '#5a321e', hairStyle: 'bob', pony: true, outfit: 'dress', main: '#ef6f9a', second: '#fbf6ea', accent: '#f2b234', dots: '#fbd6e0', scale: 0.64, headK: 1.12, shoe: '#a8446a'},
  lucia: {skin: '#f6dcc4', hair: '#4a2c1c', hairStyle: 'bun', bags: true, outfit: 'dress', main: '#3f6fb0', second: '#f4ead6', accent: '#2a4a80', shoe: '#2a1d1a'},
  nina: {skin: '#f4d8c0', hair: '#241a1c', hairStyle: 'wave', outfit: 'dress', main: '#7a4fa8', second: '#f4ead6', accent: '#4a2a70', scale: 0.96, shoe: '#3a2030'},
  professora: {skin: '#eac6a8', hair: '#6a4a34', hairStyle: 'bun', glasses: true, outfit: 'dress', main: '#d6a12a', second: '#fbf6ea', accent: '#8a6414', shoe: '#3a2620'},
  c1: {skin: '#e2b48e', hair: '#2a1f1a', hairStyle: 'part', outfit: 'vest', main: '#3f7ab8', second: '#f4ead6', accent: '#c8432a', pants: '#4a4038', shoe: '#2a1d1a'},
  c2: {skin: '#f7dcc4', hair: '#c8882a', hairStyle: 'bob', outfit: 'dress', main: '#e8a23a', second: '#fbf6ea', accent: '#a86a1a', shoe: '#4a2418'},
  c3: {skin: '#c98e68', hair: '#1e1612', hairStyle: 'bun', outfit: 'dress', main: '#2f9a8a', second: '#fbf6ea', accent: '#1f6a60', dots: '#bfe8e0', shoe: '#2a1d1a'},
  c4: {skin: '#f2d6bd', hair: '#7a4a2a', hairStyle: 'slick', outfit: 'suit', main: '#8a5a3a', second: '#f4ead6', accent: '#3a6a4a', pants: '#4a3a2c', shoe: '#2a1d1a'},
  c5: {skin: '#dcae8c', hair: '#3a2a22', hairStyle: 'part', hat: 'cap', hatCol: '#c8432a', outfit: 'overalls', main: '#f2ead8', second: '#c8432a', accent: '#f2b234', shoe: '#3a2620'},
  c6: {skin: '#f8e2cf', hair: '#a8432a', hairStyle: 'wave', outfit: 'dress', main: '#d8503a', second: '#fbf6ea', accent: '#8a2a1a', shoe: '#4a2418'},
  c7: {skin: '#a8714e', hair: '#17100c', hairStyle: 'part', outfit: 'vest', main: '#e8c04a', second: '#fbf6ea', accent: '#2f6f9a', pants: '#2c3449', shoe: '#1a1618'},
  c8: {skin: '#f4dcc6', hair: '#d8d4d0', hairStyle: 'bun', outfit: 'dress', main: '#5a8a4a', second: '#f4ead6', accent: '#3a5a30', glasses: true, scale: 0.95, shoe: '#2a1d1a'},
  goldman: {skin: '#f7e4d2', hair: '#3a2a22', hairStyle: 'part', hat: 'fedora', hatCol: '#6b5240', hatBand: '#2a1f1a', outfit: 'suit', main: '#3d4a66', second: '#f4ead6', accent: '#d0532f', pants: '#2c3449', apron: true, glasses: true, shoe: '#2a1d1a'},
  woman: {skin: '#f8e6d6', hair: '#7a3b22', hairStyle: 'bob', hat: 'cloche', hatCol: '#2f6f73', hatBand: '#f2e3c0', outfit: 'dress', main: '#d0532f', second: '#f4ead6', accent: '#7a2f1c', dots: '#f2e3c0', shoe: '#4a2418'},
  man: {skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#5a5866', outfit: 'overalls', main: '#ece0c6', second: '#4f7fa0', accent: '#f2b234', bigArms: true, mustache: true, wide: 1.18, shoe: '#3a2620'},
  grandma: {skin: '#f8e9dc', hair: '#dedbe4', hairStyle: 'bun', outfit: 'dress', main: '#7b3f6a', second: '#e8d8e4', accent: '#4e2444', glasses: true, scale: 0.95, shoe: '#2a1d1a'},
  youngman: {skin: '#f0d2b6', hair: '#2a1f1a', hairStyle: 'slick', hat: 'boater', hatCol: '#e8c878', hatBand: '#d0532f', outfit: 'vest', main: '#f2b234', second: '#f4ead6', accent: '#2f6f73', pants: '#384a6b', shoe: '#3a2620'},
  youngwoman: {skin: '#fbeadb', hair: '#e0a040', hairStyle: 'wave', outfit: 'dress', main: '#3f9a8c', second: '#f4ead6', accent: '#2f6f73', dots: '#bfe3d8', scale: 0.97, shoe: '#7a3b22'},
  shopper: {skin: '#f7e4d2', hair: '#4a2a1e', hairStyle: 'bob', outfit: 'dress', main: '#3f7fc0', second: '#f4ead6', accent: '#2a5a90', shoe: '#2a1d1a'},
  shopper2: {skin: '#dcae8c', hair: '#1e1612', hairStyle: 'part', hat: 'fedora', hatCol: '#4a4a58', hatBand: '#2e2a24', outfit: 'suit', main: '#6b5a48', second: '#9a8c74', accent: '#3e3a33', pants: '#4a4338', mustache: true, shoe: '#2a1d1a'},
  kid: {skin: '#f8e6d6', hair: '#7a4a2a', hairStyle: 'kid', hat: 'cap', hatCol: '#55504a', outfit: 'kid', main: '#8c7f66', second: '#5d5346', accent: '#3f3830', scale: 0.64, headK: 1.12, shoe: '#3a2620'},
  magee: {skin: '#f4dcc6', hair: '#b8b4b0', hairStyle: 'part', hat: 'fedora', hatCol: '#8a6a48', hatBand: '#3a2a1e', outfit: 'suit', main: '#6b5440', second: '#f4ead6', accent: '#b2391f', pants: '#4a3a2c', glasses: true, mustache: true, shoe: '#2a1d1a'},
  zuleide: {skin: '#f7dcc4', hair: '#6a3a1e', hairStyle: 'bun', outfit: 'dress', main: '#e07a9a', second: '#fbf6ea', accent: '#a8446a', apron: true, scale: 0.94, shoe: '#4a2418'},
  preacher: {skin: '#f2d4b8', hair: '#e8e6ee', hairStyle: 'part', outfit: 'suit', main: '#2b2a33', second: '#f8f4ea', accent: '#f8f4ea', pants: '#24232a', shoe: '#1a1618'},
  rancher: {skin: '#e2b48e', hair: '#6a4a2a', hairStyle: 'part', hat: 'fedora', hatCol: '#c89a5a', hatBand: '#6a3a1e', outfit: 'vest', main: '#8a5a32', second: '#e8d8b8', accent: '#b2391f', pants: '#4a5a7a', mustache: true, wide: 1.1, shoe: '#5a3a22'},
  cop: {skin: '#f0d0b2', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#26324e', outfit: 'suit', main: '#2e3c62', second: '#e8eaf0', accent: '#d8b040', pants: '#26324e', mustache: true, shoe: '#16161c'},
  leo: {skin: '#f3d6bd', hair: '#5b341f', hairStyle: 'kid', outfit: 'vest', main: '#2f9a5a', second: '#f4ead6', accent: '#e8b84a', pants: '#5a4636', shoe: '#3a2620'},
  judge: {skin: '#f2d6bd', hair: '#e8e6ee', hairStyle: 'part', outfit: 'suit', main: '#26232e', second: '#f8f4ea', accent: '#f8f4ea', pants: '#26232e', glasses: true, wide: 1.12, shoe: '#16161c'},
  oldleo: {skin: '#efd2bc', hair: '#dcdbe2', hairStyle: 'kid', outfit: 'vest', main: '#6f8f78', second: '#d8d2c4', accent: '#b8a070', pants: '#5a4e44', mustache: true, glasses: true, shoe: '#3a2620'},
  bakergirl: {skin: '#f8e2cf', hair: '#6a3a1e', hairStyle: 'bob', outfit: 'dress', main: '#e8584a', second: '#fbf6ea', accent: '#f2b234', dots: '#fbd6c8', apron: true, scale: 0.78, headK: 1.1, shoe: '#4a2418'},
  driver: {skin: '#efcfb0', hair: '#3a2a22', hairStyle: 'part', hat: 'cap', hatCol: '#c8432a', outfit: 'overalls', main: '#e8e0d0', second: '#c8432a', accent: '#f2b234', mustache: true, wide: 1.3, shoe: '#3a2620'},
  vicente: {skin: '#efcfb4', hair: '#9a948e', hairStyle: 'part', hat: 'fedora', hatCol: '#5a5048', hatBand: '#2a2420', outfit: 'suit', main: '#7a6450', second: '#efe6d4', accent: '#a8443a', pants: '#4a4038', mustache: true, wide: 1.06, shoe: '#2a1d1a'},
  vicentecop: {skin: '#efcfb4', hair: '#5a4a3a', hairStyle: 'part', hat: 'cap', hatCol: '#26324e', outfit: 'suit', main: '#2e3c62', second: '#e8eaf0', accent: '#e2b13c', pants: '#26324e', mustache: true, wide: 1.06, shoe: '#16161c'},
  celeste: {skin: '#e8b890', hair: '#2a1a14', hairStyle: 'bob', hat: 'cap', hatCol: '#26324e', outfit: 'suit', main: '#2e3c62', second: '#f0f2f6', accent: '#e2b13c', pants: '#26324e', scale: 0.97, shoe: '#16161c'},
  thief: {skin: '#e2c0a0', hair: '#1e1612', hairStyle: 'slick', hat: 'cap', hatCol: '#3a3a44', outfit: 'vest', main: '#4a4a58', second: '#d8d0c0', accent: '#5a4a3c', pants: '#2a2a34', shoe: '#1a1618'},
  chalkboy: {skin: '#f6dcc4', hair: '#4a2a1a', hairStyle: 'kid', hat: 'cap', hatCol: '#e8483a', outfit: 'kid', main: '#3f8ad8', second: '#f2b234', accent: '#e8483a', scale: 0.66, headK: 1.12, shoe: '#3a2620'},
  baker: {skin: '#f2d0b0', hair: '#3a2a22', hairStyle: 'part', outfit: 'overalls', main: '#f6f1e4', second: '#e8e0d0', accent: '#d8a63a', apron: true, mustache: true, wide: 1.2, shoe: '#3a2620'},
  postman: {skin: '#e8c0a0', hair: '#2a1f1a', hairStyle: 'part', hat: 'cap', hatCol: '#2a5f9a', outfit: 'suit', main: '#4a7ab8', second: '#f2e8c8', accent: '#f2b234', pants: '#2a3a5a', shoe: '#1a1618'},
  mayor: {skin: '#f2d4bc', hair: '#5a5048', hairStyle: 'part', hat: 'fedora', hatCol: '#26232e', hatBand: '#b8283a', outfit: 'suit', main: '#2b2a33', second: '#f8f4ea', accent: '#b8283a', pants: '#26232e', mustache: true, wide: 1.15, shoe: '#16161c'},
  liar: {skin: '#f0d0b4', hair: '#4a3020', hairStyle: 'part', outfit: 'vest', main: '#7a8a5a', second: '#f2ead8', accent: '#c8432a', pants: '#4a4038', scale: 0.9, wide: 1.28, shoe: '#3a2620'},
  anna: {skin: '#f8e0cc', hair: '#c8582a', hairStyle: 'wave', outfit: 'dress', main: '#d06a8a', second: '#fbf3e8', accent: '#f2b234', dots: '#fbd6e0', scale: 0.98, shoe: '#7a3b22'},
  hunk: {skin: '#e8c09a', hair: '#e0b040', hairStyle: 'slick', outfit: 'suit', main: '#f6f1e4', second: '#3a8ad8', accent: '#3a8ad8', pants: '#e8e0d0', scale: 1.12, shoe: '#5a3a22'},
  nurse: {skin: '#f2d6bd', hair: '#2a1a14', hairStyle: 'bun', hat: 'cloche', hatCol: '#f6f6f6', hatBand: '#e8483a', outfit: 'dress', main: '#f4f6f8', second: '#ffffff', accent: '#e8483a', shoe: '#f2f2f2'},
  davip: {skin: '#f0d2b6', hair: '#4a2a16', hairStyle: 'slick', outfit: 'plaid', main: '#2f7d5b', second: '#f4e3a0', accent: '#173f30', pants: '#34466b', sleeve: '#2f7d5b', shoe: '#3a2620'},
  livia: {skin: '#f4d6bc', hair: '#1f1418', hairStyle: 'bun', braids: true, fem: true, outfit: 'dress', main: '#2f8f94', second: '#fbf6ea', accent: '#f2b234', scale: 0.96, shoe: '#5a2a3a'},
  liviat: {skin: '#f4d6bc', hair: '#4a2a16', hairStyle: 'slick', fem: true, watch: true, outfit: 'dress', main: '#2f8f94', second: '#fbf6ea', accent: '#f2b234', scale: 0.96, shoe: '#5a2a3a'},
  liviap: {skin: '#f4d6bc', hair: '#4a2a16', hairStyle: 'slick', fem: true, outfit: 'plaid', main: '#2f7d5b', second: '#f4e3a0', accent: '#173f30', pants: '#34466b', sleeve: '#2f7d5b', scale: 0.96, shoe: '#3a2620'},
  liviaj: {skin: '#f4d6bc', hair: '#4a2a16', hairStyle: 'slick', fem: true, outfit: 'jacket', main: '#cc3b2e', second: '#f6efe0', accent: '#f2b234', pants: '#34466b', sleeve: '#cc3b2e', scale: 0.96, shoe: '#3a2620'},
  caio: {skin: '#e8b98e', hair: '#b4621f', hairStyle: 'kid', glasses: true, goatee: '#8a4a18', outfit: 'vest', main: '#6a4a9a', second: '#ece4d4', accent: '#f2992a', pants: '#3a3a4a', shoe: '#1a1618'},
  caioc: {skin: '#e8b98e', hair: '#4a2a16', hairStyle: 'slick', hat: 'cap', hatCol: '#2b3350', glasses: true, goatee: '#8a4a18', outfit: 'jacket', main: '#cc3b2e', second: '#f6efe0', accent: '#f2b234', pants: '#34466b', sleeve: '#cc3b2e', shoe: '#3a2620'},
  func: {skin: '#f2d4b8', hair: '#8a8690', hairStyle: 'part', glasses: true, mustache: true, outfit: 'suit', main: '#5c7060', second: '#f8f4ea', accent: '#8a2a3a', pants: '#3a463c', wide: 1.08, sleeve: '#5c7060', shoe: '#2a1d1a'},
  comprador: {skin: '#dcae8c', hair: '#15100e', hairStyle: 'part', mustache: true, outfit: 'suit', main: '#a8783c', second: '#fbf6ea', accent: '#2f5a8a', pants: '#5a4632', sleeve: '#a8783c', wide: 1.16, shoe: '#2a1d1a'},
  policial: {skin: '#b98260', hair: '#17100c', hairStyle: 'part', hat: 'cap', hatCol: '#1f2c52', outfit: 'suit', main: '#2e3c62', second: '#cfd8ee', accent: '#d8b040', pants: '#1f2c52', sleeve: '#2e3c62', shoe: '#16161c'},
  garcom: {skin: '#e2b48e', hair: '#1e1612', hairStyle: 'part', mustache: true, apron: true, outfit: 'suit', main: '#2b2a33', second: '#f8f4ea', accent: '#b2391f', pants: '#24232a', shoe: '#1a1618'},
  mae: {skin: '#f6d8c0', hair: '#7a6a62', hairStyle: 'bun', fem: true, outfit: 'dress', main: '#a8506a', second: '#fbf0e4', accent: '#6a2a44', dots: '#d89aac', scale: 0.95, shoe: '#4a2418'},
  // ---- elenco reserva do motor ----
  nado: {skin: '#f2c9a4', hair: '#3a2214', hairStyle: 'slick', outfit: 'swim', main: '#f2c9a4', second: '#fbf6ea', accent: '#fbf6ea', pants: '#f2631f', shorts: '#f2631f', shoe: '#c8905c'},
  nadok: {skin: '#f2c9a4', hair: '#3a2214', hairStyle: 'kid', outfit: 'swim', main: '#f2c9a4', second: '#fbf6ea', accent: '#fbf6ea', pants: '#f2631f', shorts: '#f2631f', shoe: '#c8905c', scale: 0.66, headK: 1.14},
  lia: {skin: '#f4d6bc', hair: '#3a1c48', hairStyle: 'long', fem: true, outfit: 'dress', main: '#8a4fc8', second: '#ffe3f2', accent: '#ff7aa8', dots: '#b98ae6', scale: 0.96, shoe: '#c8a08c'},
  liak: {skin: '#f4d6bc', hair: '#3a1c48', hairStyle: 'long', fem: true, outfit: 'dress', main: '#8a4fc8', second: '#ffe3f2', accent: '#ff7aa8', dots: '#b98ae6', scale: 0.66, headK: 1.14, shoe: '#c8a08c'},
  senhora: {skin: '#e8c4a8', hair: '#e4e0ea', hairStyle: 'bun', outfit: 'dress', main: '#5f7d86', second: '#d8e4e4', accent: '#3a5660', glasses: true, scale: 0.9, shoe: '#2a2a30'},
  maef: {skin: '#f6d8c0', hair: '#6a3a22', hairStyle: 'wave', fem: true, outfit: 'dress', main: '#e89048', second: '#fff4e0', accent: '#b2512a', dots: '#f6c08a', apron: true, scale: 0.98, shoe: '#7a3b22'},
  mae2: {skin: '#f6d8c0', hair: '#6a3a22', hairStyle: 'wave', fem: true, outfit: 'dress', main: '#e89048', second: '#fff4e0', accent: '#b2512a', dots: '#f6c08a', scale: 0.98, shoe: '#7a3b22'},
  pai: {skin: '#e8b890', hair: '#2a1a12', hairStyle: 'part', mustache: true, outfit: 'vest', main: '#3f7a5a', second: '#f4ead6', accent: '#c8432a', pants: '#4a4038', shoe: '#2a1d1a', wide: 1.08},
  t1: {skin: '#c9c4cc', hair: '#8a8894', hairStyle: 'part', outfit: 'suit', main: '#5c6a70', second: '#c8ccd0', accent: '#46545a', pants: '#3e4a52', shoe: '#2a2a30'},
  t2: {skin: '#c9c4cc', hair: '#9a96a6', hairStyle: 'bun', outfit: 'dress', main: '#6a6488', second: '#d0ccd8', accent: '#48425f', shoe: '#2a2a30'},
  t3: {skin: '#c9c4cc', hair: '#787a80', hairStyle: 'kid', outfit: 'overalls', main: '#b8bcc0', second: '#55707a', accent: '#8a9aa0', shoe: '#2a2a30'},
  t4: {skin: '#c9c4cc', hair: '#8a8088', hairStyle: 'wave', outfit: 'dress', main: '#7a5f6a', second: '#d8ccd0', accent: '#52404a', shoe: '#2a2a30'},
  // ---- A chuva de dinheiro ----
  dv: {skin: '#c98e68', hair: '#1d1512', hairStyle: 'curly', outfit: 'jacket', main: '#2f8f6a', second: '#f6d25a', accent: '#f2b234', pants: '#35507c', sleeve: '#2f8f6a', shoe: '#2a6fc8'},
  lv: {skin: '#f0c6a0', hair: '#9c3f1d', hairStyle: 'long', fem: true, outfit: 'jacket', main: '#e2a72e', second: '#fbf6ea', accent: '#b2512a', pants: '#3e5c8c', sleeve: '#e2a72e', scale: 0.96, shoe: '#f4ead6'},
  cida: {skin: '#c99272', hair: '#a59a96', hairStyle: 'bun', fem: true, outfit: 'dress', main: '#2f7488', second: '#f6efe0', accent: '#1f4e5e', dots: '#8fc0c8', scale: 0.93, shoe: '#5a3a2a'},
  cidaj: {skin: '#c99272', hair: '#2a1a14', hairStyle: 'wave', fem: true, outfit: 'dress', main: '#2f7488', second: '#f6efe0', accent: '#1f4e5e', dots: '#8fc0c8', scale: 0.95, shoe: '#5a3a2a'},
  corretor: {skin: '#f2d0b0', hair: '#5a4632', hairStyle: 'part', glasses: true, outfit: 'suit', main: '#4a4e8a', second: '#f4f4f8', accent: '#c8334a', pants: '#34365a', shoe: '#1a1618'},
  vendedor: {skin: '#a8714e', hair: '#17100c', hairStyle: 'part', outfit: 'vest', main: '#3f6fb0', second: '#f4f0e6', accent: '#e8c04a', pants: '#3a3a48', shoe: '#1a1618', glasses: true},
  motoqueiro: {skin: '#e2b48e', hair: '#4a2a16', hairStyle: 'slick', mustache: true, outfit: 'overalls', main: '#e8e0d0', second: '#c8432a', accent: '#f2b234', hat: 'cap', hatCol: '#2a2a34', shoe: '#2a1d1a', wide: 1.1},
  padeiro: {skin: '#eab894', hair: '#c8c0b8', hairStyle: 'part', mustache: true, outfit: 'pijama', main: '#8fc4e8', second: '#f6f4ee', accent: '#3f6fa8', pants: '#8fc4e8', sleeve: '#8fc4e8', hat: 'gorro', hatCol: '#c8506a', hatBand: '#f6f4ee', wide: 1.14, shoe: '#b86a5a'},
  joalheira: {skin: '#f4d6bc', hair: '#14101a', hairStyle: 'bob', fem: true, outfit: 'suit', main: '#2b2a38', second: '#f4ead6', accent: '#c8a24a', pants: '#24232e', shoe: '#1a1618', scale: 0.96},
};

// ---------- SHAPE language per character (see review_shape/SHAPE_GUIDE.md) ----------
/** head: w/h = width/height factor, jaw = widening toward the chin (+) or egg-narrowing (-), sq = superellipse exponent (2 = ellipse,
 *  >2 = squarer jaw), sk = shear (head leans, asymmetry). body: lean = top shift (front view), belly = front bulge (side view).
 *  hat: tilt (rad, front view; + = clockwise on screen). */
type Shape = {w: number; h: number; jaw: number; sq: number; sk: number; lean: number; tilt: number};
export const SHAPES: Record<Who, Shape> = {   // FACES: all heads are balls now (h:w 0.95-1.0, sq 2.0-2.45, widest at the cheeks)
  davi: {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: 0.0},
  davie: {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: 0.0},
  davik: {w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: 0.0},
  bia: {w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: 0.0},
  lucia: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.0},
  nina: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  professora: {w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0},
  c1: {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.13},
  c2: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18},
  c3: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  c4: {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: -0.2},
  c5: {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.018, tilt: 0.16},
  c6: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.0, tilt: 0.0},
  c7: {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08},
  c8: {w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0},
  goldman:    {w: 1.03, h: 0.97, jaw: 0.1, sq: 2.2, sk: 0.03, lean: 0.018, tilt: 0.1},       // dumpling, proud
  zuleide:    {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18},  
  woman:      {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.18},  // round egg, pert cloche
  man:        {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.13},     // squarish ball, strong
  grandma:    {w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0},    // soft pear
  youngman:   {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: -0.2},     // ball, rakish boater
  youngwoman: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},     // round egg
  shopper:    {w: 1.02, h: 0.98, jaw: 0.03, sq: 2.1, sk: 0.025, lean: 0.014, tilt: -0.16},   // round
  shopper2:   {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.03, lean: -0.018, tilt: 0.14},  // squarish
  kid:        {w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: -0.22},      // round, cap askew
  magee:      {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08},   // ball, inventor
  preacher:   {w: 0.98, h: 1.0, jaw: -0.05, sq: 2.3, sk: 0.02, lean: -0.011, tilt: 0.0},     // narrowest ball, stiff
  rancher:    {w: 1.05, h: 0.97, jaw: 0.14, sq: 2.45, sk: 0.03, lean: 0.018, tilt: 0.16},    // wide square jaw
  cop:        {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},         // square jaw, upright
  leo:        {w: 1.0, h: 0.99, jaw: -0.04, sq: 2.1, sk: 0.03, lean: -0.012, tilt: 0.0},
  judge:      {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.3, sk: 0.0, lean: 0.01, tilt: 0.0},
  oldleo:     {w: 1.0, h: 0.99, jaw: -0.02, sq: 2.1, sk: 0.03, lean: 0.03, tilt: 0.0},
  bakergirl:  {w: 1.0, h: 0.98, jaw: -0.05, sq: 2.0, sk: -0.03, lean: 0.0, tilt: 0.0},
  driver:     {w: 1.06, h: 0.97, jaw: 0.14, sq: 2.4, sk: 0.02, lean: 0.0, tilt: -0.1},
  vicente:    {w: 1.04, h: 0.97, jaw: 0.1, sq: 2.3, sk: 0.02, lean: 0.015, tilt: 0.12},
  vicentecop: {w: 1.04, h: 0.97, jaw: 0.1, sq: 2.3, sk: 0.02, lean: 0.0, tilt: 0.0},
  celeste:    {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.1, sk: -0.03, lean: -0.01, tilt: -0.08},
  thief:      {w: 0.98, h: 1.0, jaw: -0.06, sq: 2.1, sk: 0.05, lean: 0.02, tilt: 0.2},
  chalkboy:   {w: 1.02, h: 0.97, jaw: 0.02, sq: 2.0, sk: 0.04, lean: 0.0, tilt: 0.25},
  baker:      {w: 1.06, h: 0.96, jaw: 0.14, sq: 2.3, sk: 0.02, lean: 0.01, tilt: 0.0},
  postman:    {w: 0.99, h: 1.0, jaw: -0.02, sq: 2.2, sk: -0.03, lean: 0.0, tilt: 0.1},
  mayor:      {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.35, sk: 0.0, lean: 0.02, tilt: 0.08},
  liar:       {w: 1.03, h: 0.97, jaw: 0.08, sq: 2.1, sk: 0.03, lean: 0.0, tilt: 0.0},
  anna:       {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.0, tilt: 0.0},
  hunk:       {w: 0.98, h: 1.02, jaw: 0.16, sq: 2.5, sk: 0.0, lean: -0.02, tilt: 0.0},
  nurse:      {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: 0.0, lean: 0.0, tilt: 0.0},
  davip: {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: 0.0},
  livia: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  liviat: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  liviap: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  liviaj: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  caio: {w: 1.04, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.01, tilt: 0.05},
  caioc: {w: 1.04, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.02, lean: 0.01, tilt: 0.05},
  func: {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.2, sk: -0.04, lean: 0.022, tilt: -0.08},
  comprador: {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.35, sk: -0.03, lean: -0.018, tilt: 0.14},
  policial: {w: 1.03, h: 0.98, jaw: 0.1, sq: 2.35, sk: 0.0, lean: 0.0, tilt: 0.0},
  garcom: {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.13},
  mae: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.0},
  nado: {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: 0.0}, nadok: {w: 1.02, h: 0.97, jaw: 0.04, sq: 2.0, sk: 0.03, lean: 0.0, tilt: 0.0},
  lia: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0}, liak: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.018, tilt: 0.0},
  senhora: {w: 1.02, h: 0.96, jaw: 0.14, sq: 2.05, sk: -0.02, lean: 0.022, tilt: 0.0}, maef: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.0}, mae2: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0.0},
  pai: {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: 0}, t1: {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: 0}, t2: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.03, lean: -0.014, tilt: 0},
  t3: {w: 1.0, h: 1.0, jaw: -0.03, sq: 2.2, sk: 0.04, lean: -0.022, tilt: 0}, t4: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.0, tilt: 0},
  dv: {w: 1.0, h: 0.99, jaw: -0.02, sq: 2.1, sk: 0.03, lean: -0.012, tilt: 0.0},
  lv: {w: 1.0, h: 0.99, jaw: -0.06, sq: 2.0, sk: -0.03, lean: 0.014, tilt: 0.0},
  cida: {w: 1.02, h: 0.96, jaw: 0.12, sq: 2.05, sk: -0.02, lean: 0.018, tilt: 0.0},
  cidaj: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.02, lean: 0.012, tilt: 0.0},
  corretor: {w: 0.99, h: 1.0, jaw: -0.03, sq: 2.25, sk: 0.02, lean: 0.0, tilt: 0.06},
  vendedor: {w: 1.03, h: 0.98, jaw: 0.08, sq: 2.3, sk: 0.0, lean: 0.0, tilt: 0.0},
  motoqueiro: {w: 1.05, h: 0.97, jaw: 0.12, sq: 2.45, sk: 0.02, lean: 0.0, tilt: -0.1},
  padeiro: {w: 1.05, h: 0.97, jaw: 0.16, sq: 2.15, sk: 0.0, lean: 0.01, tilt: 0.12},
  joalheira: {w: 1.0, h: 0.98, jaw: -0.04, sq: 2.05, sk: -0.02, lean: -0.012, tilt: 0.0},
};
type Pt = [number, number];
/** filled brush stroke along a quadratic curve p0-c-p1 with width w0 -> wm (middle) -> w1 (pointed or blunt ends) */
function brush(g: G, p0: Pt, c: Pt, p1: Pt, w0: number, wm: number, w1: number, col = INK) {
  const N = 18, L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    const x = a * p0[0] + b * c[0] + d * p1[0], y = a * p0[1] + b * c[1] + d * p1[1];
    const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), n = Math.hypot(tx, ty) || 1;
    const tp = t < 0.42 ? t / 0.42 * 0.5 : 0.5 + (t - 0.42) / 0.58 * 0.5;   // LINEWEIGHT: peak at 42 % (heavier start), long taper to the tip
    const w = (tp < 0.5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) / 2;
    L.push([x - (ty / n) * w, y + (tx / n) * w]); R.push([x + (ty / n) * w, y - (tx / n) * w]);
  }
  g.beginPath(); g.moveTo(...L[0]); for (const p of L.slice(1)) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill();
  if (w0 > 0.004) { g.beginPath(); g.arc(p0[0], p0[1], w0 / 2, 0, 7); g.fill(); }
  if (w1 > 0.004) { g.beginPath(); g.arc(p1[0], p1[1], w1 / 2, 0, 7); g.fill(); }
}
/** brush-weight outline: the ink shape shifted down/back, painted UNDER the fill -> heavier lower edge, lighter top edge */
function inkUnder(g: G, path: () => void, k = 1) { g.save(); g.translate(INK_DX * k * 0.5, INK_DY * k * 0.5); rawInk++; g.beginPath(); path(); g.lineWidth = OUT * 0.6; g.strokeStyle = INK; g.stroke(); rawInk--; g.fillStyle = INK; g.fill(); g.restore(); }
function poly(g: G, pts: Pt[]) { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); }
/** head silhouette: superellipse with jaw widening, shear and (side view) a forward chin */
function headPts(who: Who, view: View, rx: number, ry: number): Pt[] {
  const S = SHAPES[who], out: Pt[] = [], n = S.sq, N = 72, sk = view === 'back' ? -S.sk : S.sk;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);   // y down: +1 = chin
    x *= rx * S.w * (1 + S.jaw * y); y *= ry * S.h;
    x += sk * rx * (y / ry);
    if (view === 'side') x += 0.07 * rx * Math.max(0, y / ry) * Math.max(0, c) - 0.03 * rx * Math.max(0, -y / ry);   // chin forward, skull back
    out.push([x, y]);
  }
  return out;
}
/** body silhouette ("sack"): elliptical shoulders (us), profile through the widest point, rounded or sharp hem corners (ub) */
type Sack = {t: number; m: number; my: number; b: number; us: number; ub: number; hem: number; lean: number; fr: number; bk: number};
function sackPts(top: number, bot: number, S: Sack): Pt[] {
  const N = 48, h = bot - top, side = (sgn: number): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N; let w: number;
      if (u < S.my) { const k = u / S.my; w = S.t + (S.m - S.t) * Math.sin(k * Math.PI / 2); }
      else { const k = (u - S.my) / (1 - S.my); w = S.m + (S.b - S.m) * (1 - Math.cos(k * Math.PI / 2)); }
      const rs = Math.min(S.us * h, w), rb = Math.min(S.ub * h, w);                            // circular corner radii
      if (u < S.us) w -= rs * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / S.us, 2))));     // shoulder rounding
      if (u > 1 - S.ub) w -= rb * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 1 + S.ub) / S.ub, 2))));   // hem corner rounding
      w = Math.max(0, w);
      const bump = Math.sin(Math.PI * Math.min(1, u / 0.95)) ** 1.5;
      w *= sgn > 0 ? 1 + S.fr * bump : 1 - S.bk * bump;                                       // front belly / flatter back
      pts.push([sgn * w + S.lean * (1 - u), top + u * h]);
    }
    return pts;
  };
  const R = side(1), Lf = side(-1).reverse(), hem: Pt[] = [];
  for (let i = 1; i < 8; i++) { const x = R[N][0] + (Lf[0][0] - R[N][0]) * (i / 8); hem.push([x, bot + S.hem * Math.sin(Math.PI * i / 8)]); }
  return [...R, ...hem, ...Lf];
}


// ---------- LINEWEIGHT: variable-width ink (see SHAPE_GUIDE "Line weight") ----------
// Every Canvas2D stroke() on a part texture is intercepted: the current path (recorded by patched path methods) is re-drawn as a filled
// ribbon whose width varies along the path. Closed outlines: heavy on the lower/left (shadow) side, thin on the upper/right (light) side,
// slow hand-drawn wobble, offset slightly outward. Open thin lines: tapered to points at both ends, belly toward the start.
let rawInk = 0;                                   // >0: strokes are used as geometry (limb sticks, ink grow) -> pass through untouched
const LIGHT: Pt = [0.5, -0.866];                  // direction TOWARDS the light (screen, y down): upper right
type SubP = {pts: Pt[]; closed: boolean};
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function resample(pts: Pt[], closed: boolean, step: number): Pt[] {
  const out: Pt[] = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function inkRibbon(g: G, sp: SubP, lw: number) {
  let pts = sp.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  const closed = sp.closed && pts.length > 2; if (pts.length < 2) return;
  pts = resample(pts, closed, 0.0022); const n = pts.length; if (n < 3) return;
  // arc length, tangents (window +-2), orientation
  const s: number[] = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = s[n - 1] + (closed ? Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : 0);
  const idx = (i: number) => closed ? (i + n * 4) % n : Math.min(n - 1, Math.max(0, i));
  let area = 0; if (closed) for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = closed ? (area > 0 ? 1 : -1) : 1, ph = hash(pts[0][0], pts[0][1]) * 6.283;
  const str = Math.min(1, Math.max(0.3, (lw - 0.003) / 0.009));     // thin interior lines vary less than silhouettes
  const Lh: Pt[] = [], Rh: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[idx(i - 2)], b = pts[idx(i + 2)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const nx = ty * sgn, ny = -tx * sgn;                                // outward (closed) / left (open)
    let w: number, off = 0;
    if (closed) {
      const facing = nx * LIGHT[0] + ny * LIGHT[1];                     // +1 = faces the light
      let f = 1 - 0.46 * facing + (ny > 0.75 ? 0.12 : 0);               // 0.54 (lit top-right) .. 1.58 (shadow bottom-left)
      f = 1 + (f - 1) * str;
      const u = s[i];
      f *= 1 + 0.09 * Math.sin(6.283 * u / 0.31 + ph) + 0.05 * Math.sin(6.283 * u / 0.117 + 2 * ph);
      const a2 = pts[idx(i - 5)], b2 = pts[idx(i + 5)], c1x = pts[i][0] - a2[0], c1y = pts[i][1] - a2[1], c2x = b2[0] - pts[i][0], c2y = b2[1] - pts[i][1];
      const turn = Math.abs(Math.atan2(c1x * c2y - c1y * c2x, c1x * c2x + c1y * c2y)); f *= 1 - 0.14 * Math.min(1, turn / 1.2);   // sharp corners slim down
      w = lw * 1.08 * Math.max(0.52, f); off = 0.14 * w;
    } else {
      const u = s[i] / (tot || 1), up = u < 0.4 ? u / 0.4 * 0.5 : 0.5 + (u - 0.4) / 0.6 * 0.5;
      w = lw * (0.22 + 1.0 * Math.pow(Math.sin(Math.PI * up), 0.75));  // pointed ends, belly near the start
    }
    Lh.push([pts[i][0] + nx * (off + w / 2), pts[i][1] + ny * (off + w / 2)]); Rh.push([pts[i][0] + nx * (off - w / 2), pts[i][1] + ny * (off - w / 2)]);
  }
  g.beginPath();
  if (closed) { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); g.closePath(); g.moveTo(...Rh[n - 1]); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  else { g.moveTo(...Lh[0]); for (const p of Lh) g.lineTo(...p); for (let i = n - 1; i >= 0; i--) g.lineTo(...Rh[i]); g.closePath(); }
  g.fillStyle = g.strokeStyle as string; g.fill('nonzero');
}
function installInk(g: any) {
  let subs: SubP[] = [], cur: SubP | null = null;
  const wrap = (name: string, fn: (...a: any[]) => void) => { const o = g[name].bind(g); g[name] = (...a: any[]) => { if (!rawInk) fn(...a); return o(...a); }; };
  const last = (): Pt => cur && cur.pts.length ? cur.pts[cur.pts.length - 1] : [0, 0];
  const add = (x: number, y: number) => { if (!cur) { cur = {pts: [], closed: false}; subs.push(cur); } cur.pts.push([x, y]); };
  wrap('beginPath', () => { subs = []; cur = null; });
  wrap('moveTo', (x, y) => { cur = {pts: [[x, y]], closed: false}; subs.push(cur); });
  wrap('lineTo', (x, y) => add(x, y));
  wrap('quadraticCurveTo', (cx, cy, x, y) => { const p = last(); for (let i = 1; i <= 14; i++) { const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; add(a * p[0] + b * cx + d * x, a * p[1] + b * cy + d * y); } });
  wrap('bezierCurveTo', (c1x, c1y, c2x, c2y, x, y) => { const p = last(); for (let i = 1; i <= 18; i++) { const t = i / 18, u = 1 - t; add(u * u * u * p[0] + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y); } });
  const arcs = (x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw: boolean) => {
    let d = a1 - a0; if (!ccw && d < 0) d = d % (2 * Math.PI) + 2 * Math.PI; if (ccw && d > 0) d = d % (2 * Math.PI) - 2 * Math.PI; if (Math.abs(d) > 2 * Math.PI) d = Math.sign(d) * 2 * Math.PI;
    const N = Math.max(8, Math.ceil(Math.abs(d) * 14)), cr = Math.cos(rot), sr = Math.sin(rot);
    const full = Math.abs(Math.abs(d) - 2 * Math.PI) < 1e-3;
    for (let i = 0; i <= N - (full ? 1 : 0); i++) { const a = a0 + d * i / N, px = Math.cos(a) * rx, py = Math.sin(a) * ry; add(x + px * cr - py * sr, y + px * sr + py * cr); }
    if (full && cur) cur.closed = true;
  };
  wrap('arc', (x, y, r, a0, a1, ccw) => arcs(x, y, r, r, 0, a0, a1, !!ccw));
  wrap('ellipse', (x, y, rx, ry, rot, a0, a1, ccw) => arcs(x, y, rx, ry, rot, a0, a1, !!ccw));
  wrap('rect', (x, y, w, h) => { cur = {pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true}; subs.push(cur); cur = null; });
  wrap('closePath', () => { if (cur) { cur.closed = true; cur = null; } });
  const orig = g.stroke.bind(g);
  g.stroke = () => {
    if (rawInk || !subs.length || g.getLineDash().length) return orig();
    const lw = g.lineWidth as number; const keep = g.fillStyle;
    const open = subs.filter((q) => !q.closed && q.pts.length > 1), thick = lw > 0.0095;
    if (open.length && thick && open.length === subs.length) return orig();       // thick open lines are geometry (straps, belts, handles)
    const snap = subs.slice(); rawInk++;
    for (const q of snap) { if (q.pts.length < 2) continue; if (!q.closed && thick) { g.beginPath(); g.moveTo(...q.pts[0]); for (const p of q.pts.slice(1)) g.lineTo(...p); g.lineWidth = lw; orig(); } else inkRibbon(g, q, lw); }
    rawInk--; g.fillStyle = keep; g.lineWidth = lw; subs = snap;
  };
}

// ---------- texture cache ----------
type G = CanvasRenderingContext2D;
export type PartTex = {key: string; tex: THREE.Texture; w: number; h: number; ax: number; ay: number};
const cache = new Map<string, PartTex>();
function mk(key: string, w: number, h: number, ax: number, ay: number, ppm: number, draw: (g: G) => void): PartTex {
  const hit = cache.get(key); if (hit) return hit;
  ppm = Math.min(ppm * 1.6, 4000 / Math.max(w, h));   // 03_backpack: sharper parts for the chest close-ups
  const c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; installInk(g);
  g.translate(ax * ppm, ay * ppm); g.scale(ppm, ppm); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const p = {key, tex: t, w, h, ax, ay}; cache.set(key, p); return p;
}
const inkS = (g: G, w = OUT, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const fillInk = (g: G, col: string, w = OUT) => { g.fillStyle = col; g.fill(); inkS(g, w); };
const SHADE = '#cfc3d6';                     // multiply colour of the single cel band (cool lilac, like the set's toon ramp)
/** single cel band: multiply the crescent that is inside `path` but outside `path` shifted by (dx, dy) */
function celBand(g: G, path: () => void, dx: number, dy: number, col = SHADE) {
  g.save(); g.beginPath(); path(); g.clip();
  g.globalCompositeOperation = 'multiply'; g.beginPath(); path(); g.translate(dx, dy); path(); g.translate(-dx, -dy);
  g.fillStyle = col; g.fill('evenodd'); g.restore();
}
const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2);
let rs = 1; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);

// ---------- primitive shapes (limbs, hands, feet): ink layer = same shapes grown by the outline width ----------
/** c circle, k stick, e ellipse, t TAPERED stick [x0,y0,x1,y1,w0,w1] (round caps), p polygon (round joins) */
type Prim = {c?: [number, number, number]; k?: [number, number, number, number, number]; e?: [number, number, number, number, number]; t?: [number, number, number, number, number, number]; p?: Pt[]};
function prims(g: G, ps: Prim[], col: string, grow: number) {
  rawInk++; try { primsRaw(g, ps, col, grow); } finally { rawInk--; }
}
function primsRaw(g: G, ps: Prim[], col: string, grow: number) {
  g.fillStyle = col; g.strokeStyle = col;
  for (const p of ps) {
    g.beginPath();
    if (p.c) { g.arc(p.c[0], p.c[1], p.c[2] + grow, 0, Math.PI * 2); g.fill(); }
    if (p.k) { g.moveTo(p.k[0], p.k[1]); g.lineTo(p.k[2], p.k[3]); g.lineWidth = p.k[4] + 2 * grow; g.stroke(); }
    if (p.e) { ell(g, p.e[0], p.e[1], p.e[2] + grow, p.e[3] + grow, p.e[4]); g.fill(); }
    if (p.t) { const [x0, y0, x1, y1, w0, w1] = p.t, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, a = w0 / 2 + grow, b = w1 / 2 + grow;
      g.moveTo(x0 + nx * a, y0 + ny * a); g.lineTo(x1 + nx * b, y1 + ny * b); g.lineTo(x1 - nx * b, y1 - ny * b); g.lineTo(x0 - nx * a, y0 - ny * a); g.closePath(); g.fill();
      g.beginPath(); g.arc(x0, y0, a, 0, 7); g.fill(); g.beginPath(); g.arc(x1, y1, b, 0, 7); g.fill(); }
    if (p.p) { poly(g, p.p); g.fill(); if (grow > 0) { g.lineWidth = 2 * grow; g.lineJoin = 'round'; g.stroke(); } }
  }
}
function primTex(key: string, ps: Prim[], col: string, inkW: number, box: [number, number, number, number], ppm = 900) {
  const [x0, y0, x1, y1] = box, pad = inkW * 1.7 + 0.012;
  return {
    ink: mk(key + ':ink', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => { prims(g, ps, INK, inkW * 0.58); g.save(); g.translate(-inkW * 0.38, inkW * 0.6); prims(g, ps, INK, inkW * 0.6); g.restore(); }),   // LINEWEIGHT: upper-right 0.58 inkW, lower-left ~1.1 inkW

    fill: mk(key + ':fill', x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, -x0 + pad, -y0 + pad, ppm, (g) => prims(g, ps, col, 0)),
  };
}
export type InkFill = ReturnType<typeof primTex>;

/** a limb segment hanging DOWN from its pivot (length len). kinds: arm / leg / bigU (strong upper arm) / bigF */
// SHAPE: limbs taper toward the extremity (thigh 32->28 mm, shin 28->23, upper arm 27->23, forearm 23->19); widths match at the joints
const LIMB_W: Record<string, [number, number]> = {leg: [0.032, 0.028], shin: [0.028, 0.023], arm: [0.027, 0.023], fore: [0.023, 0.019], bigU: [0.095, 0.08], bigF: [0.082, 0.062]};
export function limbTex(kind: 'arm' | 'fore' | 'leg' | 'shin' | 'bigU' | 'bigF', len: number, skin = '#f2d6bd'): InkFill {
  const [w, w1] = LIMB_W[kind];
  const col = kind === 'bigU' || kind === 'bigF' ? skin : LIMB;
  const ps: Prim[] = [{t: [0, 0, 0, len, w, w1]}];
  if (kind === 'bigU') ps.push({e: [0.012, len * 0.45, 0.058, 0.08, 0]});   // biceps bulge
  const t = primTex(`limb:${kind}:${len.toFixed(3)}:${col}`, ps, col, LIMB_INK, [-w, -w / 2, w + 0.06, len + w / 2]);
  if (kind === 'bigU') { // rolled cream sleeve over the shoulder end (drawn into the fill layer)
    const k2 = `limb:bigU:${len.toFixed(3)}:${col}:sleeve`;
    const f = t.fill; t.fill = mk(k2, f.w, f.h, f.ax, f.ay, 900, (g) => {
      prims(g, ps, col, 0);
      g.save(); g.beginPath(); g.rect(-0.08, -0.07, 0.17, 0.13); g.clip(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.lineWidth = w + 0.004; g.strokeStyle = '#ece0c6'; g.stroke();
      g.beginPath(); g.moveTo(-w / 2 - 0.004, 0.055); g.quadraticCurveTo(0, 0.07, w / 2 + 0.004, 0.055); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke(); g.restore();
    });
  }
  return t;
}
/** cartorio: sleeve over a stick arm segment (jacket / shirt colour, thicker than the limb) */
export function sleeveTex(kind: 'arm' | 'fore', len: number, col: string): InkFill {
  const w = kind === 'arm' ? 0.072 : 0.06, w1 = kind === 'arm' ? 0.06 : 0.05;
  return primTex(`sleeve:${kind}:${col}`, [{t: [0, 0, 0, kind === 'fore' ? len - 0.025 : len, w, w1]}], col, 0.0105, [-w, -w / 2, w + 0.06, len + w / 2], 900);
}
/** long loose hair: ONE smooth shape behind the head and shoulders, with a slow underwater wave (8 phases).
 *  Anchor = head centre (canvas y down). It is drawn behind the body, so nothing hangs over face, necklace or dress. */
export function longHairTex(view: View, col: string, k: number, ph: number): PartTex {
  const rx = SK.RX * k, ry = SK.RY * k;
  return mk(`longhair:${view}:${col}:${k}:${ph}`, 1.3, 1.25, 0.65, 0.4, 900, (g) => {
    const t = ph / 8 * Math.PI * 2, w = (o: number) => Math.sin(t + o) * 0.028;
    const P = () => {
      if (view === 'side') {   // face points +x: the hair streams down and a little behind
        g.moveTo(rx * 0.45, -ry * 0.98);
        g.bezierCurveTo(-rx * 0.75, -ry * 1.28, -rx * 1.34, -ry * 0.5, -rx * 1.28, ry * 0.35);
        g.bezierCurveTo(-rx * 1.24 + w(0), ry * 1.0, -rx * 1.72 + w(1.4), ry * 1.45, -rx * 1.5 + w(2.6), ry * 2.25);
        g.quadraticCurveTo(-rx * 1.05 + w(2.6), ry * 2.0, -rx * 0.8 + w(3.2), ry * 2.34);
        g.quadraticCurveTo(-rx * 0.45 + w(3.2), ry * 1.95, -rx * 0.12 + w(2.2), ry * 1.9);
        g.bezierCurveTo(-rx * 0.42 + w(1), ry * 1.3, rx * 0.1, ry * 0.9, rx * 0.15, ry * 0.5);
        g.lineTo(rx * 0.45, -ry * 0.98);
      } else {
        g.moveTo(0, -ry * 1.17);
        g.bezierCurveTo(rx * 0.86, -ry * 1.19, rx * 1.3, -ry * 0.5, rx * 1.24, ry * 0.25);
        g.bezierCurveTo(rx * 1.16 + w(0), ry * 0.95, rx * 1.62 + w(1.3), ry * 1.35, rx * 1.42 + w(2.4), ry * 2.2);
        g.quadraticCurveTo(rx * 1.02 + w(2.4), ry * 1.98, rx * 0.72 + w(3.3), ry * 2.34);
        g.quadraticCurveTo(rx * 0.42 + w(3), ry * 2.05, 0 + w(3.8), ry * (view === 'back' ? 2.42 : 2.1));
        g.quadraticCurveTo(-rx * 0.42 + w(4.2), ry * 2.05, -rx * 0.72 + w(4.4), ry * 2.34);
        g.quadraticCurveTo(-rx * 1.02 + w(5), ry * 1.98, -rx * 1.42 + w(5), ry * 2.2);
        g.bezierCurveTo(-rx * 1.62 + w(3.9), ry * 1.35, -rx * 1.16 + w(2.6), ry * 0.95, -rx * 1.24, ry * 0.25);
        g.bezierCurveTo(-rx * 1.3, -ry * 0.5, -rx * 0.86, -ry * 1.19, 0, -ry * 1.17);
      }
      g.closePath();
    };
    g.beginPath(); P(); g.fillStyle = col; g.fill(); celBand(g, P, 0.035, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
    const SC = 'rgba(255,255,255,.2)';
    if (view === 'side') brush(g, [-rx * 0.95, -ry * 0.4], [-rx * 1.2 + w(1), ry * 0.9], [-rx * 1.05 + w(2), ry * 1.8], 0.002, 0.012, 0.001, SC);
    else for (const s of [-1, 1]) brush(g, [s * rx * 1.08, ry * 0.05], [s * (rx * 1.08 + 0.01) + w(1 + s), ry * 0.95], [s * rx * 1.14 + w(2 + s), ry * 1.75], 0.002, 0.012, 0.001, SC);
    if (view === 'back') { brush(g, [rx * 0.05, -ry * 0.9], [-rx * 0.35, ry * 0.2], [-rx * 0.2 + w(2), ry * 1.5], 0.002, 0.012, 0.001, SC); brush(g, [rx * 0.35, -ry * 0.7], [rx * 0.6, ry * 0.4], [rx * 0.45 + w(3), ry * 1.6], 0.002, 0.009, 0.001, SC); }
  });
}
/** a small shell-pink hair clip */
function hairClip(g: G, x: number, y: number) {
  g.save(); g.translate(x, y); g.rotate(0.55); g.beginPath(); ell(g, 0, 0, 0.048, 0.021); fillInk(g, '#ff7aa8', 0.008);
  g.beginPath(); g.arc(0.031, 0, 0.017, 0, 7); fillInk(g, '#fff2d0', 0.007); g.restore();
}
export function watchTex(): PartTex {
  return mk('watch', 0.14, 0.1, 0.07, 0.05, 1400, (g) => {
    g.beginPath(); g.rect(-0.04, -0.014, 0.08, 0.028); fillInk(g, '#6a3a1e', 0.007); g.beginPath(); g.arc(0, 0, 0.027, 0, 7); fillInk(g, '#f2c23a', 0.008); g.beginPath(); g.arc(0, 0, 0.017, 0, 7); fillInk(g, '#fbf7ee', 0.004);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.012); g.moveTo(0, 0); g.lineTo(0.009, 0.004); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke();
  });
}
export type HandK = 'fist' | 'open' | 'point' | 'thumb';
export function handTex(kind: HandK, big = false, skin = '#f2d6bd'): InkFill {
  const r = big ? 0.048 : 0.03, col = big ? skin : LIMB;
  const ps: Prim[] = [];
  if (kind === 'fist') ps.push({c: [0, 0.008, r]});
  if (kind === 'open') ps.push({e: [0, 0.018, r * 1.05, r * 1.3, 0]}, {e: [r * 0.95, 0.0, r * 0.38, r * 0.62, -0.7]});
  if (kind === 'point') ps.push({c: [0, 0.006, r]}, {k: [0, 0.01, 0, r + 0.05, r * 0.5]});
  if (kind === 'thumb') ps.push({c: [0, 0.008, r * 1.05]}, {k: [0, 0, 0, r + 0.035, r * 0.75]});
  return primTex(`hand:${kind}:${big}:${col}`, ps, col, big ? 0.011 : LIMB_INK, [-r * 1.6, -r * 1.4, r * 1.6, r * 1.6 + 0.06]);
}
/** shoe at the ankle; side view points to +x. SHAPE: a wedge - square heel, tapered toe that tips up (was an ellipse) */
export function footTex(view: View, col: string, small = false): InkFill {
  const k = small ? 0.8 : 1;
  const ps: Prim[] = view === 'side'
    ? [{p: [[-0.03 * k, -0.002], [0.025 * k, -0.006], [0.07 * k, 0.004], [0.098 * k, 0.012 * k], [0.09 * k, 0.03 * k], [-0.026 * k, 0.03 * k], [-0.034 * k, 0.02 * k]]}, {t: [0, -0.01, 0, 0.006, 0.025, 0.025]}]
    : [{p: [[-0.024 * k, -0.002], [0.024 * k, -0.002], [0.044 * k, 0.026 * k], [0.03 * k, 0.034 * k], [-0.03 * k, 0.034 * k], [-0.044 * k, 0.026 * k]]}, {t: [0, -0.01, 0, 0.006, 0.025, 0.025]}];
  return primTex(`foot2:${view}:${col}:${k}`, ps, col, LIMB_INK, [-0.08, -0.03, 0.11, 0.05]);
}

// ---------- body (anchor = hips) ----------
function bean(g: G, wt: number, wb: number, top: number, bot: number, bulge = 1.05) {
  const h = bot - top, rt = Math.min(wt / 2, h * 0.36), rb = Math.min(wb / 2, h * 0.2);
  const mx = (Math.max(wt, wb) / 2) * bulge, my = top + h * 0.55;
  g.moveTo(0, top);
  g.bezierCurveTo(wt * 0.36, top, wt / 2, top + rt * 0.3, wt / 2, top + rt);
  g.bezierCurveTo(mx, my - h * 0.15, mx, my + h * 0.12, wb / 2, bot - rb);
  g.bezierCurveTo(wb / 2, bot - rb * 0.2, wb * 0.32, bot, 0, bot);
  g.bezierCurveTo(-wb * 0.32, bot, -wb / 2, bot - rb * 0.2, -wb / 2, bot - rb);
  g.bezierCurveTo(-mx, my + h * 0.12, -mx, my - h * 0.15, -wt / 2, top + rt);
  g.bezierCurveTo(-wt / 2, top + rt * 0.3, -wt * 0.36, top, 0, top);
  g.closePath();
}
export function bodyDims(L: Look, view: View) {
  const wd = (L.wide ?? 1) * 0.84, dress = L.outfit === 'dress';   // FACES: bodies 16 % narrower -> head ~1.15-1.25x body width
  return view === 'side' ? {wt: 0.27 * wd, wb: (dress ? 0.42 : 0.31) * wd} : {wt: 0.36 * wd, wb: (dress ? 0.52 : 0.41) * wd};
}
/** SHAPE: one silhouette family per outfit (see SHAPE_GUIDE): suit = trapezoid sack with firm shoulders and squared hem corners,
 *  dress = A-line (narrow rounded shoulders, flared sharp-cornered hem), overalls = broad barrel, vest = long capsule, kid = round pod.
 *  Side view: belly bulges forward, back is flatter. Front view: a small per-character lean (asymmetry). */
export function sackFor(who: Who, view: View): Sack {
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), side = view === 'side', ln = view === 'front' ? SHAPES[who].lean : view === 'back' ? -SHAPES[who].lean : 0.012;
  const fr = side ? 0.1 : 0, bk = side ? 0.07 : 0;
  switch (L.outfit) {
    case 'suit': return {t: wt / 2, m: wb / 2 * 1.04, my: 0.6, b: wb / 2 * 0.95, us: 0.2, ub: 0.07, hem: 0.006, lean: ln, fr, bk};
    case 'dress': return {t: wt / 2 * 0.88, m: wb / 2 * 0.98, my: 0.97, b: wb / 2, us: 0.24, ub: 0.03, hem: 0.016, lean: ln, fr: side ? 0.06 : 0, bk: side ? 0.05 : 0};
    case 'overalls': return {t: wt / 2 * 1.04, m: wb / 2 * 1.05, my: 0.45, b: wb / 2 * 0.9, us: 0.17, ub: 0.14, hem: 0.004, lean: ln, fr: side ? 0.12 : 0, bk};
    case 'vest': return {t: wt / 2 * 0.98, m: wb / 2 * 1.02, my: 0.58, b: wb / 2 * 0.9, us: 0.26, ub: 0.16, hem: 0.004, lean: ln, fr, bk};
    default: return {t: wt / 2, m: wb / 2 * 1.06, my: 0.55, b: wb / 2 * 0.88, us: 0.32, ub: 0.2, hem: 0.0, lean: ln, fr, bk};
  }
}
export function bodyTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], {wt, wb} = bodyDims(L, view), top = -SK.TOP, bot = SK.BOT, W = Math.max(wt, wb) * 1.3 + 0.1;
  const pts = sackPts(top, bot, sackFor(who, view));
  return mk(`body:${who}:${view}`, W, SK.TOP + SK.BOT + 0.1, W / 2, SK.TOP + 0.04, 900, (g) => {
    const P = () => poly(g, pts);
    inkUnder(g, P);
    const side = view === 'side', back = view === 'back', fx = side ? 1 : 0; // fx: details shift to the front edge in side view
    g.beginPath(); P(); g.fillStyle = L.main; g.fill();
    g.save(); g.beginPath(); P(); g.clip();
    const thin = 0.0075;
    const lineP = (pts: [number, number][], w = thin, col = INK) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const band = (y0: number, y1: number, col: string) => { g.fillStyle = col; g.fillRect(-0.5, y0, 1, y1 - y0); lineP([[-0.5, y0], [0.5, y0]]); };
    if (L.outfit === 'suit') {
      band(bot - 0.085, bot + 0.1, L.pants!);
      if (!side && !back) lineP([[0, bot - 0.08], [0, bot]], 0.005, 'rgba(36,23,38,.5)');
      if (L.apron) { // grocer's apron over the suit
        if (back) { lineP([[-0.3, -0.2], [0.3, -0.2]], 0.02, '#efe4cc'); lineP([[-0.04, -0.2], [-0.07, -0.12]], 0.014, '#efe4cc'); lineP([[0.04, -0.2], [0.07, -0.12]], 0.014, '#efe4cc'); }
        else {
          g.beginPath(); if (side) { g.moveTo(-0.02, -0.22); g.lineTo(0.3, -0.22); g.lineTo(0.3, bot + 0.02); g.lineTo(0.0, bot + 0.02); g.closePath(); }
          else { g.moveTo(-0.15, -0.22); g.lineTo(0.15, -0.22); g.lineTo(0.17, bot - 0.005); g.quadraticCurveTo(0, bot + 0.01, -0.17, bot - 0.005); g.closePath(); }
          g.fillStyle = '#efe4cc'; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
          lineP([[-0.3, -0.225], [0.3, -0.225]], 0.014, '#efe4cc'); lineP([[-0.3, -0.232], [0.3, -0.232]], 0.004); lineP([[-0.3, -0.216], [0.3, -0.216]], 0.004);
          if (!side) { g.beginPath(); g.rect(-0.07, -0.15, 0.14, 0.07); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
        }
      }
      if (L.apron === true && back) { /* straps drawn above */ }
      if (back) { lineP([[0, top + 0.06], [0, bot - 0.09]], 0.005, 'rgba(36,23,38,.45)'); g.beginPath(); g.ellipse(0, top + 0.01, 0.07, 0.035, 0, 0, Math.PI); g.fillStyle = L.second; g.fill(); }
      else {
        const cx = fx * 0.085, vw = side ? 0.04 : 0.078;
        g.beginPath(); g.moveTo(cx - vw, top + 0.015); g.lineTo(cx + (side ? 0.01 : 0), top + 0.2); g.lineTo(cx + vw + (side ? 0.06 : 0), top + 0.015); g.closePath(); fillInk(g, L.second, thin);
        // tie
        const tx = cx + (side ? 0.035 : 0);
        g.beginPath(); g.moveTo(tx - 0.02, top + 0.035); g.lineTo(tx + 0.02, top + 0.035); g.lineTo(tx + 0.013, top + 0.062); g.lineTo(tx - 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(tx - 0.013, top + 0.062); g.lineTo(tx - 0.027, top + 0.19); g.lineTo(tx, top + 0.225); g.lineTo(tx + 0.027, top + 0.19); g.lineTo(tx + 0.013, top + 0.062); g.closePath(); fillInk(g, L.accent, 0.006);
        lineP([[tx - 0.018, top + 0.12], [tx + 0.022, top + 0.1]], 0.006, 'rgba(255,255,255,.35)');
        // lapels + opening + buttons
        lineP([[cx - vw, top + 0.015], [cx - 0.02, top + 0.22]], thin); if (!side) lineP([[cx + vw, top + 0.015], [cx + 0.02, top + 0.22]], thin);
        if (!side) { lineP([[0, top + 0.21], [0, L.apron ? -0.22 : bot - 0.085]], 0.005, 'rgba(36,23,38,.55)'); for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.012, y, 0.011, 0, 7); fillInk(g, '#d9c9a8', 0.004); } }
        else for (const y of [top + 0.27, top + 0.36]) { g.beginPath(); g.arc(0.115, y, 0.01, 0, 7); fillInk(g, '#d9c9a8', 0.004); }
        if (!side) { g.beginPath(); g.moveTo(-0.13, top + 0.16); g.lineTo(-0.095, top + 0.13); g.lineTo(-0.08, top + 0.16); g.closePath(); fillInk(g, '#f4ead6', 0.004); lineP([[-0.14, top + 0.163], [-0.07, top + 0.163]], 0.005); }
      }
    } else if (L.outfit === 'vest') {
      // cream shirt, mustard sweater vest, bow tie, trousers
      g.fillStyle = L.second; g.fillRect(-0.5, top - 0.1, 1, 0.8);
      band(-0.075, bot + 0.1, L.pants!);
      g.beginPath();
      if (back) { g.rect(-0.5, top + 0.06, 1, -0.075 - top - 0.06); }
      else if (side) { g.moveTo(-0.5, top + 0.06); g.lineTo(0.06, top + 0.05); g.lineTo(0.13, top + 0.2); g.lineTo(0.5, top + 0.2); g.lineTo(0.5, -0.075); g.lineTo(-0.5, -0.075); g.closePath(); }
      else { g.moveTo(-0.5, top + 0.06); g.lineTo(-0.07, top + 0.04); g.lineTo(0, top + 0.21); g.lineTo(0.07, top + 0.04); g.lineTo(0.5, top + 0.06); g.lineTo(0.5, -0.07); g.lineTo(0.05, -0.07); g.lineTo(0, -0.04); g.lineTo(-0.05, -0.07); g.lineTo(-0.5, -0.07); g.closePath(); }
      g.fillStyle = L.main; g.fill(); g.lineWidth = thin; g.strokeStyle = INK; g.stroke();
      // knit ribbing
      g.save(); g.clip(); for (let x = -0.3; x < 0.3; x += 0.022) lineP([[x, top], [x, 0]], 0.003, 'rgba(36,23,38,.12)'); g.restore();
      if (!back) {
        const bx = side ? 0.115 : 0;
        if (!side) for (const y of [top + 0.26, top + 0.33, top + 0.4]) { g.beginPath(); g.arc(0, y, 0.009, 0, 7); fillInk(g, '#f4ead6', 0.004); }
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx - 0.05, top + 0.02); g.lineTo(bx - 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.moveTo(bx, top + 0.045); g.lineTo(bx + 0.05, top + 0.02); g.lineTo(bx + 0.05, top + 0.075); g.closePath(); fillInk(g, L.accent, 0.006);
        g.beginPath(); g.arc(bx, top + 0.047, 0.013, 0, 7); fillInk(g, L.accent, 0.005);
      }
      lineP([[-0.5, -0.06], [0.5, -0.06]], 0.016, '#5a3a24'); g.fillStyle = '#e8c060'; if (!back) g.fillRect((side ? 0.1 : 0) - 0.014, -0.069, 0.028, 0.018);
    } else if (L.outfit === 'overalls') {
      // collar of the work shirt
      if (!back) { g.beginPath(); const cx = side ? 0.09 : 0; g.moveTo(cx - 0.08, top + 0.01); g.lineTo(cx - 0.01, top + 0.07); g.lineTo(cx - 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        g.beginPath(); g.moveTo(cx + 0.08, top + 0.01); g.lineTo(cx + 0.01, top + 0.07); g.lineTo(cx + 0.05, top + 0.09); g.closePath(); fillInk(g, '#f6eedc', 0.006);
        for (const y of [top + 0.1, top + 0.15]) { g.beginPath(); g.arc(cx, y, 0.008, 0, 7); fillInk(g, '#fff', 0.004); } }
      // plaid hint
      for (let x = -0.3; x < 0.3; x += 0.06) lineP([[x, top], [x, 0]], 0.006, 'rgba(208,83,47,.22)');
      for (let y = top; y < 0; y += 0.06) lineP([[-0.3, y], [0.3, y]], 0.006, 'rgba(208,83,47,.22)');
      band(-0.17, bot + 0.1, L.second);
      const strap = (x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 0.05; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.035; g.strokeStyle = L.second; g.stroke(); };
      if (back) { strap(-0.13, top + 0.02, 0.08, -0.17); strap(0.13, top + 0.02, -0.08, -0.17); }
      else {
        const bx = side ? 0.06 : 0, bw = side ? 0.1 : 0.12;
        strap(bx - bw + 0.02, top + 0.19, side ? -0.06 : -0.14, top + 0.0); if (!side) strap(bx + bw - 0.02, top + 0.19, 0.14, top + 0.0);
        g.beginPath(); g.rect(bx - bw, top + 0.17, bw * 2 + (side ? 0.2 : 0), -0.16 - top - 0.17); fillInk(g, L.second, thin);
        g.beginPath(); g.rect(bx - 0.055, top + 0.23, 0.11, 0.08); g.setLineDash([0.008, 0.007]); g.lineWidth = 0.004; g.strokeStyle = '#e8c060'; g.stroke(); g.setLineDash([]);
        for (const x of side ? [bx - bw + 0.02] : [bx - bw + 0.02, bx + bw - 0.02]) { g.beginPath(); g.arc(x, top + 0.19, 0.014, 0, 7); fillInk(g, L.accent, 0.005); }
        if (!side) lineP([[0, -0.1], [0, bot]], 0.005, 'rgba(36,23,38,.45)');
      }
    } else if (L.outfit === 'pijama') {
      for (let x = -0.36; x < 0.36; x += 0.06) { g.fillStyle = L.second; g.fillRect(x, top - 0.1, 0.022, 0.9); }
      lineP([[-0.5, -0.07], [0.5, -0.07]], 0.008);
      if (!back) { const cx = side ? 0.09 : 0;
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, top + 0.1); g.lineTo(cx + s * 0.1, top + 0.01); g.lineTo(cx + s * 0.03, top); g.closePath(); fillInk(g, L.second, thin); }
        lineP([[cx, top + 0.1], [cx, -0.08]], 0.007);
        for (const y of [top + 0.17, top + 0.26, top + 0.35]) { g.beginPath(); g.arc(cx + 0.022, y, 0.012, 0, 7); fillInk(g, L.accent, 0.004); }
        if (!side) { g.beginPath(); g.rect(0.06, top + 0.16, 0.08, 0.07); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke(); } }
    } else if (L.outfit === 'dress') {
      if (L.dots) { g.fillStyle = L.dots; let r = 0; for (let y = top + 0.03; y < bot; y += 0.055, r++) for (let x = -0.33 + (r % 2) * 0.0325; x < 0.34; x += 0.065) { g.beginPath(); g.arc(x, y, 0.0085, 0, 7); g.fill(); } }
      // belt
      g.fillStyle = L.accent; g.fillRect(-0.5, -0.215, 1, 0.032); lineP([[-0.5, -0.215], [0.5, -0.215]], 0.006); lineP([[-0.5, -0.183], [0.5, -0.183]], 0.006);
      if (!back) { g.beginPath(); g.rect((side ? 0.1 : 0) - 0.022, -0.222, 0.044, 0.046); fillInk(g, '#f2e3c0', 0.005); }
      else { g.beginPath(); g.ellipse(-0.035, -0.2, 0.035, 0.02, 0.3, 0, 7); fillInk(g, L.accent, 0.005); g.beginPath(); g.ellipse(0.035, -0.2, 0.035, 0.02, -0.3, 0, 7); fillInk(g, L.accent, 0.005); }
      if (L.apron && !back) { const ax = side ? 0.08 : 0, aw = side ? 0.07 : 0.1;
        g.beginPath(); g.rect(ax - aw * 0.6, -0.36, aw * 1.2, 0.16); fillInk(g, '#fffaf0', thin);
        g.beginPath(); g.moveTo(ax - aw, -0.2); g.lineTo(ax + aw, -0.2); g.lineTo(ax + aw * 1.5, bot - 0.015); g.quadraticCurveTo(ax, bot + 0.02, ax - aw * 1.5, bot - 0.015); g.closePath(); fillInk(g, '#fffaf0', thin);
        lineP([[ax - aw * 0.6, -0.36], [ax - aw * 0.9, top]], 0.014, '#fffaf0'); lineP([[ax + aw * 0.6, -0.36], [ax + aw * 0.9, top]], 0.014, '#fffaf0');
        g.beginPath(); g.rect(ax - 0.05, -0.12, 0.1, 0.07); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
      // skirt pleats + hem
      for (const x of [-0.12, -0.04, 0.04, 0.12]) lineP([[x * 0.8, -0.16], [x * 1.25, bot - 0.02]], 0.004, 'rgba(36,23,38,.28)');
      g.beginPath(); for (let x = -0.3; x <= 0.3; x += 0.03) g.lineTo(x, bot - 0.04 + Math.sin(x * 100) * 0.006); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke();
      // collar
      if (!back) {
        const cx = side ? 0.08 : 0;
        const petal = (s: number) => { g.beginPath(); g.moveTo(cx, top + 0.03); g.quadraticCurveTo(cx + s * 0.1, top + 0.0, cx + s * 0.11, top + 0.055); g.quadraticCurveTo(cx + s * 0.07, top + 0.11, cx, top + 0.06); g.closePath(); fillInk(g, L.second, 0.0065);
          if (L.lace) { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + s * (0.02 + k * 0.026), top + 0.085 - k * 0.006, 0.011, 0, Math.PI); g.lineWidth = 0.004; g.strokeStyle = INK; g.stroke(); } } };
        if (!side) petal(-1); petal(1);
        if (L.lace) { g.beginPath(); g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.022, 0.028, 0, 0, 7); fillInk(g, L.accent, 0.005); g.beginPath(); g.ellipse(cx + (side ? 0.03 : 0), top + 0.11, 0.011, 0.015, 0, 0, 7); g.fillStyle = '#fff6e0'; g.fill(); }
        else for (const y of [top + 0.13, top + 0.19, top + 0.25]) { g.beginPath(); g.arc(cx + (side ? 0.04 : 0), y, 0.009, 0, 7); fillInk(g, L.second, 0.004); }
      } else { g.beginPath(); g.ellipse(0, top + 0.02, 0.09, 0.04, 0, 0, Math.PI); fillInk(g, L.second, 0.006); }
    } else if (L.outfit === 'jacket') {
      // zip jacket open over a t-shirt, ribbed collar and hem, chest patch, jeans
      band(-0.04, bot + 0.1, L.pants!);
      if (!back) {
        const cx = side ? 0.1 : 0, vw = side ? 0.035 : 0.075;
        g.beginPath(); g.moveTo(cx - vw, top - 0.02); g.lineTo(cx + vw, top - 0.02); g.lineTo(cx + vw * 0.55, -0.075); g.lineTo(cx - vw * 0.55, -0.075); g.closePath(); fillInk(g, L.second, thin);
        for (const sg of side ? [1] : [-1, 1]) { g.beginPath(); g.moveTo(cx + sg * vw, top - 0.02); g.lineTo(cx + sg * (vw + 0.07), top + 0.05); g.lineTo(cx + sg * (vw - 0.005), top + 0.15); g.closePath(); fillInk(g, L.accent, thin);
          lineP([[cx + sg * vw * 0.92, top + 0.1], [cx + sg * vw * 0.58, -0.075]], 0.006, L.accent); }
        if (!side) { g.beginPath(); g.arc(-0.13, top + 0.21, 0.032, 0, 7); fillInk(g, L.accent, 0.006); g.beginPath(); g.arc(-0.13, top + 0.21, 0.013, 0, 7); fillInk(g, '#fbf6ea', 0.004);
          for (const sg of [-1, 1]) lineP([[sg * 0.09, -0.19], [sg * 0.16, -0.14]], 0.008); }
        else lineP([[-0.04, -0.19], [0.04, -0.14]], 0.008);
      } else { lineP([[-0.25, top + 0.14], [0.25, top + 0.14]], 0.006); g.beginPath(); g.arc(0, top + 0.28, 0.06, 0, 7); fillInk(g, L.accent, thin); g.beginPath(); g.arc(0, top + 0.28, 0.025, 0, 7); fillInk(g, '#fbf6ea', 0.004); }
      band(-0.085, -0.035, L.accent); for (let x = -0.3; x < 0.3; x += 0.02) lineP([[x, -0.083], [x, -0.037]], 0.004, 'rgba(36,23,38,.35)');
      lineP([[-0.4, -0.035], [0.4, -0.035]], thin);
    } else if (L.outfit === 'plaid') {
      // checked shirt (xadrez), collar and button placket, jeans
      for (let x = -0.33; x < 0.34; x += 0.085) { g.fillStyle = 'rgba(20,40,30,.38)'; g.fillRect(x, top - 0.1, 0.036, 0.8); lineP([[x + 0.06, top], [x + 0.06, 0.1]], 0.006, L.second); }
      for (let y = top + 0.03; y < 0.1; y += 0.085) { g.fillStyle = 'rgba(20,40,30,.38)'; g.fillRect(-0.5, y, 1, 0.036); lineP([[-0.4, y + 0.06], [0.4, y + 0.06]], 0.006, L.second); }
      band(-0.07, bot + 0.1, L.pants!);
      if (!back) { const cx = side ? 0.09 : 0;
        lineP([[cx, top + 0.06], [cx, -0.07]], 0.03, L.main); lineP([[cx - 0.016, top + 0.06], [cx - 0.016, -0.07]], 0.004); lineP([[cx + 0.016, top + 0.06], [cx + 0.016, -0.07]], 0.004);
        for (const y of [top + 0.13, top + 0.23, top + 0.33, top + 0.42]) { g.beginPath(); g.arc(cx, y, 0.01, 0, 7); fillInk(g, '#fbf6ea', 0.004); }
        for (const sg of side ? [1] : [-1, 1]) { g.beginPath(); g.moveTo(cx, top + 0.035); g.lineTo(cx + sg * 0.11, top - 0.01); g.lineTo(cx + sg * 0.075, top + 0.11); g.closePath(); fillInk(g, L.main, thin); }
        if (!side) { g.beginPath(); g.rect(0.06, top + 0.18, 0.085, 0.08); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke(); } }
      lineP([[-0.5, -0.06], [0.5, -0.06]], 0.016, '#5a3a24');
    } else if (L.outfit === 'swim') {
      // bare torso + bright swim shorts
      if (!back) { lineP([[side ? 0.02 : -0.085, top + 0.17], [side ? 0.09 : -0.015, top + 0.185]], 0.006, 'rgba(140,80,60,.65)'); if (!side) lineP([[0.015, top + 0.185], [0.085, top + 0.17]], 0.006, 'rgba(140,80,60,.65)');
        g.beginPath(); g.arc(side ? 0.06 : 0, -0.17, 0.008, 0, 7); g.fillStyle = 'rgba(140,80,60,.8)'; g.fill(); }
      else lineP([[0, top + 0.1], [0, -0.16]], 0.006, 'rgba(140,80,60,.5)');
      band(-0.105, bot + 0.1, L.shorts!);
      lineP([[-0.5, -0.07], [0.5, -0.07]], 0.014, '#fbf6ea');
      if (!back) { lineP([[side ? 0.1 : -0.012, -0.075], [side ? 0.12 : -0.03, -0.015]], 0.008, '#fbf6ea'); if (!side) lineP([[0.012, -0.075], [0.03, -0.015]], 0.008, '#fbf6ea'); }
      for (const [x, y] of [[-0.09, -0.02], [0.08, -0.01], [0.02, 0.035]]) { g.beginPath(); g.arc(x, y, 0.014, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); }
    } else if (L.outfit === 'kid') {
      // striped shirt, shorts, suspenders
      for (let y = top + 0.04; y < -0.1; y += 0.07) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-0.5, y, 1, 0.025); }
      band(-0.12, bot + 0.1, L.second);
      const sus = (x0: number, x1: number) => { g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, -0.12); g.lineWidth = 0.032; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.02; g.strokeStyle = L.accent; g.stroke(); };
      if (back) { sus(-0.12, 0.08); sus(0.12, -0.08); }
      else if (side) sus(0.0, 0.07);
      else { sus(-0.1, -0.085); sus(0.1, 0.085); for (const x of [-0.085, 0.085]) { g.beginPath(); g.arc(x, -0.12, 0.012, 0, 7); fillInk(g, '#f2e3c0', 0.004); } }
    }
    g.restore();
    celBand(g, P, 0.035, -0.02);
    g.beginPath(); P(); inkS(g);
  });
}

// ---------- head (anchor = head centre); hair painted into the head texture ----------
function hairFront(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle, col = L.hair;
  if (st === 'long') {
    const P = () => {
      g.moveTo(-rx * 1.04, ry * 0.22); g.bezierCurveTo(-rx * 1.2, -ry * 0.55, -rx * 0.78, -ry * 1.12, 0, -ry * 1.11);
      g.bezierCurveTo(rx * 0.78, -ry * 1.12, rx * 1.2, -ry * 0.55, rx * 1.04, ry * 0.22);
      g.bezierCurveTo(rx * 0.9, -ry * 0.05, rx * 0.86, -ry * 0.3, rx * 0.72, -ry * 0.48);
      g.bezierCurveTo(rx * 0.2, -ry * 0.44, -rx * 0.22, -ry * 0.55, -rx * 0.42, -ry * 0.78);
      g.bezierCurveTo(-rx * 0.52, -ry * 0.5, -rx * 0.9, -ry * 0.36, -rx * 1.04, ry * 0.22); g.closePath();
    };
    g.beginPath(); P(); g.fillStyle = col; g.fill(); celBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
    brush(g, [-rx * 0.3, -ry * 0.92], [rx * 0.25, -ry * 0.86], [rx * 0.72, -ry * 0.6], 0.002, 0.01, 0.001, 'rgba(255,255,255,.22)');
    hairClip(g, rx * 0.7, -ry * 0.66);
    return;
  }
  if (st === 'curly') {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.0 + i / 10); pts.push([Math.cos(a) * rx * 0.97, Math.sin(a) * ry * 0.93 - ry * 0.06, rx * 0.25]); }
    for (const x of [-0.62, -0.25, 0.14, 0.52]) pts.push([x * rx, -ry * 0.74 + Math.abs(x) * ry * 0.1, rx * 0.22]);
    for (const [x, y, r] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = OUT * 2; g.strokeStyle = INK; g.stroke(); }
    for (const [x, y, r] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); }
    g.beginPath(); ell(g, 0, -ry * 0.86, rx * 0.8, ry * 0.27); g.fillStyle = col; g.fill();
    g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.24)';
    for (const [x, y] of [[-0.55, -0.8], [-0.1, -1.0], [0.4, -0.9]]) { g.beginPath(); g.arc(rx * x, ry * y, rx * 0.11, 3.4, 5.3); g.stroke(); }
    return;
  }
  g.beginPath(); hairFront2(g, L, rx, ry); g.fillStyle = col; g.fill();
  const P = () => hairFront2(g, L, rx, ry);
  celBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
  // strands
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.55)';
  const SC = 'rgba(36,23,38,.55)';   // SHAPE: strands are tapered brush strokes that follow the swoop
  if (st === 'part' || st === 'slick' || st === 'kid') { brush(g, [-rx * 0.26, -ry * 0.86], [rx * 0.25, -ry * 0.82], [rx * 0.62, -ry * 0.48], 0.002, 0.009, 0.001, SC); brush(g, [-rx * 0.05, -ry * 1.0], [rx * 0.5, -ry * 0.92], [rx * 0.86, -ry * 0.55], 0.002, 0.007, 0.001, SC); }
  if (st === 'slick') { g.beginPath(); g.moveTo(-rx * 0.5, -ry * 0.85); g.quadraticCurveTo(0, -ry * 1.05, rx * 0.5, -ry * 0.88); g.lineWidth = 0.012; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); }
  if (st === 'bob' || st === 'wave' || st === 'bun') { brush(g, [rx * 0.22, -ry * 0.82], [-rx * 0.35, -ry * 0.75], [-rx * 0.85, -ry * 0.2], 0.002, 0.008, 0.001, SC); brush(g, [rx * 0.32, -ry * 0.8], [rx * 0.8, -ry * 0.7], [rx * 0.98, -ry * 0.15], 0.002, 0.007, 0.001, SC); }
  if (st === 'wave') { g.lineWidth = 0.007; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * rx * 1.05, -ry * 0.1); g.quadraticCurveTo(s * rx * 0.92, ry * 0.05, s * rx * 1.08, ry * 0.2); g.quadraticCurveTo(s * rx * 1.2, ry * 0.32, s * rx * 1.0, ry * 0.45); g.stroke(); } }
  if (st === 'kid') { for (const [x, a] of [[-0.3, -0.5], [0.0, 0], [0.32, 0.5]]) { g.save(); g.translate(rx * x, -ry * 1.04); g.rotate(a); g.beginPath(); g.moveTo(-0.025, 0.02); g.lineTo(0.0, -0.05); g.lineTo(0.025, 0.02); g.closePath(); fillInk(g, col, 0.009); g.restore(); } }
}
// path-only twin of hairFront (for the cel band + outline)
function hairFront2(g: G, L: Look, rx: number, ry: number) {
  const st = L.hairStyle;
  if (st === 'bob' || st === 'wave') {
    g.moveTo(-rx * 1.14, ry * 0.5); g.quadraticCurveTo(-rx * 1.24, -ry * 0.2, -rx * 1.06, -ry * 0.25);
    g.ellipse(0, -ry * 0.1, rx * 1.08, ry * 1.02, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(rx * 1.24, -ry * 0.2, rx * 1.14, ry * 0.5); g.lineTo(rx * 1.24, ry * 0.66); g.quadraticCurveTo(rx * 0.98, ry * 0.6, rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(rx * 0.84, -ry * 0.05, rx * 0.6, -ry * 0.48); g.lineTo(rx * 0.28, -ry * 0.74);   // SHAPE: side part notch + swept bang
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.36, -rx * 0.68, -ry * 0.28); g.quadraticCurveTo(-rx * 0.86, -ry * 0.05, -rx * 0.8, ry * 0.46);
    g.quadraticCurveTo(-rx * 0.98, ry * 0.6, -rx * 1.24, ry * 0.66); g.lineTo(-rx * 1.14, ry * 0.5);
  } else if (st === 'bun') {
    g.moveTo(-rx * 1.0, -ry * 0.02); g.ellipse(0, -ry * 0.06, rx * 1.04, ry * 1.0, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.quadraticCurveTo(rx * 0.95, -ry * 0.5, rx * 0.45, -ry * 0.55); g.quadraticCurveTo(rx * 0.12, -ry * 0.6, 0, -ry * 0.78);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.6, -rx * 0.45, -ry * 0.55); g.quadraticCurveTo(-rx * 0.95, -ry * 0.5, -rx * 1.0, -ry * 0.02);
  } else {
    // SHAPE: off-centre parting (x = -0.3 rx) with a sharp notch, a fringe that swoops to a pointed lock at the right temple,
    // a short pointed lock left of the part and pointed sideburns (was a symmetric rounded scallop)
    // FACES: under a hat the sides stop high (short pointed sideburn) -> no "wig / ear-muff" flaps below the brim
    const hi = st === 'slick' ? 0.08 : L.hat ? 0.24 : 0, k = st === 'kid' ? 1.06 : 1.03;
    g.moveTo(-rx * 1.0, ry * (0.06 - hi)); g.lineTo(-rx * k, -ry * 0.08); g.ellipse(0, -ry * 0.08, rx * k, ry * k, 0, Math.PI * 1.0, Math.PI * 2.0);
    g.lineTo(rx * 0.99, ry * (0.04 - hi)); g.quadraticCurveTo(rx * 0.9, -ry * (0.2 + hi), rx * 0.8, -ry * (0.36 + hi));
    g.quadraticCurveTo(rx * 0.35, -ry * (0.34 + hi), -rx * 0.14, -ry * (0.6 + hi));
    g.lineTo(-rx * 0.3, -ry * (0.76 + hi));
    g.quadraticCurveTo(-rx * 0.4, -ry * (0.6 + hi), -rx * 0.52, -ry * (0.47 + hi));
    g.quadraticCurveTo(-rx * 0.66, -ry * (0.62 + hi), -rx * 0.84, -ry * (0.5 + hi));
    g.quadraticCurveTo(-rx * 0.92, -ry * (0.25 + hi), -rx * 1.0, ry * (0.06 - hi));
  }
  g.closePath();
}
/** side view: hair covers top + back (face points +x); back view: hair covers everything but the nape */
function hairSideBack(g: G, L: Look, rx: number, ry: number, view: View) {
  if (L.hairStyle === 'long') {
    if (view === 'back') return;   // the long shape covers the back of the head (drawn over it, see longHairTex)
    const P = () => { g.moveTo(rx * 0.92, -ry * 0.52); g.bezierCurveTo(rx * 0.75, -ry * 1.0, rx * 0.3, -ry * 1.14, -rx * 0.15, -ry * 1.1);
      g.bezierCurveTo(-rx * 0.9, -ry * 1.04, -rx * 1.24, -ry * 0.4, -rx * 1.16, ry * 0.3); g.bezierCurveTo(-rx * 0.8, ry * 0.4, -rx * 0.4, ry * 0.2, -rx * 0.25, -ry * 0.1);
      g.bezierCurveTo(-rx * 0.1, -ry * 0.5, rx * 0.5, -ry * 0.4, rx * 0.92, -ry * 0.52); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = L.hair; g.fill(); celBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
    hairClip(g, rx * 0.28, -ry * 0.76);
    return;
  }
  if (L.hairStyle === 'curly') {
    const pts: [number, number, number][] = [];
    if (view === 'back') { for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.85 + 1.3 * i / 12); pts.push([Math.cos(a) * rx * 0.97, Math.sin(a) * ry * 0.93 - ry * 0.05, rx * 0.25]); }
      for (const y of [-0.55, -0.15, 0.22]) for (const x of [-0.45, 0, 0.45]) pts.push([x * rx, y * ry, rx * 0.36]); }
    else { for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.9 + 0.95 * i / 10); pts.push([Math.cos(a) * rx * 0.98, Math.sin(a) * ry * 0.94 - ry * 0.05, rx * 0.25]); }
      for (const [x, y] of [[-0.6, -0.3], [-0.55, 0.05], [-0.25, -0.6], [0.15, -0.68]]) pts.push([x * rx, y * ry, rx * 0.34]); }
    for (const [x, y, r] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = OUT * 2; g.strokeStyle = INK; g.stroke(); }
    for (const [x, y, r] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = L.hair; g.fill(); }
    return;
  }
  const P = () => {
    if (view === 'back') {
      if (L.hairStyle === 'bob' || L.hairStyle === 'wave') { g.moveTo(-rx * 1.14, ry * 0.5); g.ellipse(0, -ry * 0.08, rx * 1.12, ry * 1.04, 0, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(rx * 0.5, ry * 0.42); g.lineTo(0, ry * 0.56); g.lineTo(-rx * 0.5, ry * 0.42); g.closePath(); }
      else { // FACES: RC back of head = white ball under a dark hair CAP: lower edge at ear height with a pointed nape, crown whorl
        const lo = L.hat ? 0.36 : 0.4;   // rounded hairline below the equator, short point at the nape (no up-notch -> no "mask")
        g.moveTo(-rx * 1.0, ry * lo); g.ellipse(0, -ry * 0.04, rx * 1.04, ry * 1.0, 0, Math.PI * 0.97, Math.PI * 2.03);
        g.quadraticCurveTo(rx * 0.6, ry * (lo + 0.24), rx * 0.12, ry * (lo + 0.3)); g.lineTo(0, ry * (lo + 0.38)); g.lineTo(-rx * 0.12, ry * (lo + 0.3));
        g.quadraticCurveTo(-rx * 0.6, ry * (lo + 0.24), -rx * 1.0, ry * lo); }
    } else {
      const long = L.hairStyle === 'bob' || L.hairStyle === 'wave';
      g.moveTo(rx * 0.55, -ry * 0.82);
      g.quadraticCurveTo(rx * 0.1, -ry * 0.45, -rx * 0.12, -ry * 0.2);
      g.quadraticCurveTo(-rx * 0.3, long ? ry * 0.3 : ry * 0.05, long ? -rx * 0.3 : -rx * 0.45, long ? ry * 0.7 : ry * 0.6);
      if (long) g.quadraticCurveTo(-rx * 1.1, ry * 0.75, -rx * 1.07, 0);
      else { g.lineTo(-rx * 0.86, ry * 0.56); g.quadraticCurveTo(-rx * 1.02, ry * 0.3, -rx * 1.07, 0); }   // SHAPE: pointed nape
      g.ellipse(0, -ry * 0.04, rx * 1.07, ry * 1.04, 0, Math.PI, Math.PI * 1.72);
      g.lineTo(rx * 0.9, -ry * 0.6); g.quadraticCurveTo(rx * 0.7, -ry * 0.72, rx * 0.55, -ry * 0.82);   // SHAPE: forelock tip
    }
    g.closePath();
  };
  g.beginPath(); P(); g.fillStyle = L.hair; g.fill(); celBand(g, P, 0.03, 0.02, '#c9bccc'); g.beginPath(); P(); inkS(g);
  g.lineWidth = 0.0055; g.strokeStyle = 'rgba(36,23,38,.5)';
  if (view === 'back') { brush(g, [rx * 0.05, -ry * 0.75], [-rx * 0.2, -ry * 0.55], [-rx * 0.1, -ry * 0.3], 0.002, 0.008, 0.001, 'rgba(255,255,255,.22)'); return; }   // FACES: parting/whorl highlight
  g.beginPath(); g.moveTo(-rx * 0.2, -ry * 0.8); g.quadraticCurveTo(-rx * 0.7, -ry * 0.6, -rx * 0.8, -ry * 0.1); g.stroke();
}
export function headTex(who: Who, view: View): PartTex {
  const L = LOOKS[who], k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k;
  return mk(`head:${who}:${view}`, rx * 2.8, ry * 3.0, rx * 1.4, ry * 1.6, 1150, (g) => {
    // hair behind the head (bun, bob volume)
    if (L.pony) { const px = view === 'side' ? -rx * 1.15 : rx * 1.1, py = -ry * 0.25; g.beginPath(); ell(g, px, py + 0.06, 0.07 * k, 0.15 * k, view === 'side' ? 0.35 : -0.35); fillInk(g, L.hair); g.beginPath(); g.arc(px * 0.9, py - 0.06, 0.035 * k, 0, 7); fillInk(g, '#f2b234', 0.008); }
    if (L.hairStyle === 'bun') { const bx = view === 'side' ? -rx * 0.75 : 0, by = view === 'side' ? -ry * 0.75 : -ry * 1.02; g.beginPath(); g.arc(bx, by, 0.075 * k, 0, 7); fillInk(g, L.hair);
      g.beginPath(); g.arc(bx, by, 0.045 * k, 0.5, 2.6); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.5)'; g.stroke(); }
    const hp = headPts(who, view, rx, ry), P = () => poly(g, hp);
    inkUnder(g, P);
    g.beginPath(); P(); g.fillStyle = FACE; g.fill();   // FACES: near-white ball for everybody
    celBand(g, P, 0.03, -0.035, '#ebe7ee');               // FACES: barely-there cel band (RC faces stay white)
    g.beginPath(); P(); inkS(g);
    if (view === 'front') hairFront(g, L, rx, ry);
    else hairSideBack(g, L, rx, ry, view);
    if (view === 'side') { g.beginPath(); ell(g, -rx * 0.18, ry * 0.12, 0.03 * k, 0.042 * k); fillInk(g, L.skin, 0.009); g.beginPath(); g.arc(-rx * 0.18, ry * 0.12, 0.016 * k, -1.2, 1.2); g.lineWidth = 0.005; g.stroke(); }
    if (view === 'back' && L.hairStyle !== 'bob' && L.hairStyle !== 'wave' && L.hairStyle !== 'long') for (const sx of [-1, 1]) { g.beginPath(); ell(g, sx * rx * 1.0, ry * 0.12, 0.028 * k, 0.04 * k); fillInk(g, FACE, 0.009); }   // FACES: ears = "back of the head" cue
    if (view === 'back' && L.hairStyle !== 'long') { g.beginPath(); g.moveTo(-0.05, ry * 0.86); g.quadraticCurveTo(0, ry * 0.68, 0.05, ry * 0.75); g.lineWidth = 0.005; g.strokeStyle = 'rgba(36,23,38,.4)'; g.stroke(); }
  });
}
/** hats: anchor = head centre (same frame as the head texture) */
export function hatTex(who: Who, view: View): PartTex | null {
  const L = LOOKS[who]; if (!L.hat) return null;
  const k = L.headK ?? 1, rx = SK.RX * k, ry = SK.RY * k, col = L.hatCol!, band = L.hatBand ?? INK, by0 = -ry * 0.58;
  const sd = view === 'side' ? 1 : 0;
  // SHAPE: hats sit askew (front: per-character tilt; side: brim snapped down at the front), brims are lenses with pointed,
  // up-turned tips (was flat ellipses), crowns are tapered with a pinch (was rounded domes)
  const tilt = view === 'side' ? (L.hat === 'cloche' ? 0.04 : 0.07) : view === 'back' ? -SHAPES[who].tilt : SHAPES[who].tilt;
  return mk(`hat:${who}:${view}`, rx * 3.2, ry * 2.6, rx * 1.6, ry * 1.85, 1100, (g) => {
    const by = L.hat === 'cloche' ? by0 - 0.025 : L.hat === 'cap' ? by0 + 0.01 : by0;
    g.translate(0, by); g.rotate(tilt); g.translate(0, -by);
    /** brim lens: pointed tips lifted by `up`; half = front (lower) half only */
    const lens = (cx: number, hw: number, th: number, up: number, half: boolean) => {
      g.beginPath(); g.moveTo(cx - hw, by - up);
      if (!half) g.quadraticCurveTo(cx, by - th * 1.9, cx + hw, by - up); else g.quadraticCurveTo(cx, by + th * 0.1, cx + hw, by - up);
      g.quadraticCurveTo(cx, by + th * 2.1, cx - hw, by - up); g.closePath(); fillInk(g, col);
    };
    if (L.hat === 'fedora') {
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, false);
      const C = () => { g.moveTo(-rx * 0.78, by); g.lineTo(-rx * 0.68, by - 0.15); g.quadraticCurveTo(-rx * 0.56, by - 0.205, -rx * 0.22, by - 0.19); g.lineTo(-rx * 0.02, by - 0.155);
        g.lineTo(rx * 0.2, by - 0.195); g.quadraticCurveTo(rx * 0.58, by - 0.205, rx * 0.7, by - 0.15); g.lineTo(rx * 0.8, by); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.0, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.beginPath(); g.moveTo(-rx, by - 0.05); g.lineTo(rx, by - 0.058); g.lineTo(rx, by - 0.008); g.lineTo(-rx, by - 0.008); g.closePath(); g.fill(); g.restore();
      g.beginPath(); C(); inkS(g);
      brush(g, [-rx * 0.12, by - 0.17], [-rx * 0.06, by - 0.13], [-rx * 0.02, by - 0.11], 0.002, 0.007, 0.001);
      lens(sd * 0.03, rx * 1.42, 0.036, 0.03, true);
    } else if (L.hat === 'boater') {
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, false);
      const C = () => { g.moveTo(-rx * 0.74, by); g.lineTo(-rx * 0.66, by - 0.125); g.lineTo(rx * 0.66, by - 0.125); g.lineTo(rx * 0.74, by); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); g.save(); g.beginPath(); C(); g.clip(); g.fillStyle = band; g.fillRect(-rx, by - 0.062, rx * 2, 0.042);
      g.lineWidth = 0.004; g.strokeStyle = 'rgba(122,59,34,.45)'; for (let x = -rx * 0.7; x < rx * 0.7; x += 0.02) { g.beginPath(); g.moveTo(x, by - 0.125); g.lineTo(x + 0.01, by - 0.062); g.stroke(); } g.restore();
      g.beginPath(); C(); inkS(g); g.beginPath(); ell(g, 0, by - 0.125, rx * 0.66, 0.026); fillInk(g, col);
      lens(sd * 0.02, rx * 1.34, 0.032, 0.012, true);
    } else if (L.hat === 'cloche') {
      // bell pulled down on one side (asymmetric hem dipping toward the flower)
      const C = () => { g.moveTo(-rx * 1.12, by + 0.05); g.bezierCurveTo(-rx * 1.2, by - 0.24, rx * 1.14, by - 0.22, rx * 1.14, by + 0.09); g.lineTo(rx * 1.22, by + 0.13);
        g.quadraticCurveTo(rx * 0.3, by + 0.02, -rx * 1.0, by + 0.09); g.lineTo(-rx * 1.12, by + 0.05); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.02, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.beginPath(); g.moveTo(-rx * 1.2, by + 0.01); g.quadraticCurveTo(0, by - 0.06, rx * 1.2, by + 0.05); g.lineWidth = 0.035; g.strokeStyle = band; g.stroke(); g.restore();
      g.beginPath(); C(); inkS(g);
      const fx = sd ? -rx * 0.45 : rx * 0.62; // flower
      for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(fx + Math.cos(a) * 0.022, by - 0.04 + Math.sin(a) * 0.022, 0.019, 0, 7); fillInk(g, '#f2e3c0', 0.005); }
      g.beginPath(); g.arc(fx, by - 0.04, 0.014, 0, 7); fillInk(g, '#f2b234', 0.005);
    } else if (L.hat === 'gorro') {
      const s0 = view === 'back' ? -1 : 1;
      const C = () => { g.moveTo(-rx * 1.0, by + 0.05); g.quadraticCurveTo(-rx * 0.9, by - 0.2, 0, by - 0.19); g.quadraticCurveTo(s0 * rx * 1.2, by - 0.2, s0 * rx * 1.36, by + 0.07);
        g.quadraticCurveTo(s0 * rx * 0.96, by - 0.03, rx * 0.98, by + 0.05); g.quadraticCurveTo(0, by - 0.02, -rx * 1.0, by + 0.05); g.closePath(); };
      inkUnder(g, C, 0.6); g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.02, '#c8bccf'); g.beginPath(); C(); inkS(g);
      g.beginPath(); g.arc(s0 * rx * 1.36, by + 0.09, 0.04, 0, 7); fillInk(g, band, 0.008);
      g.beginPath(); g.moveTo(-rx * 1.03, by + 0.055); g.quadraticCurveTo(0, by - 0.03, rx * 1.03, by + 0.055); g.lineWidth = 0.045; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.03; g.strokeStyle = band; g.stroke();
    } else if (L.hat === 'cap') {
      // crown puffs forward over a pointed peak (side) / a shield-shaped peak (front)
      const C = sd ? () => { g.moveTo(-rx * 1.06, by + 0.02); g.bezierCurveTo(-rx * 1.2, by - 0.2, rx * 1.0, by - 0.23, rx * 1.22, by - 0.01); g.quadraticCurveTo(0, by + 0.05, -rx * 1.06, by + 0.02); g.closePath(); }
        : () => { g.moveTo(-rx * 1.08, by + 0.02); g.bezierCurveTo(-rx * 1.24, by - 0.17, rx * 1.1, by - 0.21, rx * 1.14, by - 0.0); g.quadraticCurveTo(0, by + 0.05, -rx * 1.08, by + 0.02); g.closePath(); };
      inkUnder(g, C, 0.6);
      g.beginPath(); C(); g.fillStyle = col; g.fill(); celBand(g, C, 0.04, 0.02, '#c8bccf');
      g.save(); g.beginPath(); C(); g.clip(); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.35)';
      for (const a of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(sd * rx * 0.1, by - 0.13); g.lineTo(a * rx * 1.4, by + 0.03); g.stroke(); } g.restore();
      g.beginPath(); C(); inkS(g);
      g.beginPath(); g.arc(sd * rx * 0.1, by - 0.13, 0.016, 0, 7); fillInk(g, col, 0.006);
      g.beginPath();
      if (sd) { g.moveTo(rx * 0.2, by + 0.015); g.lineTo(rx * 1.5, by + 0.07); g.quadraticCurveTo(rx * 1.0, by + 0.075, rx * 0.25, by + 0.05); g.closePath(); }
      else { g.moveTo(-rx * 0.8, by + 0.02); g.quadraticCurveTo(0, by - 0.005, rx * 0.8, by + 0.02); g.lineTo(rx * 0.66, by + 0.06); g.quadraticCurveTo(0, by + 0.09, -rx * 0.66, by + 0.06); g.closePath(); }
      fillInk(g, col);
    }
  });
}

// ---------- face layers (shared by everybody; anchor = their own centre) ----------
export type Expr = 'neutral' | 'happy' | 'fake' | 'sad' | 'smirk' | 'worried' | 'surprised' | 'closed' | 'wink' | 'angry' | 'smug' | 'tired' | 'proud'
  | 'rage' | 'grin' | 'shock' | 'puff';   // FACES: peak-only expressions (teeth grid / big open mouth) - the defaults are small asymmetric mouths
type EyeK = 'dot' | 'happy' | 'wide' | 'half' | 'closed' | 'wink' | 'tired' | 'blink' | 'lid';
type BrowK = 'flat' | 'up' | 'high' | 'worried' | 'angry' | 'smirk';
export type MouthK = 'line' | 'smile' | 'grin' | 'teeth' | 'frown' | 'smirk' | 'o' | 'wavy' | 'pant' | 'grit' | 'puff';
// FACES: RC default = lidded deadpan eye + thick angled brow + small (10-15 % HW) asymmetric mouth; teeth grids only for rage / fake / grin
export const EXPR: Record<Expr, {e: EyeK; b: BrowK; m: MouthK}> = {
  neutral: {e: 'lid', b: 'flat', m: 'line'}, happy: {e: 'happy', b: 'up', m: 'smile'}, fake: {e: 'wide', b: 'high', m: 'teeth'},
  sad: {e: 'dot', b: 'worried', m: 'frown'}, smirk: {e: 'half', b: 'smirk', m: 'smirk'}, worried: {e: 'wide', b: 'worried', m: 'wavy'},
  surprised: {e: 'wide', b: 'high', m: 'o'}, closed: {e: 'closed', b: 'flat', m: 'smile'}, wink: {e: 'wink', b: 'smirk', m: 'smirk'},
  angry: {e: 'lid', b: 'angry', m: 'frown'}, smug: {e: 'half', b: 'smirk', m: 'smile'}, tired: {e: 'tired', b: 'worried', m: 'pant'}, proud: {e: 'lid', b: 'up', m: 'smirk'}, puff: {e: 'wide', b: 'worried', m: 'puff'},
  rage: {e: 'dot', b: 'angry', m: 'grit'}, grin: {e: 'wide', b: 'up', m: 'grin'}, shock: {e: 'wide', b: 'high', m: 'teeth'},
};
export type Vis = 'M' | 'A' | 'E' | 'O';
const EX = 0.075;   // eye half spacing
/** q = pupil offset step (-2..2, toward the gaze target) for eyes that have whites; black-oval eyes move as a whole (rig) */
export function eyesTex(k: EyeK, q = 0): PartTex {
  q = Math.max(-2, Math.min(2, Math.round(q))); const px = q * 0.0085;
  return mk(`eyes:${k}:${q}`, 0.32, 0.16, 0.16, 0.08, 1300, (g) => {
    for (const s of [-1, 1]) {
      const x = s * EX; let kk = k;
      if (k === 'wink') kk = s > 0 ? 'happy' : 'dot';
      g.beginPath();
      if (kk === 'dot') { ell(g, x, 0, 0.019, 0.027); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x - 0.006, -0.01, 0.0055, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      else if (kk === 'wide') { ell(g, x, 0, 0.034, 0.038); fillInk(g, '#fff', 0.008); g.beginPath(); g.arc(x + px, 0.004, 0.014, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + px - 0.004, -0.001, 0.004, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      else if (kk === 'lid') { // FACES: RC deadpan - tall black oval, flat upper lid cutting across the top third, lid bar tilts down toward the nose
        g.save(); g.beginPath(); g.moveTo(x - 0.05, -0.006 + s * 0.002); g.lineTo(x + 0.05, -0.006 - s * 0.002); g.lineTo(x + 0.05, 0.06); g.lineTo(x - 0.05, 0.06); g.closePath(); g.clip();
        g.beginPath(); ell(g, x, 0.004, 0.0205, 0.03); g.fillStyle = INK; g.fill(); g.restore();
        brush(g, [x - s * 0.031, -0.0075 - 0.0005], [x, -0.0075], [x + s * 0.031, -0.0055], 0.009, 0.0095, 0.004); }
      else if (kk === 'happy') brush(g, [x - 0.026, 0.0075], [x, -0.0315], [x + 0.026, 0.0075], 0.004, 0.013, 0.004);   // SHAPE: tapered arcs
      else if (kk === 'closed') brush(g, [x - 0.0224, -0.003], [x, 0.027], [x + 0.0224, -0.003], 0.004, 0.012, 0.004);
      else if (kk === 'blink') { g.moveTo(x - 0.022, 0.004); g.quadraticCurveTo(x, 0.01, x + 0.022, 0.004); g.lineWidth = 0.01; g.strokeStyle = INK; g.stroke(); }
      else if (kk === 'half' || kk === 'tired') {
        g.ellipse(x, 0, 0.02, 0.026, 0, 0, Math.PI); g.closePath(); g.fillStyle = INK; g.fill();
        g.beginPath(); g.moveTo(x - 0.03, -0.001); g.lineTo(x + 0.03, -0.001); g.lineWidth = 0.009; g.strokeStyle = INK; g.stroke();
        if (kk === 'tired') { g.beginPath(); g.arc(x, 0.012, 0.026, Math.PI * 0.2, Math.PI * 0.8); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
      }
    }
  });
}
/** SHAPE: brows are wedges - thick blunt inner end (24 mm), tapering to a point outside (was a uniform 15 mm stroke) */
export function browsTex(k: BrowK): PartTex {
  return mk(`brows3:${k}`, 0.36, 0.15, 0.18, 0.075, 1300, (g) => {
    for (const s of [-1, 1]) {
      // FACES: RC brows are blunt dark slabs 4-6 % HW thick, ~23 % HW long, close to the eyes, always tilted
      const i = s * 0.022, o = s * 0.134, W0 = 0.029, WM = 0.026, W1 = 0.011;
      const b = (y0: number, cy: number, y1: number, w0 = W0) => brush(g, [i, y0], [(i + o) / 2, cy], [o, y1], w0, WM, W1);
      if (k === 'flat') b(0.01, -0.004, -0.004);
      else if (k === 'up') brush(g, [s * 0.036, -0.008], [s * 0.078, -0.034], [s * 0.122, -0.01], 0.012, 0.015, 0.009);
      else if (k === 'high') b(-0.016, -0.044, -0.018);
      else if (k === 'worried') b(-0.024, -0.008, 0.012);
      else if (k === 'angry') b(0.022, 0.002, -0.014, 0.028);
      else if (k === 'smirk') { if (s > 0) b(-0.012, -0.042, -0.014); else b(0.012, 0.008, 0.004); }
    }
  });
}
export function mouthTex(m: MouthK, v: Vis): PartTex {
  return mk(`mouth2:${m}:${v}`, 0.28, 0.2, 0.14, 0.08, 1300, (g) => {
    const L = 0.0095; g.strokeStyle = INK; g.lineWidth = L;
    const openD = (w: number, h: number, teeth = true) => { // open "D" mouth with tongue + top teeth
      const P = () => { g.moveTo(-w, -0.012); g.quadraticCurveTo(0, -0.022, w, -0.012); g.quadraticCurveTo(w * 0.95, h, 0, h); g.quadraticCurveTo(-w * 0.95, h, -w, -0.012); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = '#6a1e2a'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.beginPath(); ell(g, 0, h, w * 0.65, h * 0.5); g.fillStyle = '#e8737a'; g.fill();
      if (teeth) { g.fillStyle = '#fff'; g.fillRect(-w, -0.03, w * 2, 0.026); }
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    const teethBox = (w: number, h: number, gap: number) => { // rounded box of teeth (reference "grin")
      const P = () => { const r = Math.min(h / 2, 0.02); g.moveTo(-w + r, -h / 2); g.lineTo(w - r, -h / 2); g.quadraticCurveTo(w, -h / 2, w, -h / 2 + r); g.lineTo(w, h / 2 - r); g.quadraticCurveTo(w, h / 2, w - r, h / 2); g.lineTo(-w + r, h / 2); g.quadraticCurveTo(-w, h / 2, -w, h / 2 - r); g.lineTo(-w, -h / 2 + r); g.quadraticCurveTo(-w, -h / 2, -w + r, -h / 2); g.closePath(); };
      g.beginPath(); P(); g.fillStyle = gap > 0 ? '#6a1e2a' : '#fff'; g.fill();
      g.save(); g.beginPath(); P(); g.clip(); g.fillStyle = '#fff';
      if (gap > 0) { g.fillRect(-w, -h / 2, w * 2, (h - gap) / 2); g.fillRect(-w, gap / 2, w * 2, (h - gap) / 2); }
      g.lineWidth = 0.005; g.strokeStyle = INK; const n = Math.round(w / 0.019);
      for (let i = -n + 1; i < n; i++) { g.beginPath(); g.moveTo(i * (w / n), -h / 2); g.lineTo(i * (w / n), h / 2); g.stroke(); }
      g.beginPath(); g.moveTo(-w, gap > 0 ? -gap / 2 : 0); g.lineTo(w, gap > 0 ? -gap / 2 : 0); if (gap > 0) { g.moveTo(-w, gap / 2); g.lineTo(w, gap / 2); } g.stroke();
      g.restore(); g.beginPath(); P(); inkS(g, L);
    };
    if (m === 'puff') { for (const sx of [-1, 1]) { g.beginPath(); ell(g, sx * 0.075, 0.0, 0.048, 0.04); g.fillStyle = 'rgba(240,120,110,.55)'; g.fill(); g.beginPath(); g.arc(sx * 0.075, 0.0, 0.046, sx > 0 ? -1.1 : Math.PI - 1.1, sx > 0 ? 1.1 : Math.PI + 1.1); g.lineWidth = 0.008; g.stroke(); }
      g.beginPath(); ell(g, 0, 0.004, 0.017, 0.012); g.fillStyle = '#c4545c'; g.fill(); g.lineWidth = 0.007; g.stroke(); return; }
    const talkOpen = v !== 'M';
    if (m === 'teeth' || m === 'grit') {
      const w = m === 'teeth' ? 0.06 : 0.048;   // FACES: peak-only (rage / fake / shock)
      teethBox(w, v === 'A' ? 0.06 : v === 'O' ? 0.055 : 0.042, v === 'A' ? 0.022 : v === 'O' ? 0.016 : v === 'E' ? 0.008 : 0);
      if (m === 'teeth') { g.beginPath(); g.moveTo(-w - 0.012, -0.016); g.quadraticCurveTo(-w - 0.004, -0.004, -w, 0.0); g.moveTo(w + 0.012, -0.016); g.quadraticCurveTo(w + 0.004, -0.004, w, 0.0); g.lineWidth = 0.007; g.stroke(); }
      return;
    }
    if (talkOpen) {
      // FACES: talking shapes stay small (A ~14 % HW); only 'grin' opens wide
      if (v === 'A') openD(m === 'grin' ? 0.058 : 0.036, m === 'grin' ? 0.065 : 0.045, m === 'grin');
      else if (v === 'E') openD(m === 'grin' ? 0.06 : 0.038, 0.026, m === 'grin');
      else { g.beginPath(); ell(g, 0.003, 0.01, 0.019, 0.025); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
      return;
    }
    g.beginPath();
    // FACES: RC mouths are SMALL (10-15 % HW = 50-75 mm) and asymmetric - one corner higher / off-centre
    if (m === 'line') brush(g, [-0.024, 0.005], [0.004, 0.008], [0.03, -0.005], 0.004, 0.0105, 0.005);
    else if (m === 'smile') brush(g, [-0.03, -0.002], [0.0, 0.024], [0.036, -0.016], 0.004, 0.0115, 0.005);
    else if (m === 'grin') openD(0.058, 0.065);
    else if (m === 'frown') brush(g, [-0.03, 0.01], [-0.004, -0.012], [0.028, 0.018], 0.005, 0.011, 0.004);
    else if (m === 'smirk') { brush(g, [-0.026, 0.008], [0.008, 0.014], [0.036, -0.012], 0.004, 0.0105, 0.006); g.beginPath(); g.moveTo(0.032, -0.02); g.quadraticCurveTo(0.043, -0.011, 0.038, -0.003); g.lineWidth = 0.0055; g.stroke(); }
    else if (m === 'o') { ell(g, 0.004, 0.008, 0.016, 0.021); g.fillStyle = '#6a1e2a'; g.fill(); inkS(g, L); }
    else if (m === 'wavy') { g.moveTo(-0.03, 0.006); for (let i = 1; i <= 5; i++) g.lineTo(-0.03 + i * 0.0125, (i % 2 ? -0.005 : 0.005) - i * 0.0015); g.lineWidth = 0.0075; g.stroke(); }
    else if (m === 'pant') { ell(g, 0, 0.012, 0.03, 0.026); g.fillStyle = '#6a1e2a'; g.fill(); g.save(); g.clip(); g.beginPath(); ell(g, 0, 0.034, 0.02, 0.014); g.fillStyle = '#e8737a'; g.fill(); g.restore(); g.beginPath(); ell(g, 0, 0.012, 0.03, 0.026); inkS(g, L); }
  });
}
/** per-character face accessories that move with the face: glasses, mustache, blush (anchor = head centre) */
export function accTex(who: Who, earrings = true): PartTex {
  const L = LOOKS[who];
  return mk(`acc2:${who}:${earrings}`, 0.44, 0.32, 0.22, 0.16, 1200, (g) => {
    g.fillStyle = 'rgba(232,110,100,.14)'; for (const s of [-1, 1]) { g.beginPath(); ell(g, s * 0.128, 0.058, 0.03, 0.018); g.fill(); }
    if (L.fem) { for (const s of [-1, 1]) { for (const [dx, dy] of [[0.028, -0.022], [0.04, -0.008]]) { g.beginPath(); g.moveTo(s * (EX + 0.016), -0.004); g.quadraticCurveTo(s * (EX + dx), -0.006, s * (EX + dx + 0.006), dy); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke(); }
        if (earrings) { g.beginPath(); g.arc(s * 0.19, 0.11, 0.018, 0, 7); fillInk(g, '#f2c23a', 0.006); } } }
    if (L.goatee) { g.beginPath(); g.moveTo(-0.04, 0.132); g.quadraticCurveTo(0, 0.122, 0.04, 0.132); g.quadraticCurveTo(0.022, 0.158, 0, 0.158); g.quadraticCurveTo(-0.022, 0.158, -0.04, 0.132); g.closePath(); fillInk(g, L.goatee, 0.006); }
    if (L.bags) for (const s of [-1, 1]) { g.beginPath(); g.arc(s * EX, 0.012, 0.034, Math.PI * 0.18, Math.PI * 0.82); g.lineWidth = 0.009; g.strokeStyle = 'rgba(110,80,140,.65)'; g.stroke(); }
    if (L.mustache) { const P = () => { g.moveTo(0, 0.045); g.bezierCurveTo(-0.02, 0.03, -0.065, 0.03, -0.07, 0.065); g.quadraticCurveTo(-0.035, 0.062, 0, 0.07); g.quadraticCurveTo(0.035, 0.062, 0.07, 0.065); g.bezierCurveTo(0.065, 0.03, 0.02, 0.03, 0, 0.045); g.closePath(); };
      g.beginPath(); P(); fillInk(g, L.hair === '#dedbe4' ? '#bfbac6' : L.hair, 0.007); }
    if (L.glasses) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * EX, 0.006, 0.043, 0, 7); g.lineWidth = 0.0075; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); }
      g.beginPath(); g.moveTo(-EX + 0.043, 0.001); g.quadraticCurveTo(0, -0.011, EX - 0.043, 0.001); g.lineWidth = 0.0065; g.stroke(); }
  });
}
// ---------- props ----------
/** wicker basket hanging from the hand (anchor = top of the handle) */
export function basketTex(): PartTex {
  return mk('basket', 0.4, 0.36, 0.2, 0.03, 900, (g) => {
    g.beginPath(); g.arc(0, 0.13, 0.12, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 0.026; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.012; g.strokeStyle = '#a8703a'; g.stroke();
    for (const [x, y, r, c] of [[-0.07, 0.115, 0.045, '#e8483a'], [0.05, 0.1, 0.05, '#f2b234'], [-0.01, 0.1, 0.04, '#7aa04a'], [0.1, 0.12, 0.035, '#d0532f']] as [number, number, number, string][]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillInk(g, c, 0.008); }
    g.beginPath(); g.moveTo(-0.07, 0.07); g.lineTo(-0.06, 0.045); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke();
    const P = () => { g.moveTo(-0.16, 0.13); g.lineTo(0.16, 0.13); g.lineTo(0.13, 0.3); g.quadraticCurveTo(0, 0.315, -0.13, 0.3); g.closePath(); };
    g.beginPath(); P(); g.fillStyle = '#c8914a'; g.fill();
    g.save(); g.beginPath(); P(); g.clip(); g.lineWidth = 0.006; g.strokeStyle = 'rgba(36,23,38,.45)';
    for (let y = 0.15; y < 0.31; y += 0.03) { g.beginPath(); for (let x = -0.16; x <= 0.16; x += 0.02) g.lineTo(x, y + Math.sin(x * 160) * 0.006); g.stroke(); }
    for (let x = -0.15; x < 0.16; x += 0.04) { g.beginPath(); g.moveTo(x, 0.13); g.lineTo(x * 0.85, 0.31); g.stroke(); } g.restore();
    celBand(g, P, 0.03, -0.01);
    g.beginPath(); P(); inkS(g, 0.01);
    g.beginPath(); g.rect(-0.17, 0.12, 0.34, 0.03); fillInk(g, '#a8703a', 0.008);
  });
}
export function sweatTex(): PartTex {
  return mk('sweat', 0.07, 0.1, 0.035, 0.02, 900, (g) => {
    g.beginPath(); g.moveTo(0, -0.008); g.quadraticCurveTo(0.03, 0.035, 0.018, 0.055); g.quadraticCurveTo(0, 0.07, -0.018, 0.055); g.quadraticCurveTo(-0.03, 0.035, 0, -0.008); g.closePath(); fillInk(g, '#9fd8f0', 0.007);
    g.beginPath(); ell(g, -0.007, 0.042, 0.005, 0.009); g.fillStyle = '#fff'; g.fill();
  });
}

// ---------- 03_backpack: the weight backpack (pack behind the body, straps + LED weight display on the chest, rocks on top) ----------
/** a backpack seen from the front (behind the body): style small / big / giant; anchor = top centre; 1 unit wide */
export function packTex(style: 'small' | 'big' | 'giant', col: string): PartTex {
  const W = 1, H = style === 'giant' ? 1.25 : 1.15;
  return mk(`pack:${style}:${col}`, W + 0.12, H + 0.1, (W + 0.12) / 2, 0.05, 700, (g) => {
    const w = W / 2, h = H, rr = style === 'giant' ? 0.26 : 0.2;
    const P = () => { g.moveTo(-w + rr, 0); g.lineTo(w - rr, 0); g.quadraticCurveTo(w, 0, w, rr); g.lineTo(w * (style === 'giant' ? 1.0 : 0.96), h - rr);
      g.quadraticCurveTo(w, h, w - rr, h); g.lineTo(-w + rr, h); g.quadraticCurveTo(-w, h, -w * (style === 'giant' ? 1.0 : 0.96), h - rr); g.lineTo(-w, rr); g.quadraticCurveTo(-w, 0, -w + rr, 0); g.closePath(); };
    g.beginPath(); P(); fillInk(g, col, 0.03);
    celBand(g, () => { g.beginPath(); P(); }, 0.09, -0.05);
    // flap over the top
    const fl = () => { g.moveTo(-w * 0.86, 0.02); g.lineTo(w * 0.86, 0.02); g.lineTo(w * 0.8, h * 0.32); g.quadraticCurveTo(0, h * 0.4, -w * 0.8, h * 0.32); g.closePath(); };
    g.beginPath(); fl(); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.13)'; g.fill(); g.beginPath(); fl(); inkS(g, 0.022);
    g.beginPath(); g.rect(-0.05, h * 0.3, 0.1, 0.09); fillInk(g, '#d9b45a', 0.016);
    // stitches
    g.setLineDash([0.025, 0.022]); g.beginPath(); g.moveTo(-w * 0.8, h * 0.08); g.lineTo(w * 0.8, h * 0.08); g.lineWidth = 0.008; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(); g.setLineDash([]);
    // front pocket
    const pk = () => { g.moveTo(-w * 0.6, h * 0.55); g.lineTo(w * 0.6, h * 0.55); g.lineTo(w * 0.62, h * 0.88); g.quadraticCurveTo(0, h * 0.95, -w * 0.62, h * 0.88); g.closePath(); };
    g.beginPath(); pk(); g.fillStyle = 'rgba(0,0,0,.1)'; g.fill(); g.beginPath(); pk(); inkS(g, 0.02);
    if (style !== 'small') {   // patches + bulges
      g.beginPath(); g.rect(w * 0.3, h * 0.62, 0.16, 0.14); fillInk(g, '#c9a46a', 0.014);
      g.beginPath(); g.rect(-w * 0.78, h * 0.4, 0.13, 0.16); fillInk(g, '#8a5a3a', 0.014);
      g.beginPath(); g.moveTo(-w, h * 0.45); g.quadraticCurveTo(-w - 0.06, h * 0.6, -w, h * 0.75); inkS(g, 0.02);
      g.beginPath(); g.moveTo(w, h * 0.3); g.quadraticCurveTo(w + 0.06, h * 0.45, w, h * 0.6); inkS(g, 0.02);
    }
    if (style === 'giant') {   // ropes around the overstuffed bag
      for (const y of [0.42, 0.7]) { g.beginPath(); g.moveTo(-w, h * y); g.quadraticCurveTo(0, h * y + 0.05, w, h * y); g.lineWidth = 0.03; g.strokeStyle = '#d8c08a'; g.stroke(); g.lineWidth = 0.008; g.strokeStyle = INK; g.stroke(); }
    }
  });
}
/** rolled blanket on top of a giant pack (anchor = bottom centre) */
export function rollTex(): PartTex {
  return mk('packroll', 1.1, 0.34, 0.55, 0.32, 700, (g) => {
    const P = () => { g.moveTo(-0.5, -0.02); g.lineTo(0.5, -0.02); g.quadraticCurveTo(0.56, -0.15, 0.5, -0.29); g.lineTo(-0.5, -0.29); g.quadraticCurveTo(-0.56, -0.15, -0.5, -0.02); g.closePath(); };
    g.beginPath(); P(); fillInk(g, '#b8443a', 0.024); celBand(g, () => { g.beginPath(); P(); }, 0.0, 0.07);
    for (const x of [-0.3, 0.3]) { g.beginPath(); g.rect(x - 0.025, -0.3, 0.05, 0.29); fillInk(g, '#5a3a22', 0.012); }
    g.beginPath(); g.ellipse(0.5, -0.155, 0.05, 0.135, 0, 0, 7); fillInk(g, '#d8665a', 0.016);
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-0.45 + i * 0.16, -0.27); g.lineTo(-0.4 + i * 0.16, -0.04); g.lineWidth = 0.012; g.strokeStyle = 'rgba(255,230,200,.5)'; g.stroke(); }
  });
}
/** a grey stone (anchor = bottom centre, 1 unit wide) */
export function stoneTex(i: number): PartTex {
  return mk('stone:' + (i % 4), 1.12, 0.92, 0.56, 0.86, 300, (g) => {
    const pts: Pt[] = []; let s = 7 + i * 13; const r = () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
    for (let k = 0; k < 9; k++) { const a = Math.PI * 2 * k / 9, rr = 0.42 + r() * 0.1; pts.push([Math.cos(a) * rr * 1.18, -0.4 + Math.sin(a) * rr * 0.92]); }
    g.beginPath(); poly(g, pts); fillInk(g, ['#a7a4ac', '#9a96a0', '#b4aea6', '#8f8c98'][i % 4], 0.05);
    celBand(g, () => { g.beginPath(); poly(g, pts); }, -0.14, -0.12, '#c8c0d4');
    g.beginPath(); g.moveTo(-0.15, -0.6); g.lineTo(0.02, -0.42); g.lineTo(-0.05, -0.25); inkS(g, 0.025);
    g.beginPath(); g.arc(0.2, -0.55, 0.05, 0, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
  });
}
/** the two shoulder straps over the front of the body (anchor = hips) */
export function strapTex(col: string, broken = 0): PartTex {
  return mk(`straps:${col}:${broken ? 1 : 0}`, 0.5, 0.66, 0.25, 0.6, 900, (g) => {
    if (!broken) { g.beginPath(); g.moveTo(-0.1, -0.27); g.lineTo(0.1, -0.27); g.lineWidth = 0.04; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.026; g.strokeStyle = col; g.stroke(); }
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 0.085, -0.5); g.quadraticCurveTo(s * 0.1, -0.3, s * 0.15, broken ? -0.36 : -0.06);
      g.lineWidth = 0.052; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.034; g.strokeStyle = col; g.stroke();
      g.setLineDash([0.012, 0.012]); g.lineWidth = 0.004; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke(); g.setLineDash([]);
      if (!broken) { g.beginPath(); g.rect(s * 0.105 - 0.025, -0.27, 0.05, 0.03); fillInk(g, '#d9b45a', 0.008); }
      else { g.beginPath(); g.moveTo(s * 0.14 - 0.03, -0.37); g.lineTo(s * 0.15, -0.33); g.lineTo(s * 0.14 + 0.03, -0.37); inkS(g, 0.01); }
    }
  });
}
/** the LED weight display on the strap (anchor = centre). txt e.g. "99.0", col = LED colour */
export function dispTex(txt: string, col: string): PartTex {
  return mk(`disp:${txt}:${col}`, 0.17, 0.095, 0.085, 0.0475, 7000, (g) => {
    const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    rr(-0.08, -0.042, 0.16, 0.084, 0.016); g.fillStyle = '#1c1a24'; g.fill(); g.lineWidth = 0.006; g.strokeStyle = INK; g.stroke();
    rr(-0.068, -0.031, 0.136, 0.062, 0.009); g.fillStyle = '#07060c'; g.fill();
    for (const x of [-0.074, 0.074]) { g.beginPath(); g.arc(x, 0, 0.0045, 0, 7); g.fillStyle = '#8a8698'; g.fill(); }
    g.save(); g.scale(0.001, 0.001);   // text in mm units (tiny canvas fonts do not scale well)
    g.font = `900 46px "Archivo Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tw = g.measureText(txt).width, sx = Math.min(1, 100 / Math.max(1, tw));
    g.save(); g.translate(-8, 3); g.scale(sx, 1);
    g.shadowColor = col; g.shadowBlur = 40; g.fillStyle = col; g.fillText(txt, 0, 0); g.shadowBlur = 14; g.fillText(txt, 0, 0);
    g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillText(txt, 0, 0); g.globalAlpha = 0.65; g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); g.globalAlpha = 1;
    g.font = `900 16px "Archivo Black", Impact, sans-serif`; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 12; g.fillText('kg', 56, 18); g.shadowBlur = 0; g.restore();
  });
}

// ---------- pearl necklace (anchor = base of the neck) and the choking face ----------
export function necklaceTex(n: number, glow: number): PartTex {
  const gq = Math.round(glow * 2) / 2;
  return mk(`necklace:${n}:${gq}`, 0.5, 0.34, 0.25, 0.08, 1100, (g) => {
    const pt = (u: number): [number, number] => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; return [a * -0.125 + b * 0 + d * 0.125, a * -0.005 + b * 0.25 + d * -0.005]; };
    g.beginPath(); g.moveTo(-0.125, -0.005); g.quadraticCurveTo(0, 0.25, 0.125, -0.005); g.lineWidth = 0.007; g.strokeStyle = '#5a4a70'; g.stroke();
    for (let i = 0; i < n; i++) { const u = n === 1 ? 0.5 : 0.1 + 0.8 * i / (n - 1), [x, y] = pt(u);
      if (gq > 0) { const r = g.createRadialGradient(x, y, 0, x, y, 0.055); r.addColorStop(0, `rgba(190,255,255,${0.9 * gq})`); r.addColorStop(1, 'rgba(190,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(x, y, 0.055, 0, 7); g.fill(); }
      g.beginPath(); g.arc(x, y, 0.021, 0, 7); g.fillStyle = gq > 0 ? '#e8ffff' : '#fff6ee'; g.fill(); g.lineWidth = 0.0065; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(x - 0.006, y - 0.007, 0.0055, 0, 7); g.fillStyle = '#ffffff'; g.fill(); }
  });
}
