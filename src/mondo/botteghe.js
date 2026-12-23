import { quota } from './terreno.js';
import { rng } from './rumore.js';

/* =====================================================================
   LE BOTTEGHE AL LAVORO (22 dicembre 2026)

   Sei postazioni in più, nei giorni di lavoro del 1216, davanti alle case
   dove la strada è larga: il telaio con la filatrice, la tintoria con i
   panni stesi, il forno, l'osteria, il legnaiolo, i muratori. I banchi di
   prima (mercato, cambio, Calimala, fucina, notai) restano in mestieri.js.

   Dove stessero queste botteghe nel 1216 non lo dice nessuna fonte che
   abbiamo letto: è un'ipotesi, e la posizione è scelta perché si vedano. Le
   ragioni di ognuna in strumenti/kit/FONTI.md, § 8.
   ===================================================================== */

const TINTE = [[0.62, 0.2, 0.14], [0.24, 0.34, 0.56], [0.72, 0.56, 0.24]];      // robbia, guado, giallo d'erba (ipotesi)

/** Costruisce le postazioni con gli strumenti di mestieri.js. Rende i nomi di quelle che hanno trovato posto. */
export function botteghe({ cant, griglia, lotti, S, posto, posa, blocca, figura, artigiano, davantiA, fronte, siCompra }) {
  const R = rng(1222), fatte = [];

  /** Il rettangolo (in coordinate locali) è sgombro: strada o piazza, e nessun altro banco. */
  const sgombro = (P, bx0, bx1, by0, by1) => {
    for (let bx = bx0; bx <= bx1 + 1e-6; bx += 0.5) for (let by = by0; by <= by1 + 1e-6; by += 0.5) {
      const [x, z] = P.p(bx, by);
      if (!griglia.percorribile(x, z, 0.1)) return false;
      for (const r of S.rettangoli) {
        const ex = x - r.cx, ez = z - r.cz;
        if (Math.abs(ex * r.ux + ez * r.uz) < r.a + 0.4 && Math.abs(-ex * r.uz + ez * r.ux) < r.b + 0.4) return false;
      }
    }
    return true;
  };
  /** La casa più vicina a un punto con davanti lo spazio per la bottega, più due metri per passare. */
  const cerca = (nome, [x, z], [bx0, bx1, prof], fai) => {
    const vicine = lotti.filter(L => L.tipo === 'casa' && !L.retro && !L.interno && L.W >= 4.4)
      .map(L => ({ L, d: Math.hypot(fronte(L)[0] - x, fronte(L)[1] - z) })).filter(c => c.d < 60).sort((a, b) => a.d - b.d);
    for (const { L } of vicine) {
      const P = davantiA(L, 0);
      if (!sgombro(P, bx0, bx1, 0.7, prof + 2)) continue;
      fai(P, L); fatte.push(nome); return;
    }
    console.warn('bottega senza posto:', nome);
  };
  const y = (P, bx, by) => quota(...P.p(bx, by));
  const metti = (nome, P, bx, by, tinta) => posa(cant, nome, posto(...P.p(bx, by), P.fx, P.fz), y(P, bx, by), tinta);
  /** Come metti, ma il davanti del pezzo guarda lungo la facciata (s = +1 o -1). */
  const traverso = (nome, P, bx, by, s, tinta) => posa(cant, nome, posto(...P.p(bx, by), s * P.lx, s * P.lz), y(P, bx, by), tinta);
  const lungo = (P, s) => Math.atan2(s * P.lx, s * P.lz);
  const siede = (P, bx, by, dir, ruoli, extra) => {
    const [x, z] = P.p(bx, by), f = { x, z, y: quota(x, z) + (extra.alto || 0), dir, ruoli, davanti: P.p(bx, by + 2.6), mestiere: !extra.cliente, ...extra };
    S.seduti.push(f);
    return f;
  };

  // il telaio sotto la tettoia, di fianco, così dalla strada si vede tessere; accanto chi fila
  cerca('tessitore', [82, -243], [-2.3, 3.2, 3], P => {
    metti('tettoia', P, 0, 1.42);
    traverso('telaio', P, 0, 1.42, +1);
    artigiano('tessitore', siede(P, -1.13, 1.42, lungo(P, +1), ['artigiano', 'popolano'], { gesto: 'tesse', alto: 0.07 }));
    metti('filatrice', P, 2.55, 0.8);
    artigiano('filatrice', siede(P, 2.55, 0.8, P.dir(+1), ['popolana', 'fantesca'], { gesto: 'fila', attrezzi: ['rocca', 'fuso'] }));
    siCompra(P, 3.0, 0.2);
    blocca(P, -1.9, 1.9, 0, 2.6); blocca(P, 1.9, 3.3, 0, 1.3);
  });

  // la tintoria verso l'Arno: serve acqua, e tanta
  cerca('tintore', [35, -27], [-2.4, 4.2, 5], P => {
    metti('tintoria', P, 0, 1.75);
    artigiano('tintore', figura(P, -0.95, 0.8, +1, ['artigiano', 'popolano'], 'spazza', { attrezzi: ['pertica'] }));
    figura(P, 1.75, 0.95, +1, ['popolano', 'artigiano'], 'strofina');
    traverso('stenditoio', P, 3.6, 3.0, +1);
    TINTE.forEach((c, k) => traverso('panno_steso', P, 3.6, 1.95 + k * 1.05, +1, c));
    siCompra(P, 2.9, 0.6);
    blocca(P, -2.3, 2.3, 0.3, 2.45); blocca(P, 3.3, 3.9, 1.1, 4.9);
  });

  // il forno vicino al mercato, di fianco, con il banco del pane
  cerca('fornaio', [20, -310], [-4, 2.3, 3.2], P => {
    traverso('forno', P, 0.95, 1.3, -1);
    artigiano('fornaio', figura(P, -0.85, 1.3, +1, ['artigiano', 'popolano'], 'spazza', { dir: lungo(P, +1), attrezzi: ['pala'], punta: [P.lx, -0.12, P.lz] }));
    metti('banco_pane', P, -2.85, 1.35);
    figura(P, -2.85, 0.55, +1, ['popolana', 'fantesca'], 'parla');
    figura(P, -3.2, 2.35, -1, ['fantesca', 'popolana', 'ragazzo'], 'ascolta', { cliente: true });
    siCompra(P, 2.35, -3.2, -2.4);
    blocca(P, -0.1, 2.2, 0.2, 3.1); blocca(P, -3.9, -1.75, 0.7, 1.9);
  });

  // l'osteria sulla via che va al ponte
  cerca('oste', [61, -115], [-2.2, 1.8, 3], P => {
    metti('osteria', P, 0, 1.6);
    artigiano('oste', figura(P, -1.2, 2.75, +1, ['popolano', 'artigiano'], 'fermo', { attrezzi: ['brocca'] }));
    for (const [bx, s] of [[-0.45, 1], [0.4, 1], [0.05, -1]])
      siede(P, bx, 1.6 - s * 0.72, P.dir(s), ['popolano', 'mercante', 'artigiano', 'contadino'], { gesto: 'beve', attrezzi: ['boccale'] });
    blocca(P, -2.1, 1.5, 0.5, 2.6); siCompra(P, 3.3, -0.6);
  });

  cerca('legnaiolo', [113, -220], [-1.9, 1.9, 2.6], P => {
    metti('legnaiolo', P, 0, 1.4);
    artigiano('legnaiolo', figura(P, 0.0, 1.25, +1, ['artigiano'], 'sega', { attrezzi: ['sega'] }));
    figura(P, 1.7, 1.9, -1, ['ragazzo'], 'attesa');
    blocca(P, -1.7, 1.7, 0.1, 2.3); siCompra(P, 2.75, -0.8);
  });

  // i muratori alzano un muro davanti a una casa: c'è il ponteggio, la calce, il concio da squadrare
  cerca('muratore', [110, -228], [-1.9, 2.8, 3.4], P => {
    metti('cantiere_muro', P, 0, 1.4);
    artigiano('muratore', figura(P, 0.02, 2.35, +1, ['artigiano'], 'martella', { dir: lungo(P, -1), attrezzi: ['martello'] }));
    figura(P, 1.55, 3.1, -1, ['popolano', 'ragazzo'], 'solleva');
    blocca(P, -1.8, 2.7, 0.2, 2.6);
  });
  return fatte;
}
