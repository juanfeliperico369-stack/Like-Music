// Cambiar el tono sin cambiar la velocidad, en vivo, y el hilo donde trabajan el tono y las capas. Dos agujas leen el mismo surco: cuando una se acerca al borde, la otra entra donde la onda se parece más, y el cambio no se nota.
import { Capas } from './capas.js';

/** Clase autosuficiente a propósito: también viaja como texto al hilo de sonido y al obrero que arma las grabaciones. */
export class Altura {
  constructor(hz) {
    this.N = 16384; this.M = this.N - 1; this.L = new Float32Array(this.N); this.R = new Float32Array(this.N); this.w = 0; this.r = 1;
    this.min = Math.round(hz * 0.004); this.max = Math.round(hz * 0.062); this.d = this.reposo = Math.round(hz * 0.028); this.cruce = Math.round(hz * 0.014); this.x = 0; this.d2 = 0; this.salto = Math.round(hz * 0.03); this.busca = Math.round(hz * 0.015);
  }
  /** semitonos: de -12 a 12; admite fracciones. */
  poner(semitonos) { this.r = 2 ** (semitonos / 12); }
  /** Lo que se demora en salir, en muestras. */
  get retraso() { return this.reposo; }
  leer(b, p) { const { M } = this; const i = Math.floor(p); const f = p - i; const a = b[(i - 1) & M]; const c = b[i & M]; const e = b[(i + 1) & M]; const g = b[(i + 2) & M]; return c + 0.5 * f * (e - a + f * (2 * a - 5 * c + 4 * e - g + f * (3 * (c - e) + g - a))); }
  /** A dónde saltar: la distancia, cerca de la pedida, en la que lo que sigue se parece más a lo que venía sonando. */
  mejor(d, hacia) {
    const { L, R, M, w, busca, cruce } = this; const p = Math.floor(w - d); let nota = -2; let r = hacia;
    const de = Math.max(this.min + cruce + 2, hacia - busca); const a = Math.min(this.max + busca, hacia + busca); const mira = (q, paso) => { let s = 0; let x = 1e-9; let y = 1e-9; const o = Math.floor(w - q); for (let i = -cruce; i < cruce; i += paso) { const u = L[(p + i) & M] + R[(p + i) & M]; const v = L[(o + i) & M] + R[(o + i) & M]; s += u * v; x += u * u; y += v * v; } return s / Math.sqrt(x * y); };
    for (let q = de; q <= a; q += 4) { const n = mira(q, 6); if (n > nota) { nota = n; r = q; } } nota = -2; let f = r; for (let q = Math.max(de, r - 4); q <= r + 4; q++) { const n = mira(q, 3); if (n > nota) { nota = n; f = q; } } return f;
  }
  pasar(eL, eR, oL, oR, n = eL.length) {
    const { L, R, M } = this;
    for (let i = 0; i < n; i++) {
      L[this.w & M] = eL[i]; R[this.w & M] = eR[i]; const { r } = this; const quieto = r === 1 && !this.x;
      if (quieto && this.d === this.reposo) { const j = (this.w - this.d) & M; oL[i] = L[j]; oR[i] = R[j]; this.w++; continue; }
      if (!this.x) { const falta = r > 1 ? this.d < this.min + this.cruce * (r - 1) + 2 : r < 1 ? this.d > this.max : true; if (falta) { this.d2 = r === 1 ? this.reposo : this.mejor(this.d, r > 1 ? this.d + this.salto : this.d - this.salto); this.x = this.cruce; } }
      let l = this.leer(L, this.w - this.d); let k = this.leer(R, this.w - this.d);
      if (this.x) { const q = 1 - this.x / this.cruce; const g = q * q * (3 - 2 * q); l += (this.leer(L, this.w - this.d2) - l) * g; k += (this.leer(R, this.w - this.d2) - k) * g; this.d2 += 1 - r; this.x--; if (!this.x) this.d = this.d2 - (1 - r); }
      oL[i] = l; oR[i] = k; this.d += 1 - r; this.w++;
    }
  }
  limpiar() { this.L.fill(0); this.R.fill(0); this.d = this.reposo; this.x = 0; }
}

