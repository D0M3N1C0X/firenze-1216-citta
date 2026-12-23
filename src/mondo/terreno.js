import {
  BufferAttribute, DataTexture, LinearMipmapLinearFilter, Mesh,
  MeshStandardMaterial, NoColorSpace, PlaneGeometry, RGBAFormat, RepeatWrapping, Box3, BufferGeometry, Sphere, Vector3
} from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { distanzaFiume } from './fiume.js';
import { MAT } from './materiali.js';
import { PROFILO } from './qualita.js';
import { STRADE_U } from './uso-strade.js';
import { GLSL_OMBRA_NUVOLE, uniformiNuvole } from './cielo.js';
import { fbm, lerp, smooth } from './rumore.js';
import { FOSSATO } from '../dati/cerchia.js';

import { NEL_1300 } from './epoca.js';
export { distanzaFiume };

/* =====================================================================
   TERRENO E FIUME

   Quote: 0 è il piano della città sulla riva destra. L'acqua è a −5,2 m.
   Il rilievo dell'Oltrarno (Boboli, San Giorgio) e di San Miniato è
   approssimato con funzioni lisce: NON viene da un modello digitale del
   terreno. Va sostituito con il DTM della Regione Toscana (PIANO.md).

   La riva: dal bordo del letto di oggi la terra scende verso l'acqua con
   una scarpata naturale, perché nel 1216 non ci sono gli argini in muratura.
   ===================================================================== */

export const LIVELLO_ACQUA = -5.2;

/* ------------------------------------------------------------ quote */
// Oltrarno: dove finisce il piano lungo il fiume e comincia il colle (z del
// piede, secondo x) e quanto sale il colle. Le vie lungo l'Arno (via de'
// Bardi, via di San Niccolò, la strada davanti a quello che sarà palazzo
// Pitti, piazza San Felice) stanno in piano, come oggi. Fino al 13 ottobre
// 2026 il colle cominciava in linea retta a 150 m dal ponte, e via di San
// Niccolò risultava 70 m più in alto della città.
const PIEDE = [[-900, 450], [-450, 400], [-300, 330], [-150, 220], [0, 170], [100, 190], [250, 300], [400, 410], [700, 470], [1000, 500]];
const ALTEZZA = [[-900, 18], [-600, 22], [-300, 42], [-100, 55], [400, 55], [700, 50], [1000, 45]];
function interp(tab, x) {
  if (x <= tab[0][0]) return tab[0][1];
  for (let k = 1; k < tab.length; k++) if (x <= tab[k][0]) return lerp(tab[k - 1][1], tab[k][1], (x - tab[k - 1][0]) / (tab[k][0] - tab[k - 1][0]));
  return tab.at(-1)[1];
}

export function quota(x, z) {
  // il colle: Costa San Giorgio e Forte Belvedere, circa 55 m più in alto
  // della città, Boboli più dolce a ovest
  const piede = interp(PIEDE, x);
  const sud = smooth(piede, piede + 300, z);
  let h = interp(ALTEZZA, x) * sud + 14 * smooth(piede + 320, piede + 750, z);
  // San Miniato, a sud-est (43,7594 N 11,2650 E), circa 75 m più in alto della
  // città: solo oltre il piede del colle
  h += 30 * smooth(piede - 20, piede + 80, z) * Math.exp(-(((x - 936) ** 2) / (2 * 320 ** 2) + ((z - 960) ** 2) / (2 * 280 ** 2)));
  // Fiesole e le colline a nord: oltre i 3 km
  h += 280 * smooth(2600, 6200, -z) * (0.6 + 0.4 * fbm(x / 1500 + 9, 0.3, 3));
  // a sud, oltre i 2,5 km, le colline verso il Chianti
  h += 120 * smooth(2500, 6000, z);
  // piccole ondulazioni sui colli
  h += (fbm(x / 220 + 40, z / 220 + 40, 4) - 0.5) * 14 * Math.max(sud, smooth(2000, 4000, -z));
  // la città non è un biliardo, ma quasi
  h += (fbm(x / 60, z / 60, 3) - 0.5) * 0.35;

  // il fossato lungo il muro est (dati/cerchia.js): largo circa 9 m, profondo 2,5
  h -= fosso(x, z);

  // il letto del fiume
  const d = distanzaFiume(x, z);
  // la riva scende ripida: le case stanno sull'orlo e il fiume le lambisce
  if (d < 1) {
    const s = smooth(1, -4.5, d);
    const fondo = LIVELLO_ACQUA - 1.4 - 2.4 * smooth(-6, -30, d);
    h = lerp(h, fondo, s);
  }
  return h;
}

