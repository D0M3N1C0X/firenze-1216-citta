import { MeshStandardMaterial, Vector3 } from 'three';

/* =====================================================================
   GLI INTERNI DELLE BOTTEGHE (23 dicembre 2026)

   Dietro l'arco di ogni bottega aperta c'era un piano nero. Adesso quel
   piano calcola, punto per punto, che cosa si vedrebbe guardando dentro
   una stanza profonda tre metri e mezzo: pareti intonacate, solaio di
   travi, terra battuta, un tavolo e gli scaffali con la merce. La stanza
   non è fatta di oggetti: non pesa sulla scena, e vale per tutte le
   botteghe della città. La merce segue il mestiere di chi lavora davanti;
   dove non c'è un artigiano cambia da una casa all'altra.

   Livello: ipotesi. Nessuna fonte che abbiamo letto descrive l'interno di
   una bottega fiorentina del 1216 (strumenti/kit/FONTI.md, § 9).
   ===================================================================== */

const SOFFITTO = 3.9;        // sotto il solaio del piano terra (H0 in strumenti/case/case.py)

// che cosa c'è sugli scaffali: 1 panni, 2 pane, 3 orci, 4 legno e ferri
const MERCE = { tessitore: 1, filatrice: 1, tintore: 1, mercante: 1, fornaio: 2, oste: 3, legnaiolo: 4, muratore: 4, fabbro: 4 };
const POSTI = 12;
const mestieri = { value: Array.from({ length: POSTI }, () => new Vector3(1e6, 1e6, 0)) };

/** Gli artigiani della città ([{ id, x, z }]): la bottega alle loro spalle tiene la merce del mestiere. */
export function merceDeiMestieri(artigiani) {
  const con = artigiani.filter(a => MERCE[a.id]).slice(0, POSTI);
  mestieri.value.forEach((v, i) => { const a = con[i]; if (a) v.set(a.x, a.z, MERCE[a.id]); else v.set(1e6, 1e6, 0); });
}

