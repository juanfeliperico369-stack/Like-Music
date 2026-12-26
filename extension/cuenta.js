// La cuenta, sin navegador: recibe lo que se ve cada segundo y dice cuándo se completó una escucha. Solo suma el tiempo que de verdad sonó.
(() => {
  const llave = (v) => `${v.ti}|${v.ar}`; const HUECO = 4000;
  const cierre = (x) => (x.ms >= 3000 ? { id: `${x.t}:${x.r}`, t: x.t, d: Math.round(x.ms), dur: Math.round(x.dur || 0), ti: x.ve.ti, ar: x.ve.ar, al: x.ve.al, sitio: x.sitio } : null);
  const nueva = (ve, sitio, ya) => ({ sitio, ve, t: ya, r: Math.random().toString(36).slice(2, 8), ms: 0, dur: ve.dur || 0, visto: ya });
  /** x: lo que se llevaba de esa pestaña; ve: lo que se ve ahora, o null si se cerró. Devuelve { x, lista }. */
  function paso(x, ve, sitio, ya) {
    if (!ve) return { x: null, lista: x ? cierre(x) : null }; if (!x) return { x: nueva(ve, sitio, ya), lista: null };
    const pasaron = x.ve.va ? Math.min(HUECO, Math.max(0, ya - x.visto)) : 0; x.ms += pasaron; x.visto = ya;
    // La misma canción otra vez desde el comienzo también es otra escucha.
    const repite = llave(ve) === llave(x.ve) && x.dur > 0 && x.ve.pos > x.dur * 0.9 && ve.pos < x.dur * 0.1; if (llave(ve) !== llave(x.ve) || repite) { const lista = cierre(x); return { x: nueva(ve, sitio, ya), lista }; }
    x.ve = ve; if (ve.dur) x.dur = ve.dur; return { x, lista: null };
  }
  globalThis.LMCuenta = { paso };
})();