/** Quanto il fossato scava il terreno in (x, z): 0 lontano dal fossato. */
// i tratti in celle di 20 m, ciascuna con quelli che passano a meno di 6 m
const F_CELLA = 20, F_SEG = new Float64Array(FOSSATO.flat(2)), F_CELLE = new Map();
FOSSATO.forEach(([[ax, az], [bx, bz]], k) => {
  for (let i = Math.floor((Math.min(ax, bx) - 6) / F_CELLA); i <= Math.floor((Math.max(ax, bx) + 6) / F_CELLA); i++)
    for (let j = Math.floor((Math.min(az, bz) - 6) / F_CELLA); j <= Math.floor((Math.max(az, bz) + 6) / F_CELLA); j++) {
      const c = i * 10007 + j;
      if (!F_CELLE.has(c)) F_CELLE.set(c, []);
      F_CELLE.get(c).push(k * 4);
    }
});
export function fosso(x, z) {
  const lista = F_CELLE.get(Math.floor(x / F_CELLA) * 10007 + Math.floor(z / F_CELLA));
  if (!lista) return 0;
  let d2 = Infinity;
  for (const o of lista) {
    const ax = F_SEG[o], az = F_SEG[o + 1], dx = F_SEG[o + 2] - ax, dz = F_SEG[o + 3] - az, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    const ex = ax + t * dx - x, ez = az + t * dz - z;
    d2 = Math.min(d2, ex * ex + ez * ez);
  }
  return d2 > 25 ? 0 : 2.5 * smooth(4.8, 2.6, Math.sqrt(d2));
}