/** Il materiale del «buio» di un tipo di casa largo W metri. */
export function materialeInterno(W) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  m.envMapIntensity = 0.9;
  m.onBeforeCompile = sh => {
    sh.uniforms.larga = { value: W };
    sh.uniforms.mestieri = mestieri;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vLoc;\nvarying vec3 vOcchio;\nflat varying float vSeme;\nflat varying float vMerce;\nuniform float larga;\nuniform vec3 mestieri[${POSTI}];`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vLoc = position;
        mat4 mCasa = modelMatrix;
        #ifdef USE_INSTANCING
          mCasa = modelMatrix * instanceMatrix;
        #endif
        vOcchio = (inverse(mCasa) * vec4(cameraPosition, 1.0)).xyz;
        vSeme = fract(sin(dot(floor(mCasa[3].xz * 4.0), vec2(12.9898, 78.233))) * 43758.5453);
        // senza un artigiano davanti: panni, orci o un po' di tutto, secondo la casa
        vMerce = vSeme < 0.4 ? 1.0 : vSeme < 0.65 ? 3.0 : 0.0;
        vec2 soglia = (mCasa * vec4(larga * 0.5, 0.0, 0.0, 1.0)).xz;
        float vicino = 5.5;
        for (int i = 0; i < ${POSTI}; i++) { float q = distance(mestieri[i].xy, soglia); if (q < vicino) { vicino = q; vMerce = mestieri[i].z; } }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float larga;
        varying vec3 vLoc; varying vec3 vOcchio; flat varying float vSeme; flat varying float vMerce;
        float caso(vec2 p) { return fract(sin(dot(p + vSeme * 17.0, vec2(127.1, 311.7))) * 43758.5453); }
        float grana(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(caso(i), caso(i + vec2(1, 0)), f.x), mix(caso(i + vec2(0, 1)), caso(i + vec2(1, 1)), f.x), f.y); }
        vec3 legno(vec2 p) { return vec3(0.30, 0.20, 0.12) * (0.7 + 0.5 * grana(p * vec2(3.0, 45.0))); }
        // la merce: panni, ceste e terrecotte, ognuna del colore di un materiale vero
        vec3 tintaMerce(float r) {
          if (vMerce > 3.5) return r < 0.6 ? vec3(0.34, 0.24, 0.14) * (0.7 + 0.6 * r) : vec3(0.15, 0.13, 0.11);
          if (vMerce > 2.5) return mix(vec3(0.42, 0.22, 0.13), vec3(0.56, 0.40, 0.26), r);
          if (vMerce > 1.5) return mix(vec3(0.42, 0.24, 0.10), vec3(0.62, 0.42, 0.20), r);
          if (vMerce > 0.5) r *= 0.52;
          return r < 0.2 ? vec3(0.42, 0.19, 0.14) : r < 0.32 ? vec3(0.20, 0.26, 0.34) : r < 0.52 ? vec3(0.58, 0.50, 0.38) : r < 0.68 ? vec3(0.42, 0.29, 0.15) : r < 0.84 ? vec3(0.52, 0.28, 0.16) : vec3(0.26, 0.33, 0.20);
        }
        vec3 stanza(vec3 da, vec3 r) {
          vec3 a = vec3(0.42, 0.0, da.z), b = vec3(larga - 0.42, ${SOFFITTO.toFixed(1)}, da.z + 3.4);
          r = mix(r, vec3(1e-5), lessThan(abs(r), vec3(1e-5)));
          vec3 tt = (mix(a, b, step(0.0, r)) - da) / r;
          float t = min(tt.x, min(tt.y, tt.z));
          vec3 h = da + r * t, col;
          float chiazze = 0.75 + 0.4 * grana(h.xy * 1.7 + h.z * 1.3) - 0.12 * grana(h.zy * 9.0 + h.x * 9.0);
          if (t == tt.y && r.y > 0.0) col = fract(h.x / 0.55) < 0.34 ? legno(h.xz) * 0.8 : legno(h.zx * vec2(1.0, 0.4)) * 0.5;      // le travi
          else if (t == tt.y) col = vec3(0.30, 0.23, 0.16) * chiazze;                                                             // la terra battuta
          else col = mix(vec3(0.55, 0.47, 0.35), vec3(0.34, 0.27, 0.19), smoothstep(0.9, 0.0, h.y)) * chiazze;                     // l'intonaco, sporco in basso
          // gli scaffali, mezzo metro davanti al fondo
          float ts = (b.z - 0.45 - da.z) / r.z;
          if (ts > 0.0 && ts < t) {
            vec3 s = da + r * ts;
            float x0 = a.x + 0.25, x1 = b.x - 0.25;
            if (s.x > x0 && s.x < x1 && s.y < 2.55) {
              float piano = 0.55, k = floor((s.y - 0.45) / piano), y = s.y - 0.45 - k * piano;
              float cx = (s.x - x0) / 0.38, c = floor(cx), dx = abs(fract(cx) - 0.5);
              float alto = 0.16 + 0.28 * caso(vec2(c, k)), mezza = 0.30 + 0.17 * caso(vec2(c, k + 9.0)), tipo = caso(vec2(c + 3.0, k));
              if (vMerce > 3.5) { tipo = 0.0; alto *= 0.6; }
              else if (vMerce > 2.5) tipo = 1.0;
              else if (vMerce > 1.5) { tipo = 1.0; alto = 0.13; mezza = 0.42; }      // le forme di pane, basse e tonde
              else if (vMerce > 0.5) tipo = 0.0;
              // un terzo della merce è tondo: orci e ceste
              if (tipo > 0.66) mezza *= 0.55 + 0.45 * sin(clamp(y / alto, 0.0, 1.0) * 2.6 + 0.3);
              bool palo = min(abs(s.x - x0), min(abs(s.x - x1), abs(s.x - (x0 + x1) * 0.5))) < 0.04;
              if (palo) { col = legno(s.yx) * 0.9; t = ts; }
              else if (s.y > 0.4 && y < 0.05) { col = legno(s.xy); t = ts; }
              else if (s.y > 0.45 && y - 0.05 < alto && dx < mezza && caso(vec2(c, k + 21.0)) > 0.18) {
                float strato = tipo < 0.66 ? 0.8 + 0.2 * step(0.18, fract((y - 0.05) / 0.09)) : 1.1 - 0.9 * dx;
                col = tintaMerce(caso(vec2(c + 7.0, k + 2.0))) * strato; t = ts;
              }
            }
          }
          // il tavolo da lavoro, a metà stanza
          float tm = (a.z + 1.3 - da.z) / r.z;
          if (tm > 0.0 && tm < t) {
            vec3 s = da + r * tm;
            float c = mix(1.5, larga - 1.5, vSeme), d = abs(s.x - c);
            if ((d < 0.85 && s.y > 0.72 && s.y < 0.79) || (abs(d - 0.72) < 0.04 && s.y < 0.72)) { col = legno(s.xy) * 1.1; t = tm; h = s; }
            else if (d < 0.5 && s.y >= 0.79 && s.y < 0.79 + 0.2 * caso(vec2(floor(s.x / 0.26), 40.0))) { col = tintaMerce(caso(vec2(floor(s.x / 0.26), 41.0))); t = tm; }
          }
          // la luce entra dall'arco e si perde verso il fondo
          h = da + r * t;
          float d = distance(h, vec3(larga * 0.45, 1.5, da.z - 0.4));
          return col * 1.15 / (1.0 + 0.24 * d * d);
        }`)
      .replace('#include <map_fragment>', `
        vec3 versoDentro = normalize(vLoc - vOcchio);
        diffuseColor.rgb = vLoc.y < ${SOFFITTO.toFixed(1)} && versoDentro.z > 0.0 ? stanza(vLoc, versoDentro) : vec3(0.012, 0.010, 0.008);`);
  };
  m.customProgramCacheKey = () => 'interno-bottega';
  return m;
}