/** Lo que se demora cada parte, en segundos: el tono y, si se usan, las capas. */
export const TARDA_TONO = 0.028;
export const tardaCapas = (hz) => 5120 / hz;
const CLASES_H = () => `const Capas=${Capas.toString()};const Altura=${Altura.toString()};`;
const subirCodigo = (codigo) => URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }));
/** Un nodo que cambia el tono y separa capas. Se le manda { g: ganancias o null, t: semitonos, con: si pasa por las capas }. Con `con` fijo, dos nodos se demoran lo mismo. */
export async function nodoHilo(ctx) {
  const codigo = `${CLASES_H()}registerProcessor('hilo',class extends AudioWorkletProcessor{constructor(){super();this.c=new Capas(sampleRate);this.a=new Altura(sampleRate);this.con=false;this.z=new Float32Array(128);this.l=new Float32Array(128);this.r=new Float32Array(128);this.port.onmessage=({data:d})=>{if(d.g)this.c.poner(d.g);if(d.t!==undefined)this.a.poner(d.t);if(d.con!==undefined)this.con=d.con;};}process([e],[s]){const l=e[0]||this.z;const r=e[1]||l;if(!this.con){this.a.pasar(l,r,s[0],s[1],s[0].length);return true;}this.a.pasar(l,r,this.l,this.r,l.length);this.c.pasar(this.l,this.r,s[0],s[1],s[0].length);return true;}});`;
  const u = subirCodigo(codigo); try { await ctx.audioWorklet.addModule(u); } finally { URL.revokeObjectURL(u); } return new AudioWorkletNode(ctx, 'hilo', { outputChannelCount: [2] });
}
/** Lo mismo, pero de una vez y en otro hilo, para una canción entera. curva: semitonos cada `paso` segundos. Devuelve los canales ya sin demora. Avisa cuánto va, de 0 a 1. */
export function tratar({ canales, hz, g = null, t = 0, curva = null, paso = 0.04 }, alVa = () => {}) {
  const codigo = `${CLASES_H()}onmessage=({data:{canales:[L,R],hz,g,t,curva,paso}})=>{const n=L.length;const a=new Altura(hz);a.poner(t);const c=g?new Capas(hz):null;if(c){c.poner(g);c.g=[...g];}const D=a.retraso+(c?c.retraso:0);const B=curva?Math.round(hz*paso/4):8192;const oL=new Float32Array(n);const oR=new Float32Array(n);const x=new Float32Array(B);const y=new Float32Array(B);const p=new Float32Array(B);const q=new Float32Array(B);let dio=0;let st=0;for(let i=0;i<n+D;i+=B){x.fill(0);y.fill(0);if(i<n){x.set(L.subarray(i,Math.min(n,i+B)));y.set(R.subarray(i,Math.min(n,i+B)));}if(curva){const w=curva[Math.floor(i/hz/paso)]||0;st+=(w-st)*0.5;a.poner(t+st);}a.pasar(x,y,p,q,B);if(c)c.pasar(p,q,p,q,B);const de=i-D;for(let j=Math.max(0,-de);j<B&&de+j<n;j++){oL[de+j]=p[j];oR[de+j]=q[j];}if(i-dio>hz*4){dio=i;postMessage({va:i/n});}}postMessage({canales:[oL,oR]},[oL.buffer,oR.buffer]);};`;
  return new Promise((ok, no) => { const u = subirCodigo(codigo); const o = new Worker(u); URL.revokeObjectURL(u); o.onmessage = ({ data }) => { if (data.canales) { o.terminate(); ok(data.canales); } else alVa(data.va); }; o.onerror = (e) => { o.terminate(); no(new Error(e.message)); }; o.postMessage({ canales, hz, g, t, curva, paso }, [...new Set(canales.map((c) => c.buffer))]); });
}