/* -------------------------------------------- materiale del terreno */
// la mappa delle strade (mondo/strade-suolo.js): finché non arriva, una texture nera (nessuna strada); sta in uso-strade.js
export function impostaStrade(tex) {
  STRADE_U.tStrade.value = tex;
  STRADE_U.oStrade.value.set(VICINO.x - VICINO.lato / 2, VICINO.z - VICINO.lato / 2, VICINO.lato);
}
// Tre materiali mescolati per vertice: terra battuta, erba, ghiaia di riva.
function materialeTerreno() {
  const m = new MeshStandardMaterial({
    normalMap: MAT.terra.normalMap, roughness: 1, metalness: 0
  });
  m.onBeforeCompile = sh => {
    sh.uniforms.tTerra = { value: MAT.terra.map };
    sh.uniforms.tErba = { value: MAT.erba.map };
    sh.uniforms.tGhiaia = { value: MAT.ghiaia.map };
    sh.uniforms.tRuvTerra = { value: MAT.terra.roughnessMap };
    // quanti cicli di texture per metro: dipende da quanto copre ogni immagine
    sh.uniforms.rT = { value: MAT.terra.map.repeat.x };
    sh.uniforms.cTerra = { value: MAT.terra.color };
    sh.uniforms.cGhiaia = { value: MAT.ghiaia.color };
    sh.uniforms.rE = { value: MAT.erba.map.repeat.x };
    sh.uniforms.rG = { value: MAT.ghiaia.map.repeat.x };
    // il fango (la seconda foto della terra, materiali.js): si mescola alla terra battuta a zone
    const fango = MAT.terra.userData.seconda;
    sh.uniforms.tFango = { value: fango ? fango.map : MAT.terra.map };
    sh.uniforms.rF = { value: fango ? MAT.terra.map.repeat.x * fango.scala : MAT.terra.map.repeat.x };
    sh.uniforms.cFango = { value: fango ? fango.tinta : MAT.terra.color };
    sh.uniforms.tStrade = STRADE_U.tStrade; sh.uniforms.oStrade = STRADE_U.oStrade; sh.uniforms.bagnatoS = STRADE_U.bagnato;
    sh.uniforms.tLastre = { value: MAT.lastre.map }; sh.uniforms.rL = { value: MAT.lastre.map.repeat.x }; sh.uniforms.cLastre = { value: MAT.lastre.color };
    uniformiNuvole(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 peso;\nattribute vec3 tinta;\nattribute vec2 xz;\nvarying vec3 vPeso;\nvarying vec3 vTinta;\nvarying vec2 vXZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPeso = peso;\nvTinta = tinta;\nvXZ = xz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tTerra, tErba, tGhiaia, tRuvTerra, tFango, tStrade, tLastre;\nuniform vec3 oStrade, cLastre;\nuniform float rL, bagnatoS;\n' + GLSL_OMBRA_NUVOLE.replace(/\n/g, ' ') + '\n\nuniform float rT, rE, rG, rF;\nuniform vec3 cTerra, cGhiaia, cFango;\nfloat hashS(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat rumoreS(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hashS(i), hashS(i + vec2(1, 0)), f.x), mix(hashS(i + vec2(0, 1)), hashS(i + vec2(1, 1)), f.x), f.y); }\nvarying vec3 vPeso;\nvarying vec3 vTinta;\nvarying vec2 vXZ;')
      .replace('#include <map_fragment>', `
        // ogni texture letta a due scale e mescolata: spezza la ripetizione
        vec3 cT = mix(texture2D(tTerra, vXZ * rT).rgb, texture2D(tTerra, vXZ * rT * 0.23 + 0.37).rgb, 0.4);
        vec3 cE = mix(texture2D(tErba, vXZ * rE).rgb, texture2D(tErba, vXZ * rE * 0.27 + 0.61).rgb, 0.4);
        vec3 cG = mix(texture2D(tGhiaia, vXZ * rG).rgb, texture2D(tGhiaia, vXZ * rG * 0.31 + 0.13).rgb, 0.35);
        cT *= cTerra; cG *= cGhiaia;
        // la terra delle strade non è tutta uguale: zone di fango, e chiazze scure dove ristagna l'acqua
        vec3 cF = mix(texture2D(tFango, vXZ * rF).rgb, texture2D(tFango, vXZ * rF * 0.29 + 0.43).rgb, 0.35) * cFango;
        // le strade (mondo/strade-suolo.js): nel blu, quanto fango ha ogni via (mondo/uso-strade.js)
        vec4 mS = texture2D(tStrade, (vXZ - oStrade.xy) / oStrade.z);
        float strada = smoothstep(0.15, 0.35, mS.r), lastricato = smoothstep(0.7, 0.9, mS.r);
        float uso = mS.b * strada * (1.0 - lastricato);
        cT = mix(cT, cF, smoothstep(0.35, 0.7, rumoreS(vXZ * 0.13 + 3.0) + (uso - 0.4) * 0.7 * strada));
        float bagnato = rumoreS(vXZ * 0.45 + 41.0) * 0.6 + rumoreS(vXZ * 1.9) * 0.4;
        cT *= 1.0 - 0.28 * smoothstep(0.55, 0.75, bagnato);
        vec3 w = vPeso / max(0.001, vPeso.x + vPeso.y + vPeso.z);
        // terra battuta, o lastre; al centro i solchi dei carri
        float solco = mS.g * (1.0 - lastricato) * (0.7 + 0.3 * rumoreS(vXZ * 0.8));
        w = mix(w, vec3(1.0, 0.0, 0.0), strada);
        // la tinta dei campi (mondo/campagna.js): 1 dove non ce ne sono, e sulle strade
        vec3 suolo = (cT * w.x + cE * w.y + cG * w.z) * mix(vTinta, vec3(1.0), strada);
        suolo = mix(suolo, texture2D(tLastre, vXZ * rL).rgb * cLastre, lastricato);
        suolo *= 1.0 - 0.62 * solco;
        // le pozzanghere, dove il fango è di più: nei solchi e nelle conche; e la paglia calpestata
        float conca = rumoreS(vXZ * 0.55 + 17.0) * 0.6 + rumoreS(vXZ * 1.7 + 9.0) * 0.3 + rumoreS(vXZ * 6.0) * 0.1 + 0.1 * solco;
        float acquaS = uso * bagnatoS * smoothstep(0.87 - 0.2 * uso, 0.91 - 0.2 * uso, conca);
        float fradicio = uso * bagnatoS * smoothstep(0.7 - 0.24 * uso, 0.86 - 0.24 * uso, conca);
        suolo *= 1.0 - 0.38 * fradicio;
        float paglia = 0.0;
        for (int k = 0; k < 3; k++) {              // fuscelli in tre direzioni
          float a = 0.5 + 1.13 * float(k), r = floor(dot(vXZ, vec2(-sin(a), cos(a))) * 60.0);
          float l = dot(vXZ, vec2(cos(a), sin(a))) * 7.0 + 9.0 * hashS(vec2(r, float(k)));
          paglia = max(paglia, step(0.955, hashS(vec2(floor(l), r))) * step(0.25, fract(l)));
        }
        paglia *= smoothstep(0.0, 0.3, uso) * smoothstep(0.52, 0.72, rumoreS(vXZ * 0.7 + 60.0)) * (1.0 - smoothstep(6.0, 22.0, length(vViewPosition)));
        suolo = mix(suolo, vec3(0.34, 0.26, 0.13), paglia * (1.0 - acquaS) * 0.55);
        suolo = mix(suolo, vec3(0.032, 0.025, 0.017), acquaS * 0.85);
        diffuseColor.rgb *= suolo * ombraNuvole(vXZ);`)
      .replace('#include <roughnessmap_fragment>', `
        float roughnessFactor = roughness;
        float ruvT = texture2D(tRuvTerra, vXZ * rT).g;
        roughnessFactor = mix(0.86, 1.0, ruvT) * w.x + 0.94 * w.y + 0.8 * w.z;
        roughnessFactor = mix(roughnessFactor, 0.78, solco * 0.5);      // nei solchi il fango è bagnato
        roughnessFactor = mix(mix(roughnessFactor, 0.6, fradicio), 0.06, acquaS);`)
      // fra le case l'acqua riflette i muri, non il cielo intero
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        #ifdef USE_ENVMAP
        radiance *= mix(vec3(1.0), vec3(0.62, 0.55, 0.48), max(acquaS, fradicio));
        #endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(mix(normal, nonPerturbedNormal, acquaS));     // l'acqua ferma è piana`);
  };
  // la ripetizione della normal map è già impostata da materiali.js (1/8 m)
  return m;
}

