import { Mesh, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { PROFILO } from './qualita.js';

/* =====================================================================
   GLI ATTREZZI IN MANO

   I modelli di strumenti/gente/attrezzi.py (public/vita/attrezzi) e il modo
   di tenerli: a ogni fotogramma l'attrezzo segue le ossa delle mani di chi
   lavora. Lo usano le botteghe (mondo/botteghe.js), sempre, e la prova
   della vita di strada (mondo/vita.js), con ?vita.
   ===================================================================== */

const SU = new Vector3(0, 1, 0);
let MODELLI = null;          // { nome: { parti: [{ geo, mat }], info } }

/** Un glb come elenco di maglie già al loro posto: { geo, mat }. */
export async function partiDi(url, loader, colori) {
  const g = await loader.loadAsync(url); g.scene.updateMatrixWorld(true);
  const out = [];
  g.scene.traverse(o => { if (o.isMesh) { const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); out.push({ geo, mat: o.material.map ? o.material : colori }); } });
  return out;
}
export const materialeColori = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });

export async function caricaAttrezzi() {
  if (MODELLI) return MODELLI;
  const indice = await fetch('./vita/attrezzi/indice.json').then(r => r.json());
  const loader = new GLTFLoader(), colori = materialeColori(), out = {};
  await Promise.all(Object.entries(indice).map(async ([n, info]) => { out[n] = { parti: await partiDi(`./vita/attrezzi/${n}.glb`, loader, colori), info }; }));
  return (MODELLI = out);
}
export const haAttrezzo = nome => Boolean(MODELLI?.[nome]);

export class AttrezziInMano {
  constructor(scene) { this.scene = scene; this.lista = []; this.visibile = true; }

  /** Mette un attrezzo in mano a una figura (di Abitanti). */
  metti(f, nome) {
    const mod = MODELLI?.[nome];
    if (!mod || !f?.modello) return;
    const ossa = {}; f.mesh.traverse(o => { if (o.isBone) ossa[o.name] = o; });
    const oggetti = mod.parti.map(({ geo, mat }) => { const o = new Mesh(geo, mat); o.castShadow = true; o.visible = false; this.scene.add(o); return o; });
    this.lista.push({ f, nome, ossa, info: mod.info, oggetti, sedile: null });
  }
  /** A tutte le figure che ne hanno uno (f.attrezzi: elenco di nomi). */
  daiA(figure) { for (const f of figure) for (const n of f.attrezzi || []) this.metti(f, n); }

  togli() { for (const a of this.lista) for (const o of a.oggetti) this.scene.remove(o); this.lista = []; }
  visibili(on) { this.visibile = on; if (!on) for (const a of this.lista) for (const o of a.oggetti) o.visible = false; }

  /** Ogni fotogramma: gli attrezzi seguono le mani (solo vicino a chi guarda). */
  aggiorna(cam) {
    if (!this.visibile) return;
    const D = new Vector3(), S = new Vector3(), petto = new Vector3(), p = new Vector3(), d = new Vector3(), q = new Quaternion(), t = new Vector3();
    for (const a of this.lista) {
      const vicino = Math.hypot(a.f.x - cam.x, a.f.z - cam.z) < PROFILO.attrezzi && a.f.mesh.visible !== false && (!a.f.inMano || a.f.inMano.includes(a.nome));     // f.inMano: che cosa tiene adesso (mondo/vita-quotidiana.js)
      for (const o of a.oggetti) o.visible = vicino;
      if (!vicino || !a.ossa.RightHand || !a.ossa.LeftHand) continue;
      a.f.mesh.updateWorldMatrix(true, true);
      const palmo = (mano, dita, out) => { a.ossa[mano].getWorldPosition(out); if (a.ossa[dita]) out.lerp(a.ossa[dita].getWorldPosition(t), 0.7); return out; };
      palmo('RightHand', 'RightFingerBase', D); palmo('LeftHand', 'LeftFingerBase', S);
      const presa = a.info.presa; p.copy(D); d.copy(SU);
      if (presa === 'due mani') {
        // chi si ferma a parlare tiene l'attrezzo lungo dritto, nella destra
        if (a.f.punta && !a.f.conversa) d.set(...a.f.punta).normalize();      // la pala del fornaio: dentro la bocca del forno
        else if (!a.f.conversa) {
          d.copy(S).sub(D).normalize(); (a.ossa.Spine1 || a.ossa.Spine).getWorldPosition(petto);
          if (d.dot(t.copy(D).add(S).multiplyScalar(0.5).sub(petto)) < 0) d.negate();
          d.multiplyScalar(a.info.testa || 1);
        }
      } else if (presa === 'impugnato') { d.setFromMatrixColumn(a.ossa.RightHand.matrixWorld, 0).normalize(); }
      else if (presa === 'palmo') p.copy(S).y += 0.03;
      else if (presa === 'appeso') p.copy(a.info.mano === 'sinistra' ? S : D).y -= 0.04;
      else if (presa === 'sedile') { if (!a.sedile) { a.ossa.Hips.getWorldPosition(t); a.sedile = new Vector3(t.x, t.y - 0.12, t.z); } p.copy(a.sedile); }
      q.setFromUnitVectors(SU, d);
      for (const o of a.oggetti) { o.position.copy(p); o.quaternion.copy(q); }
    }
  }
}
