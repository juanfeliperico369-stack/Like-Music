// Utilidades compartidas. Sin dependencias.
/** La dirección pública de la app: con ella se invita y se reciben los datos nuevos. */
export const WEB = 'https://juanfeliperico369-stack.github.io/Like-Music/';
export const ES_ANDROID = typeof window !== 'undefined' && !!window.LMAndroid;
/** Una tele: la app de Android TV, un televisor con navegador o «?tv» en un computador conectado a la pantalla grande. */
export const ES_TV = typeof window !== 'undefined' && (window.LM_TV === true || /[?&]tv\b/.test(window.location?.search || '') || /SMART-TV|SmartTV|Web0S|webOS\.TV|Tizen.*TV|GoogleTV|Android TV|HbbTV|BRAVIA|\bAFT[A-Z]/i.test(window.navigator?.userAgent || ''));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/** Idioma de la app. tools/construir.mjs cambia «es-CO» por el de cada idioma, igual que los demás textos. */
export const IDIOMA = 'es-CO'.slice(0, 2);
/** El mismo dato con el nombre que usa Like Book, para los archivos que comparten las dos. */
export const UI = IDIOMA;
/** Minúsculas y sin tildes, letra por letra: el resultado mide lo mismo que el texto. */
export const llano = (s) => { let r = ''; for (const c of String(s ?? '')) { const x = c.normalize('NFD')[0].toLowerCase(); r += x.length === c.length ? x : c; } return r; };
/** Minúscula en mitad de frase; en alemán los sustantivos siguen con mayúscula. */
export const enMedio = (t) => (IDIOMA === 'de' ? t : t.toLowerCase());
/** La hora del día como se dice en cada idioma: 3 p. m., 15 h, 15 Uhr. */
export const horaDe = (h) => (['es', 'en', 'pt'].includes(IDIOMA) ? `${h % 12 || 12} ${h < 12 ? 'a. m.' : 'p. m.'}` : `${h} ${'a. m.'}`.replace(' .', '.'));
export const enLista = (l) => new Intl.ListFormat('es-CO').format(l);
/** Países y ciudades de la base, que vienen en español. La tabla sale de web/idiomas/nombres.json. */
export const lugarEn = (n) => (typeof __NOMBRES__ === 'object' && __NOMBRES__[n]) || n || '';
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
export const num = (n) => Math.round(n || 0).toLocaleString('es-CO');
export const veces = (n) => `${num(n)} ${n === 1 ? 'vez' : 'veces'}`;
export const plural = (n, uno, varios) => `${num(n)} ${n === 1 ? uno : varios}`;
export const reloj = (ms) => {
  const s = Math.max(0, Math.floor((ms || 0) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};
export const duracionLarga = (ms) => {
  const m = Math.round((ms || 0) / 60000);
  if (m < 60) return `${m}\u00a0min`;
  const h = Math.floor(m / 60);
  return m % 60 && h < 100 ? `${num(h)}\u00a0h ${m % 60}\u00a0min` : `${num(h)}\u00a0h`;
};
export const fechaLarga = (t) => new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
export const haceCuanto = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  if (m < 1440) return `hace ${Math.round(m / 60)} h`;
  if (m < 2880) return 'ayer';
  if (m < 43200) return `hace ${Math.round(m / 1440)} días`;
  return new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const claveDia = (t) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const huella = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/** ¿Hay que quedarse quieto? Lo decide el sistema o el ajuste de Accesibilidad. */
export const sinMover = () => document.documentElement.classList.contains('quieto');
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));
export const sumar = (mapa, k, n = 1) => mapa.set(k, (mapa.get(k) || 0) + n);
export const mayores = (mapa, n = Infinity) => [...mapa].sort((a, b) => b[1] - a[1]).slice(0, n);
/** Un porcentaje como se escribe en cada idioma: 42 % en español, 42% en los otros. */
export const porciento = (x) => `${Math.round(x * 100)}${IDIOMA === 'es' ? ' ' : ''}%`;