/**
 * La piana di Campi (un luogo a parte, mondo/campi.js): piatta attorno al
 * castello, con lievi ondulazioni; lontano, a nord, i monti (Monte Morello,
 * la Calvana). Approssimata, come il rilievo della città.
 */
export function quotaPianura(x, z) {
  let h = (fbm(x / 90 + 5, z / 90 + 3, 3) - 0.5) * 0.7 * smooth(40, 90, Math.hypot(x, z));
  h += 650 * smooth(3500, 9000, -z) * (0.6 + 0.4 * fbm(x / 1800 + 2, 0.7, 3));
  return h;
}

function costruisci(x0, z0, lato, seg, abbassa, conPeso, q = quota, fiume = true) {
  const g = new PlaneGeometry(lato, lato, seg, seg);
  g.rotateX(-Math.PI / 2);
  g.translate(x0, 0, z0);
  const pos = g.attributes.position;
  const n = pos.count;
  const peso = new Float32Array(n * 3), xz = new Float32Array(n * 2), uv = g.attributes.uv;
  for (let k = 0; k < n; k++) {
    const x = pos.getX(k), z = pos.getZ(k);
    let y = q(x, z);
    // il terreno lontano ha maglie di 80 m: dentro il riquadro vicino va
    // tenuto ben sotto, o spunterebbe attraverso il letto del fiume
    const vx = Math.abs(x - VICINO.x), vz = Math.abs(z - VICINO.z), m = VICINO.lato / 2;
    if (abbassa && vx < m - 10 && vz < m - 10) y = -40;
    else if (abbassa && vx < m + 10 && vz < m + 10) y -= 1.2;
    pos.setY(k, y);
    xz[k * 2] = x; xz[k * 2 + 1] = z;
    uv.setXY(k, x, z);
    if (conPeso) {
      const d = fiume ? distanzaFiume(x, z) : 99;
      const riva = smooth(4, -2, d) * smooth(-12, -3, d);
      const acqua = smooth(-3, -9, d);
      const colle = smooth(4, 14, y) + 0.35 * smooth(-1, -6, d) * (1 - acqua);
      const macchia = fbm(x / 40 + 3, z / 40 + 7, 4);
      // nella piana senza fiume (Campi): prati e campi arati, a macchie
      let wE = fiume ? Math.min(1, colle * 1.2 + smooth(0.62, 0.8, macchia) * 0.6) : 0.2 + 0.75 * smooth(0.42, 0.62, macchia);
      let wG = Math.max(riva, acqua);
      let wT = Math.max(0, 1 - wE - wG);
      peso[k * 3] = wT; peso[k * 3 + 1] = wE * (1 - wG); peso[k * 3 + 2] = wG;
    } else { peso[k * 3 + 1] = 1; }
  }
  g.setAttribute('peso', new BufferAttribute(peso, 3));
  g.setAttribute('tinta', new BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  g.setAttribute('xz', new BufferAttribute(xz, 2));
  g.computeVertexNormals();
  return g;
}

/**
 * Il riquadro del terreno a maglia fine: dal 13 ottobre 2026 copre tutta la
 * cerchia del 1172–75 e i borghi fuori porta (2 km di lato, maglie di 2,2 m).
 */
// nel 1300 la città arriva alla cerchia nuova: il riquadro fine si allarga a 3,3 km (dati/cerchia-1300.js)
export const VICINO = NEL_1300 ? { x: 215, z: -500, lato: 3300 } : { x: 100, z: -240, lato: 2000 };

/**
 * Con la qualità leggera il terreno si disegna a riquadri, e quelli fuori
 * dall'inquadratura si scartano. I vertici restano quelli della maglia intera
 * (la campagna ne cambia i colori): ogni riquadro ha solo i suoi triangoli.
 */
function aRiquadri(mesh, seg, lati = 8) {
  const g = mesh.geometry, tutti = g.index.array, pos = g.attributes.position;
  for (let j = 0; j < lati; j++) for (let i = 0; i < lati; i++) {
    const x0 = Math.floor(seg * i / lati), x1 = Math.floor(seg * (i + 1) / lati), z0 = Math.floor(seg * j / lati), z1 = Math.floor(seg * (j + 1) / lati);
    const indici = new Uint32Array((x1 - x0) * (z1 - z0) * 6), scatola = new Box3(), p = new Vector3();
    for (let z = z0; z < z1; z++) indici.set(tutti.subarray((z * seg + x0) * 6, (z * seg + x1) * 6), (z - z0) * (x1 - x0) * 6);
    for (const k of indici) scatola.expandByPoint(p.fromBufferAttribute(pos, k));
    const r = new BufferGeometry();
    for (const [nome, a] of Object.entries(g.attributes)) r.setAttribute(nome, a);
    r.setIndex(new BufferAttribute(indici, 1));
    r.boundingSphere = scatola.getBoundingSphere(new Sphere());
    const m = new Mesh(r, mesh.material);
    m.receiveShadow = true; m.name = 'terreno';
    mesh.add(m);
  }
  g.setDrawRange(0, 0);
}

export function creaTerreno(scene, qualita = 'alta', q = quota, fiume = true) {
  const mat = materialeTerreno();
  const seg = Math.round((qualita === 'alta' ? 900 : 540) * Math.min(1.5, VICINO.lato / 2000));
  const vicino = new Mesh(costruisci(VICINO.x, VICINO.z, VICINO.lato, seg, false, true, q, fiume), mat);
  vicino.receiveShadow = true;
  vicino.name = 'terreno';
  scene.add(vicino);
  if (qualita !== 'alta') aRiquadri(vicino, seg);
  const lontano = new Mesh(costruisci(0, 0, 16000, 200, true, true, q, fiume), mat);
  lontano.receiveShadow = false;
  scene.add(lontano);
  return { vicino, lontano };
}

/* ------------------------------------------------------------- acqua */
function normaliAcqua(S = 512) {
  const h = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++)
    h[j * S + i] = fbm(i / S * 8, j / S * 8, 5, 8, 3) + 0.5 * fbm(i / S * 24, j / S * 24, 3, 24, 9);
  const d = new Uint8Array(S * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const l = h[j * S + (i - 1 + S) % S], r = h[j * S + (i + 1) % S];
    const b = h[((j - 1 + S) % S) * S + i], t = h[((j + 1) % S) * S + i];
    let nx = (l - r) * 6, ny = (b - t) * 6, nz = 1; const n = Math.hypot(nx, ny, nz);
    const k = (j * S + i) * 4;
    d[k] = (nx / n * 0.5 + 0.5) * 255; d[k + 1] = (ny / n * 0.5 + 0.5) * 255; d[k + 2] = (nz / n * 0.5 + 0.5) * 255; d[k + 3] = 255;
  }
  const tx = new DataTexture(d, S, S, RGBAFormat);
  tx.wrapS = tx.wrapT = RepeatWrapping; tx.generateMipmaps = true; tx.minFilter = LinearMipmapLinearFilter;
  tx.colorSpace = NoColorSpace; tx.needsUpdate = true;
  return tx;
}

