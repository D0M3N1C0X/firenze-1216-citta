import {
  Color, DataTexture, DataUtils, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial,
  HalfFloatType, NoColorSpace, RedFormat, RGBAFormat, RepeatWrapping, SRGBColorSpace, TextureLoader, UnsignedByteType
} from 'three';
import { GENERATORI } from './texture-gen.js';
import { STRADE_U } from './uso-strade.js';
import { GLSL_OMBRA_NUVOLE, uniformiNuvole } from './cielo.js';
import { creaInvecchia } from '../collana/invecchia.js';

/* =====================================================================
   MATERIALI — fotografie CC0 dove le abbiamo, texture generate per il resto.

   Ogni materiale ha tre mappe: colore, rilievo (normal map) e ruvidità.
   Le coordinate di texture della geometria sono in METRI, quindi ogni
   texture dichiara quanti metri copre (DIM) e la ripetizione si regola
   da sola: un concio di pietraforte è lungo un concio ovunque.

   Le tinte sono scelte a occhio su riferimenti fotografici di oggi
   (pietraforte delle torri superstiti, coppi toscani): sono materiali
   plausibili, non analisi dei materiali del 1216.
   ===================================================================== */

let ANISO = 8;
let CARTELLA = './texture/';      // con la qualità leggera, le stesse foto a metà lato (strumenti/texture/alleggerisci.py)
export function impostaAnisotropia(n) { ANISO = n; for (const m of Object.values(MAT)) for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) { m[k].anisotropy = n; m[k].needsUpdate = true; } }

