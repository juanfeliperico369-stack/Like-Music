// Las capas del sonido: separa voz, batería, bajo y resto mientras suena, y deja subir, bajar o callar cada una.
// No adivina con una red neuronal: mira dónde está cada sonido entre los dos lados y cómo se mueve en el tiempo.
//   voz: lo que está en el centro y se sostiene · batería: lo que golpea y ocupa muchas frecuencias a la vez · bajo: lo grave que se sostiene · resto: lo demás.
// El mismo cálculo está en android/…/Capas.java; pruebas/unidad.mjs revisa este y la app usa aquel.
export const PARTES = ['voz', 'bateria', 'bajo', 'resto'];
/** Clase autosuficiente a propósito: también viaja como texto al hilo de sonido del navegador. */
export class Capas {
  constructor(hz) {
    const N = this.N = 2048; const S = this.S = N / 4; const K = this.K = N / 2 + 1; const T = this.T = 13; this.m = T >> 1; this.retraso = N + this.m * S;
    this.g = [1, 1, 1, 1]; this.meta = [1, 1, 1, 1];
    this.v = Float32Array.from({ length: N }, (_, i) => Math.sqrt(0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)));
    this.cos = Float32Array.from({ length: N / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / N)); this.sen = Float32Array.from({ length: N / 2 }, (_, i) => -Math.sin((2 * Math.PI * i) / N));
    this.rev = new Uint16Array(N); const b = Math.log2(N); for (let i = 0; i < N; i++) { let r = 0; for (let j = 0; j < b; j++) r |= ((i >> j) & 1) << (b - 1 - j); this.rev[i] = r; }
    const rampa = (x, a, z) => Math.max(0, Math.min(1, (x - a) / (z - a)));
    this.grave = Float32Array.from({ length: K }, (_, k) => 1 - rampa((k * hz) / N, 150, 260)); this.canta = Float32Array.from({ length: K }, (_, k) => rampa((k * hz) / N, 110, 200) * (1 - rampa((k * hz) / N, 9000, 14000)));
    this.re = new Float32Array(N); this.im = new Float32Array(N); this.mag = Array.from({ length: T }, () => new Float32Array(K)); this.er = Array.from({ length: T }, () => new Float32Array(N)); this.ei = Array.from({ length: T }, () => new Float32Array(N)); this.f = 0;
    this.eL = new Float32Array(N); this.eR = new Float32Array(N); this.sL = new Float32Array(N); this.sR = new Float32Array(N); this.colaL = new Float32Array(S); this.colaR = new Float32Array(S); this.p = 0; this.orden = new Float32Array(T); this.lados = 0; this.todo = 0;
  }
  /** Ganancia de cada parte: 0 la calla, 1 la deja igual. */
  poner(g) { for (let i = 0; i < 4; i++) this.meta[i] = g[i]; }
  /** ¿Los dos lados son idénticos? Entonces nada distingue a la voz por su lugar. */
  get unLado() { return this.todo > 0.01 && this.lados / this.todo < 1e-4; }
  fft(re, im, inversa) {
    const { N, rev, cos, sen } = this; for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let h = 1; h < N; h <<= 1) { const e = N / (h << 1); for (let i = 0; i < N; i += h << 1) for (let j = 0, k = 0; j < h; j++, k += e) { const c = cos[k]; const s = inversa ? -sen[k] : sen[k]; const a = i + j; const b = a + h; const x = re[b] * c - im[b] * s; const y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
  }
  mediana(n) { const o = this.orden; for (let i = 1; i < n; i++) { const x = o[i]; let j = i - 1; while (j >= 0 && o[j] > x) { o[j + 1] = o[j]; j--; } o[j + 1] = x; } return o[n >> 1]; }
  bloque() {
    const { N, S, K, T, m, v, eL, eR, re, im, orden, g, meta, grave, canta } = this; const f = this.f; const R = this.er[f]; const I = this.ei[f]; const M = this.mag[f];
    for (let i = 0; i < N; i++) { R[i] = eL[i] * v[i]; I[i] = eR[i] * v[i]; } this.fft(R, I, false); // los dos lados en una sola transformada
    for (let k = 0; k < K; k++) { const q = (N - k) & (N - 1); const a = (R[k] + R[q]) / 2; const b = (I[k] - I[q]) / 2; const c = (I[k] + I[q]) / 2; const d = (R[q] - R[k]) / 2; M[k] = Math.sqrt(a * a + b * b) + Math.sqrt(c * c + d * d); }
    const en = (f + T - m) % T; const X = this.er[en]; const Y = this.ei[en]; const C = this.mag[en]; this.f = (f + 1) % T; for (let i = 0; i < 4; i++) { g[i] += (meta[i] - g[i]) * 0.25; }
    const [gv, gt, gb, gr] = g; const mono = this.unLado;
    for (let k = 0; k < K; k++) {
      for (let t = 0; t < T; t++) orden[t] = this.mag[t][k]; const h = this.mediana(T);
      for (let t = 0; t < T; t++) { let j = k + t - m; if (j < 0) j = -j; else if (j >= K) j = 2 * K - 2 - j; orden[t] = C[j]; } const p = this.mediana(T); const golpe = (p * p) / (p * p + h * h + 1e-12);
      const q = (N - k) & (N - 1); const a = (X[k] + X[q]) / 2; const b = (Y[k] - Y[q]) / 2; const c = (Y[k] + Y[q]) / 2; const d = (X[q] - X[k]) / 2;
      let centro = (2 * (a * c + b * d)) / (a * a + b * b + c * c + d * d + 1e-12); centro = mono ? 0.7 : centro > 0 ? centro ** 6 : 0;
      const sos = 1 - golpe; const bajo = sos * grave[k]; const voz = (sos - bajo) * centro * canta[k]; const x = golpe * gt + bajo * gb + voz * gv + (sos - bajo - voz) * gr;
      // La ganancia es real y vale igual para los dos lados: se aplica sobre la transformada compartida.
      re[k] = X[k] * x; im[k] = Y[k] * x; if (k && k < N / 2) { re[N - k] = X[N - k] * x; im[N - k] = Y[N - k] * x; }
    }
    this.fft(re, im, true); const e = 1 / (2 * N); const { sL, sR } = this;
    for (let i = 0; i < N; i++) { sL[i] += re[i] * v[i] * e; sR[i] += im[i] * v[i] * e; } this.colaL.set(sL.subarray(0, S)); this.colaR.set(sR.subarray(0, S)); sL.copyWithin(0, S); sR.copyWithin(0, S); sL.fill(0, N - S); sR.fill(0, N - S);
  }
  /** Entra un trozo de los dos lados y sale otro igual de largo, `retraso` muestras después. */
  pasar(L, R, oL, oR, n = L.length) {
    const { N, S, eL, eR } = this;
    for (let i = 0; i < n; i++) {
      const p = this.p; const l = L[i]; const r = R[i]; oL[i] = this.colaL[p]; oR[i] = this.colaR[p]; eL[N - S + p] = l; eR[N - S + p] = r; this.lados += (l - r) * (l - r); this.todo += l * l + r * r;
      if (++this.p === S) { this.p = 0; this.bloque(); eL.copyWithin(0, S); eR.copyWithin(0, S); if (this.todo > 4000) { this.todo /= 2; this.lados /= 2; } }
    }
  }
  limpiar() { for (const x of [this.eL, this.eR, this.sL, this.sR, this.colaL, this.colaR, ...this.mag, ...this.er, ...this.ei]) x.fill(0); this.p = 0; }
}