export function creaAcqua(scene, dirSole) {
  const acqua = new Water(new PlaneGeometry(5000, 5000), {
    textureWidth: PROFILO.leggera ? 512 : 1024, textureHeight: PROFILO.leggera ? 512 : 1024,
    waterNormals: normaliAcqua(),
    sunDirection: dirSole.clone(),
    sunColor: 0xfff4e0,
    waterColor: 0x2b3a2f,
    distortionScale: 1.4,
    fog: true
  });
  acqua.rotation.x = -Math.PI / 2;
  acqua.position.y = LIVELLO_ACQUA;
  acqua.material.uniforms.size.value = 2.2;
  acqua.material.uniforms.alpha.value = 1.0;
  acqua.name = 'arno';
  // il riflesso ridisegna tutta la città. Con la qualità leggera si rifà solo
  // dove l'acqua si vede: vicino al fiume o dall'alto, un fotogramma sì e uno no
  const riflesso = acqua.onBeforeRender;
  let n = 0;
  acqua.onBeforeRender = function (renderer, scena, camera) {
    const p = camera.position;
    if (PROFILO.leggera && n > 0 && ((p.y < quota(p.x, p.z) + 8 && distanzaFiume(p.x, p.z) > 45) || n++ % 2)) return;
    n ||= 1;
    riflesso.call(this, renderer, scena, camera);
  };
  scene.add(acqua);
  return acqua;
}