function dataTex(data, S, colore) {
  const t = new DataTexture(data, S, S, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.colorSpace = colore ? SRGBColorSpace : NoColorSpace;
  t.anisotropy = ANISO;
  t.needsUpdate = true;
  return t;
}

/* ================================================================ */

function materiale(tex, opz = {}) {
  const m = new MeshStandardMaterial({
    map: tex.map, normalMap: tex.normalMap, roughnessMap: tex.roughnessMap,
    roughness: 1, metalness: 0, vertexColors: true, ...opz
  });
  const r = 1 / tex.dim;
  for (const t of [tex.map, tex.normalMap, tex.roughnessMap]) t.repeat.set(r, r);
  return m;
}

export const MAT = {};

/*
 * I pezzi del kit (kit.js) sono copie dello stesso modello: senza
 * correzione ogni finestra avrebbe le stesse pietre nella stessa foto.
 * Qui le coordinate di texture di ogni copia si spostano di qualche metro,
 * secondo la sua posizione (la stessa regola del cantiere per le case).
 */
const SFASA = `#include <batching_vertex>
#ifdef USE_BATCHING
  vec2 sfasaB = fract(vec2(dot(batchingMatrix[3].xz, vec2(0.1371, 0.0713)), dot(batchingMatrix[3].xz, vec2(0.0517, 0.1931)))) * 7.0;
  #ifdef USE_MAP
  vMapUv += (mapTransform * vec3(sfasaB, 0.0)).xy;
  #endif
  #ifdef USE_NORMALMAP
  vNormalMapUv += (normalMapTransform * vec3(sfasaB, 0.0)).xy;
  #endif
  #ifdef USE_ROUGHNESSMAP
  vRoughnessMapUv += (roughnessMapTransform * vec3(sfasaB, 0.0)).xy;
  #endif
#endif`;

function sfasaCopie(m) {
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <batching_vertex>', SFASA); };
  m.customProgramCacheKey = () => 'sfasa';
}

/**
 * L'invecchiamento, calcolato dalla posizione nel mondo (niente texture in più):
 * - su tutti: una variazione di tono larga qualche metro (sporco, pietre di cave diverse),
 *   che rompe la ripetizione delle foto sulle pareti grandi;
 * - sui muri ('muro'): le colature scure che scendono dai tetti e dai davanzali;
 * - sull'intonaco ('intonaco'): in più le chiazze dove è caduto e si vede il muro sotto;
 * - sui coppi ('tetto'): coppi di toni diversi da fila a fila, zone di coppi vecchi e
 *   anneriti, licheni giallo-grigi.
 * Scelte d'aspetto, non dati (decisione del 15 novembre 2026: muri e tetti meno uniformi).
 * Vale anche per le copie per istanze (le case di Blender) e per i pezzi del kit.
 */
const VIA = `
        // la via (mondo/uso-strade.js): schizzi di fango più alti, il muro lucidato dalle spalle, il verde dell'umido in basso
        float usoV = texture2D(tStrade, (vPosMondo.xz - oStrade.xy) / oStrade.z).b;
        float altV = vPosMondo.y - texture2D(tQuotaUso, (vPosMondo.xz - oQuotaUso.xy) * oQuotaUso.z).r, lunV = vPosMondo.x + vPosMondo.z;
        float forV = smoothstep(0.02, 0.1, usoV) * (0.45 + 0.55 * usoV);
        float ondV = rumoreT(vec2(lunV * 0.9, 5.0)) * 0.6 + rumoreT(vec2(lunV * 4.0, altV * 2.0)) * 0.4;
        float schV = 1.0 - smoothstep(0.1, 0.4 + 1.3 * usoV, altV + 0.7 * (0.5 - ondV));
        schV = max(schV, step(0.8, rumoreT(vec2(lunV * 16.0, altV * 16.0))) * (1.0 - smoothstep(0.5, 0.9 + usoV, altV)));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.3, 0.24, 0.18) + vec3(0.02, 0.013, 0.007), schV * forV);
        float spaV = forV * smoothstep(0.7, 1.1, altV) * (1.0 - smoothstep(1.4, 1.9, altV)) * smoothstep(0.3, 0.7, rumoreT(vec2(lunV * 0.5, 9.0)));
        diffuseColor.rgb *= 1.0 - 0.35 * spaV;
        float verV = forV * (1.0 - smoothstep(0.4, 3.2, altV)) * smoothstep(0.5, 0.75, rumoreT(vec2(lunV * 0.35 + 7.0, altV * 0.5)));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.5, 0.62, 0.34), verV * 0.85);
        diffuseColor.rgb *= 1.0 - 0.45 * usoV * smoothstep(0.45, 0.8, colT) * smoothstep(1.5, 4.0, altV);`;
const INVECCHIA = {
  muro: `
        float colT = rumoreT(vec2((vPosMondo.x + vPosMondo.z) * 1.7, vPosMondo.y * 0.11 + 3.1));
        diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.55, 0.9, colT);${VIA}`,
  intonaco: `
        float colT = rumoreT(vec2((vPosMondo.x + vPosMondo.z) * 1.7, vPosMondo.y * 0.11 + 3.1));
        diffuseColor.rgb *= 1.0 - 0.2 * smoothstep(0.55, 0.9, colT);
        float chT = rumoreT(qT * 3.1 + 11.0) * 0.65 + rumoreT(qT * 9.0 + 2.0) * 0.35;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.55, 0.48), smoothstep(0.62, 0.7, chT));${VIA}`,
  tetto: `
        float filaT = hashT(floor(vPosMondo.xz * 2.6));
        diffuseColor.rgb *= 0.86 + 0.24 * filaT;
        float vecT = rumoreT(vPosMondo.xz * 0.33 + 7.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.6, 0.56, 0.54), smoothstep(0.5, 0.8, vecT));
        float licT = rumoreT(vPosMondo.xz * 2.3 + 19.0) * rumoreT(vPosMondo.xz * 7.1);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.4, 0.39, 0.28) * (0.5 + 0.5 * nT), smoothstep(0.38, 0.6, licT) * 0.4);`,
  // le strade di terra: zone di fango, e le chiazze scure dove ristagna l'acqua
  strada: `
        float bagT = rumoreT(vPosMondo.xz * 0.45 + 41.0) * 0.6 + rumoreT(vPosMondo.xz * 1.9) * 0.4;
        diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.55, 0.75, bagT);`
};
// dove si mescola la seconda foto (SECONDE): a zone larghe, così cambia da una casa all'altra e da un tratto di strada all'altro
const ZONA = {
  tetto: 'smoothstep(0.42, 0.62, rumoreT(vPosMondo.xz * 0.11 + 7.0))',
  intonaco: 'smoothstep(0.45, 0.6, rumoreT(vPosMondo.xz * 0.06 + 31.0))',
  strada: 'smoothstep(0.35, 0.7, rumoreT(vPosMondo.xz * 0.13 + 3.0))'
};
export function invecchia(m, tipo = '', seconda = null) {
  m.userData.invecchia = tipo;
  m.userData.seconda = seconda && ZONA[tipo] ? seconda : null;
  const due = m.userData.seconda;
  m.onBeforeCompile = sh => {
    uniformiNuvole(sh);
    for (const n of ['tStrade', 'oStrade', 'tQuotaUso', 'oQuotaUso']) sh.uniforms[n] = STRADE_U[n];
    if (due) { sh.uniforms.tSeconda = { value: due.map }; sh.uniforms.scalaSeconda = { value: due.scala }; sh.uniforms.tintaSeconda = { value: due.tinta }; }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPosMondo;')
      .replace('#include <batching_vertex>', SFASA)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 pMondo = vec4(transformed, 1.0);
#ifdef USE_BATCHING
pMondo = batchingMatrix * pMondo;
#endif
#ifdef USE_INSTANCING
pMondo = instanceMatrix * pMondo;
#endif
vPosMondo = (modelMatrix * pMondo).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vPosMondo;
${GLSL_OMBRA_NUVOLE}
${due ? 'uniform sampler2D tSeconda; uniform float scalaSeconda; uniform vec3 tintaSeconda;' : ''}
uniform sampler2D tStrade, tQuotaUso; uniform vec3 oStrade, oQuotaUso;
float hashT(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rumoreT(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hashT(i), hashT(i + vec2(1, 0)), f.x), mix(hashT(i + vec2(0, 1)), hashT(i + vec2(1, 1)), f.x), f.y);
}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        ${due ? `#ifdef USE_MAP
        diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(tSeconda, vMapUv * scalaSeconda).rgb * tintaSeconda, ${ZONA[tipo]});
        #endif` : ''}
        vec2 qT = vPosMondo.xz * 0.21 + vec2(vPosMondo.y * 0.13, -vPosMondo.y * 0.09);
        float nT = rumoreT(qT) * 0.6 + rumoreT(qT * 2.7 + 5.3) * 0.4;
        diffuseColor.rgb *= 0.8 + 0.34 * nT;${INVECCHIA[tipo] || ''}
        diffuseColor.rgb *= ombraNuvole(vPosMondo.xz);`);
  };
  m.customProgramCacheKey = () => 'invecchia-' + tipo + (due ? '-2' : '');
}

/*
 * Il piede dei muri (collana/invecchia.js, comune con «Dopo il 79»): la
 * fascia scura e gli schizzi di fango dove il muro tocca la strada, alta
 * circa un metro [scelta d'aspetto]. Le colature e le macchie qui ci sono
 * già (INVECCHIA), quindi si prende solo il piede. La quota del suolo sotto
 * ogni muro la dà una mappa delle quote del luogo (impostaQuotaMuri).
 */
export const PIEDE = creaInvecchia({ metri: 1, piede: 1.0, forza: 0.9 });
/** La mappa delle quote per il piede dei muri: q(x, z) campionata ogni 8 m su un quadrato di lato m centrato in (x, z). */
export function impostaQuotaMuri(q, { x, z, lato }, n = 256) {
  const dati = new Uint16Array(n * n), x0 = x - lato / 2, z0 = z - lato / 2, d = lato / (n - 1);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) dati[j * n + i] = DataUtils.toHalfFloat(q(x0 + i * d, z0 + j * d));
  const t = new DataTexture(dati, n, n, RedFormat, HalfFloatType);
  t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true;
  // il texel i cade sul suo centro: lo spazio coperto va da x0 - d/2 a x0 + lato + d/2
  const L = lato + d;
  STRADE_U.tQuotaUso.value = t; STRADE_U.oQuotaUso.value.set(x0 - d / 2, z0 - d / 2, 1 / L);      // anche per l'uso delle vie
  const vecchia = PIEDE.uni.uInvMappa.value;
  if (PIEDE.impostaQuota(t, [x0 - d / 2, z0 - d / 2, 1 / L, 1 / L])) for (const m of Object.values(MAT)) m.needsUpdate = true;
  vecchia?.dispose();
}

// risoluzione delle texture generate: piena per quelle che si vedono da vicino
const GRANDI = new Set(['conci', 'intonaco', 'coppi', 'terra']);

/*
 * Texture fotografiche CC0 di Poly Haven, in public/texture/ (autori e
 * misure in FONTI.json). Sono scansioni di materiali veri, ma non dei
 * materiali di Firenze: la tinta le avvicina alla pietraforte grigio-bruna
 * e ai coppi toscani. «scala» allarga una texture che copre troppo poco.
 */
const FOTO = {
  conci: { tinta: [0.96, 0.9, 0.86] },
  pietrame: { tinta: [0.95, 0.92, 0.9] },
  intonaco: {},
  coppi: { tinta: [0.92, 0.84, 0.78] },      // meno acceso (15 novembre 2026)
  terra: { scala: 2.2, tinta: [0.78, 0.74, 0.7] },
  legno: {},
  lastre: { tinta: [0.88, 0.84, 0.78] },
  ghiaia: { tinta: [0.9, 0.88, 0.84] }
};

/*
 * Le seconde foto (15 novembre 2026: muri, tetti e strade meno uniformi): solo il colore, mescolato a
 * zone alla foto principale. Coppi vecchi e muschiosi sui tetti, intonaco di terra su parte dei muri,
 * fango sulle strade. CC0, Poly Haven (FONTI.json).
 */
const SECONDE = {
  coppi: { nome: 'coppiVecchi', tinta: [1.2, 0.98, 0.82] },      // la foto è grigia: scaldata verso il cotto
  intonaco: { nome: 'intonacoTerra', tinta: [1, 0.97, 0.92] },
  terra: { nome: 'fango', tinta: [0.82, 0.78, 0.74] }
};
async function caricaSeconda(prima, fonti, tex) {
  const { nome, tinta } = SECONDE[prima];
  if (!fonti[nome] || !fonti[prima] || !tex[prima]) return null;
  const map = await new TextureLoader().loadAsync(`${CARTELLA}${nome}/colore.jpg`);
  map.wrapS = map.wrapT = RepeatWrapping; map.anisotropy = ANISO; map.colorSpace = SRGBColorSpace;
  // le coordinate arrivano già divise per i metri della foto principale: qui il rapporto tra le due
  return { map, scala: tex[prima].dim / (fonti[nome].dimensioni_mm[0] / 1000), tinta: new Color(...tinta) };
}

async function caricaFoto(nome, info) {
  const loader = new TextureLoader();
  const base = `${CARTELLA}${nome}/`;
  const [map, normalMap, roughnessMap] = await Promise.all(['colore', 'rilievo', 'ruvidita'].map(f => loader.loadAsync(base + f + '.jpg')));
  for (const t of [map, normalMap, roughnessMap]) {
    t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = ANISO; t.colorSpace = NoColorSpace;
  }
  map.colorSpace = SRGBColorSpace;
  return { map, normalMap, roughnessMap, dim: info.dimensioni_mm[0] / 1000 * (FOTO[nome].scala || 1) };
}

/** Genera nei worker le texture che servono; se i worker mancano, qui. */
async function generaProcedurali(nomi, S, avanzamento) {
  const dim = n => GRANDI.has(n) ? S : S / 2;
  const risultati = {};
  try {
    const n = Math.max(1, Math.min(nomi.length, (navigator.hardwareConcurrency || 4) - 1));
    const coda = [...nomi].sort((a, b) => dim(b) - dim(a));
    await Promise.all(Array.from({ length: n }, async () => {
      const w = new Worker(new URL('./tex-worker.js', import.meta.url), { type: 'module' });
      try {
        while (coda.length) {
          const nome = coda.shift();
          risultati[nome] = await new Promise((ok, ko) => {
            w.onmessage = e => ok(e.data);
            w.onerror = ko;
            w.postMessage({ nome, S: dim(nome) });
          });
          avanzamento();
        }
      } finally { w.terminate(); }
    }));
  } catch (e) {
    console.warn('worker non disponibili, genero le texture sul filo principale', e);
    for (const nome of nomi) if (!risultati[nome]) { risultati[nome] = GENERATORI[nome](dim(nome)); avanzamento(); }
  }
  const out = {};
  for (const [k, r] of Object.entries(risultati))
    out[k] = { map: dataTex(r.col, r.S, true), normalMap: dataTex(r.nor, r.S, false), roughnessMap: dataTex(r.rgh, r.S, false), dim: r.dim };
  return out;
}

/** Prepara tutti i materiali: foto dove ci sono, texture generate per il resto. */
export async function creaMateriali(qualita = 'alta', avanzamento = () => {}) {
  const S = qualita === 'alta' ? 1024 : 512;
  CARTELLA = qualita === 'alta' ? './texture/' : './texture/leggere/';
  const tex = {};
  let fatti = 0;
  const totale = Object.keys(GENERATORI).length;
  const passo = () => avanzamento(++fatti, totale);

  let fonti = {};
  try { fonti = await (await fetch('./texture/FONTI.json')).json(); } catch { /* senza foto si va avanti */ }
  await Promise.all(Object.keys(FOTO).map(async nome => {
    if (!fonti[nome]) return;
    try { tex[nome] = await caricaFoto(nome, fonti[nome]); passo(); }
    catch (e) { console.warn('foto non caricata, la genero:', nome, e); }
  }));
  const seconde = {};
  await Promise.all(Object.keys(SECONDE).map(async n => { try { seconde[n] = await caricaSeconda(n, fonti, tex); } catch (e) { console.warn('seconda foto non caricata:', n, e); } }));
  // il legno scuro, se c'è la foto del legno, sono le stesse assi più scure
  const mancanti = Object.keys(GENERATORI).filter(n => !tex[n] && !(n === 'legnoScuro' && tex.legno));
  Object.assign(tex, await generaProcedurali(mancanti, S, passo));

  for (const nome of Object.keys(GENERATORI)) {
    if (nome === 'legnoScuro' && tex.legno && !tex.legnoScuro) { MAT.legnoScuro = materiale(tex.legno, { color: new Color(0.5, 0.4, 0.33) }); sfasaCopie(MAT.legnoScuro); continue; }
    const t = FOTO[nome]?.tinta;
    MAT[nome] = materiale(tex[nome], t ? { color: new Color(...t) } : {});
    const vecchio = { conci: 'muro', pietrame: 'muro', intonaco: 'intonaco', coppi: 'tetto', lastre: '', terra: 'strada' }[nome];
    if (vecchio !== undefined) invecchia(MAT[nome], vecchio, seconde[nome]);
    if (vecchio === 'muro' || vecchio === 'intonaco') { PIEDE.applica(MAT[nome]); MAT[nome].userData.piede = true; }
    else sfasaCopie(MAT[nome]);
  }
  // l'intonaco dentro le case: l'intonaco di terra pulito, senza le macchie e le cadute di quello sulla strada
  const parete = seconde.intonaco?.map.clone();
  if (parete) parete.repeat.setScalar(1 / (fonti.intonacoTerra.dimensioni_mm[0] / 1000));
  MAT.calce = new MeshStandardMaterial({ color: new Color(...(parete ? [1.35, 1.6, 2.1] : [0.72, 0.65, 0.53])), map: parete || null, roughness: 0.95, metalness: 0, vertexColors: true });
  // il porfido delle colonne del Battistero e il cotto del pavimento di Santa Reparata
  MAT.porfido = new MeshStandardMaterial({ color: 0x5b2226, roughness: 0.32, metalness: 0, vertexColors: true });
  MAT.cotto = materiale(tex.lastre || tex.conci, { color: new Color(0.95, 0.56, 0.42) });
  // l'arredo degli interni: pane, carne, i drappi tinti di robbia e di guado, il fuoco
  MAT.pane = new MeshStandardMaterial({ color: 0xb8864e, roughness: 0.9, metalness: 0, vertexColors: true });
  MAT.carne = new MeshStandardMaterial({ color: 0x6a3420, roughness: 0.6, metalness: 0, vertexColors: true });
  MAT.drappo = new MeshStandardMaterial({ color: 0x8a2a1e, roughness: 0.92, metalness: 0, vertexColors: true });
  MAT.drappoBlu = new MeshStandardMaterial({ color: 0x2c3f6e, roughness: 0.92, metalness: 0, vertexColors: true });
  MAT.fuoco = new MeshStandardMaterial({ color: 0xffa040, emissive: 0xff7a1a, emissiveIntensity: 2.2, roughness: 1, metalness: 0, vertexColors: true });
  // ferro battuto (bandelle, chiodi, anelli) e tela oliata delle impannate
  MAT.ferro = new MeshStandardMaterial({ color: 0x2b2826, roughness: 0.55, metalness: 0.7, vertexColors: true });
  MAT.tela = new MeshStandardMaterial({ color: 0xc9b98f, roughness: 0.85, metalness: 0, vertexColors: true });
  MAT.scuro = new MeshStandardMaterial({ color: 0x0d0b09, roughness: 1, metalness: 0, vertexColors: true });
  MAT.marmoVerde = new MeshStandardMaterial({ color: 0x2f4a3c, roughness: 0.4, metalness: 0, vertexColors: true });
  // i mestieri (kit, 28 ottobre 2026): il panno verde dei cambiatori, la pergamena dei notai,
  // il rame delle monete e delle bilance, verdure, pesce, ceste di vimini
  MAT.pannoVerde = new MeshStandardMaterial({ color: 0x24502e, roughness: 0.95, metalness: 0, vertexColors: true });
  MAT.pergamena = new MeshStandardMaterial({ color: 0xdccba2, roughness: 0.8, metalness: 0, vertexColors: true });
  MAT.rame = new MeshStandardMaterial({ color: 0x8f5a34, roughness: 0.45, metalness: 0.6, vertexColors: true });
  MAT.verdura = new MeshStandardMaterial({ color: 0x55803a, roughness: 0.8, metalness: 0, vertexColors: true });
  MAT.pesce = new MeshStandardMaterial({ color: 0xa2abad, roughness: 0.35, metalness: 0.3, vertexColors: true });
  MAT.cesta = new MeshStandardMaterial({ color: 0x9e7c4b, roughness: 0.95, metalness: 0, vertexColors: true });
  // l'acqua ferma del fossato, e le pareti trasparenti delle due ipotesi del lato sud (mura.js)
  MAT.fosso = new MeshStandardMaterial({ color: 0x3b4636, roughness: 0.12, metalness: 0.05, vertexColors: true });
  MAT.muroIncerto = new MeshStandardMaterial({ color: 0xa8323e, roughness: 0.8, metalness: 0, transparent: true, opacity: 0.42, depthWrite: false, side: DoubleSide, vertexColors: true });
  return MAT;
}

/* --------------------------------------------- livelli di certezza */
// Blu, arancio e grigio: si distinguono anche con le forme più comuni
// di daltonismo, a differenza della terna rosso-giallo-verde.
export const LIVELLI = {
  documentato: { nome: 'Documentato', colore: '#3f7fd0', testo: 'esistenza e posizione attestate da fonti o da strutture superstiti datate' },
  dedotto: { nome: 'Dedotto', colore: '#e39a2d', testo: 'ricavato da indizi: strutture superstiti non datate, cartografia successiva, confronti' },
  ipotesi: { nome: 'Ipotesi', colore: '#b9b6ae', testo: 'ricostruzione plausibile senza un riscontro specifico' }
};
export const MAT_CERTEZZA = Object.fromEntries(Object.entries(LIVELLI).map(([k, l]) =>
  [k, new MeshStandardMaterial({ color: new Color(l.colore), roughness: 0.85, metalness: 0 })]));
