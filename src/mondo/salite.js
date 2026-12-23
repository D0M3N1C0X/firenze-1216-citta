import { Griglia, MONUMENTO, PIAZZA } from './griglia.js';

/* =====================================================================
   I PIANI ALTI IN CUI SI SALE

   La griglia della città è una pianta sola, a livello della strada. Ogni
   stanza ai piani alti ha perciò una griglia sua, piccola e più fitta,
   tutta chiusa tranne il pavimento, e una quota fissa. Le misure vengono
   da indice.json («piani» e «scale»); monumenti.js le registra qui quando
   posa l'edificio, i comandi (controlli.js, impostaPiano) ci camminano.

   Una salita: { nome, scale: [[x, z]…], piani: [{ id, y, griglia, quotaIn }] }.
   scale[k] è il punto da cui si prende la rampa k, uguale sotto e sopra:
   porta dal piano k−1 (−1 è il piano terra) al piano k.
   ===================================================================== */

export const SALITE = [];
const CELLA = 0.2, BORDO = 4;

export function registraSalita(nome, S, info, y) {
  if (!info.piani?.length) return;
  const rett = ([x0, x1, y0, y1]) => [S.mondo(x0, y0), S.mondo(x1, y0), S.mondo(x1, y1), S.mondo(x0, y1)];
  const angoli = info.piani.flatMap(p => p.pavimento.flatMap(rett)).flat();
  const min = Math.floor(Math.min(...angoli)) - BORDO, max = Math.ceil(Math.max(...angoli)) + BORDO;
  SALITE.push({
    nome,
    scale: info.scale.map(p => S.mondo(...p)),
    centro: S.mondo(info.W / 2, -info.D * 0.4),
    piani: info.piani.map(p => {
      const griglia = new Griglia(min, max, CELLA), q = y + p.y;
      griglia.c.fill(MONUMENTO);
      for (const r of p.pavimento) griglia.poligono(rett(r), PIAZZA);
      for (const r of p.ostacoli) griglia.poligono(rett(r), MONUMENTO);
      return { id: p.id, y: q, griglia, quotaIn: () => q };
    })
  });
}

/** La rampa a portata di mano: { salita, k, verso } con il piano k in cui si arriva (−1: a terra), o null. */
export function rampaVicina(pos, piano, r = 1.5) {
  for (const s of SALITE) {
    const qui = piano ? s.piani.indexOf(piano) : -1;
    if (piano && qui < 0) continue;
    for (const [rampa, k] of [[qui + 1, qui + 1], [qui, qui - 1]]) {
      const p = s.scale[rampa];
      if (p && Math.hypot(p[0] - pos.x, p[1] - pos.z) < r) return { salita: s, k, punto: p, su: k > qui };
    }
  }
  return null;
}
