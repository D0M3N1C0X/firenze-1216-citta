import { Griglia, MONUMENTO, PIAZZA } from './griglia.js';

/* =====================================================================
   I PIANI ALTI IN CUI SI SALE

   La griglia della città è una pianta sola, a livello della strada. Ogni
   stanza ai piani alti ha perciò una griglia sua, piccola e più fitta,
   tutta chiusa tranne il pavimento, e una quota fissa. Le misure vengono
   da indice.json («piani» e «scale»); monumenti.js le registra qui quando
   posa l'edificio, i comandi (controlli.js, impostaPiano) ci camminano.

   Una salita: { nome, scale: [[x, z]…], arrivi, piani: [{ id, y, griglia, quotaIn }] }.
   La rampa k porta dal piano k−1 (−1 è il piano terra) al piano k: scale[k]
   è il punto da cui si prende sotto, arrivi[k] quello in cima. Con le scale
   a pioli i due punti sono lo stesso, e nell'indice c'è solo «scale».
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
    arrivi: (info.arrivi || info.scale).map(p => S.mondo(...p)),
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

/** La rampa più vicina entro r: { salita, k, punto, arrivo, su } con il piano k in cui si arriva (−1: a terra), o null. */
export function rampaVicina(pos, piano, r = 1.5) {
  let trovata = null;
  for (const s of SALITE) {
    const qui = piano ? s.piani.indexOf(piano) : -1;
    if (piano && qui < 0) continue;
    for (const [p, q, k] of [[s.scale[qui + 1], s.arrivi[qui + 1], qui + 1], [s.arrivi[qui], s.scale[qui], qui - 1]]) {
      const d = p ? Math.hypot(p[0] - pos.x, p[1] - pos.z) : Infinity;
      if (d < r) { r = d; trovata = { salita: s, k, punto: p, arrivo: q, su: k > qui }; }
    }
  }
  return trovata;
}
