// Tu cuenta: la copia que se mantiene sola en un lugar de la persona. Dos sitios posibles, un mismo motor (nube.js).
//  · drive: la carpeta oculta de su Google Drive, que solo abre Like Music.
//  · archivo: uno que ella escoge, en Drive, OneDrive, Dropbox o el mismo equipo. No pide cuenta.
import { ES_ANDROID, esc, haceCuanto, huella, num, plural } from './base.js';
import { S, ENGANCHE, guardarAjustes, invalidar, agregarEscuchas } from './estado.js';
import { db } from './almacen.js';
import { vTarjetaY } from './ficha.js';
import { aplanar, desplegar, registrar, unirReg, unirDuelos, mejorGemela, empacar, desempacar, firmaDe } from './nube.js';
import { OYENTES } from './puentes.js';
import { quitarEjemplo } from './ejemplo.js';
import { boton, soloIcono } from './vistas.js';
import { cargarLetras, reponerLetras } from './letra.js';
import { unirTrivia } from './trivia.js';

/** Identificador público de la app en Google Cloud (docs/PUBLICAR.md). No es una llave. Vacío: la opción de Google no se muestra. */
export const CLIENTE_WEB = '';
const ALCANCE = 'https://www.googleapis.com/auth/drive.appdata';
const API = 'https://www.googleapis.com/drive/v3'; const SUBIR = 'https://www.googleapis.com/upload/drive/v3/files';
const ARCHIVO = 'like-music.json'; const RATO = 600000;

/** Un tropiezo que la persona puede entender: `tipo` decide qué botón se le muestra. */
class Traba extends Error { constructor(tipo, texto) { super(texto); this.tipo = tipo; } }
const SIN_RED = 'No hay conexión. Se intentará de nuevo más tarde.';
const VENCIDO = 'El permiso venció. Toca «Poner al día» para renovarlo.';
let C = null; let P = { pintar() {}, avisar() {}, abrirHoja() {}, cerrarHoja() {} };
const N = { estado: 'quieto', texto: '' };
export const cuentaActiva = () => !!C;

// ---- Permisos y mensajes con Android ----
const esperan = {};
const pideNativo = (canal, orden, dato = '') => new Promise((ok, mal) => { esperan[canal]?.mal(new Traba('otra', 'Se empezó otra vez.')); esperan[canal] = { ok, mal }; window.LMAndroid[canal](orden, dato); });
for (const canal of ['cuenta', 'archivo']) OYENTES[canal] = (e) => { const x = esperan[canal]; delete esperan[canal]; if (!x) return; if (e.error) x.mal(new Traba(e.error, { cancelada: 'No se conectó.', permiso: canal === 'archivo' ? 'Ya no hay permiso para abrir ese archivo. Vuelve a escogerlo.' : VENCIDO, red: SIN_RED, sin: 'Este celular no tiene los servicios de Google. Usa un archivo.' }[e.error] || 'No se pudo abrir. Intenta más tarde.')); else x.ok(e); };

const guardado = () => { try { return JSON.parse(sessionStorage.getItem('lm-cuenta')) || {}; } catch { return {}; } };
async function llaveGoogle(tocado = false) {
  if (ES_ANDROID) return (await pideNativo('cuenta', tocado ? 'conectar' : 'token')).token;
  const x = guardado(); if (x.vence > Date.now() + 60000) return x.t; throw new Traba('permiso', VENCIDO);
}
async function soltarLlave(t) { if (ES_ANDROID) await pideNativo('cuenta', 'olvidar', t).catch(() => {}); else sessionStorage.removeItem('lm-cuenta'); }
const aqui = () => location.origin + location.pathname.replace(/index\.html$/, '');
function irAGoogle(correo = '') {
  const state = crypto.randomUUID(); sessionStorage.setItem('lm-estado', state);
  location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: CLIENTE_WEB, redirect_uri: aqui(), response_type: 'token', scope: ALCANCE, state, ...(correo ? { login_hint: correo } : { prompt: 'select_account' }) })}`);
}
/** Google devuelve a la persona a esta página con la respuesta en la dirección. Se lee una vez y se borra de ahí. */
export function recibirRegreso() {
  if (!/^#(.*&)?(access_token|error)=/.test(location.hash)) return ''; const q = new URLSearchParams(location.hash.slice(1)); const mio = sessionStorage.getItem('lm-estado'); sessionStorage.removeItem('lm-estado');
  history.replaceState(null, '', `${location.pathname}#/cuenta`); if (!mio || q.get('state') !== mio) return '';
  if (!q.get('access_token') || !(q.get('scope') || '').includes(ALCANCE)) return 'negado';
  sessionStorage.setItem('lm-cuenta', JSON.stringify({ t: q.get('access_token'), vence: Date.now() + (+q.get('expires_in') || 3600) * 1000 })); return 'listo';
}

// ---- Los dos sitios ----
async function google(url, op = {}) {
  for (let vez = 0; ; vez++) {
    const t = await llaveGoogle(); let r; try { r = await fetch(url, { ...op, cache: 'no-store', headers: { ...op.headers, Authorization: `Bearer ${t}` } }); } catch { throw new Traba('red', SIN_RED); }
    if (r.ok) return r; if (r.status === 401 && !vez) { await soltarLlave(t); continue; }
    const m = (await r.text().catch(() => '')).match(/"reason":\s*"(\w+)"/)?.[1] || '';
    if (/storageQuota/i.test(m)) throw new Traba('lleno', 'Tu Google Drive está lleno. Libera espacio y toca «Poner al día».');
    if (r.status === 401 || /insufficient|authError/i.test(m)) throw new Traba('permiso', VENCIDO);
    throw new Traba(r.status >= 500 || r.status === 429 || /rateLimit/i.test(m) ? 'red' : 'error', 'Google Drive no respondió bien. Se intentará de nuevo más tarde.');
  }
}
const pasar = async (datos, por) => new Uint8Array(await new Response(new Blob([datos]).stream().pipeThrough(por)).arrayBuffer());
const apretar = async (texto) => (window.CompressionStream ? pasar(texto, new CompressionStream('gzip')) : new TextEncoder().encode(texto));
const estirar = async (b) => new TextDecoder().decode(b[0] === 0x1f && b[1] === 0x8b ? await pasar(b, new DecompressionStream('gzip')) : b);
const sello = (t) => `${t.length}:${huella(t)}`;
const drive = {
  ids: [],
  async listar() { const { files = [] } = await (await google(`${API}/files?spaces=appDataFolder&orderBy=createdTime&pageSize=50&fields=files(id,name,size,md5Checksum)`)).json(); const l = files.filter((f) => f.name === ARCHIVO); this.ids = l.map((f) => f.id); return l; },
  async leer(marca) {
    const l = await this.listar(); const nueva = l.map((f) => `${f.id}:${f.md5Checksum}`).join(); if (marca && marca === nueva) return { igual: true };
    const textos = []; for (const f of l) if (+f.size) { const b = new Uint8Array(await (await google(`${API}/files/${f.id}?alt=media`)).arrayBuffer()); const t = await estirar(b).catch(() => 'dañado'); if (t.trim()) textos.push(t); } return { textos, marca: nueva };
  },
  async escribir(texto) {
    let [id] = this.ids; if (!id) id = (await (await google(`${API}/files?fields=id`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: ARCHIVO, parents: ['appDataFolder'] }) })).json()).id;
    const f = await (await google(`${SUBIR}/${id}?uploadType=media&fields=id,md5Checksum`, { method: 'PATCH', headers: { 'Content-Type': 'application/octet-stream' }, body: await apretar(texto) })).json();
    // Dos equipos nuevos a la vez pueden haber creado cada uno el suyo: ya se juntaron en este.
    for (const x of this.ids.slice(1)) await google(`${API}/files/${x}`, { method: 'DELETE' }).catch(() => {}); this.ids = [id]; return `${f.id}:${f.md5Checksum}`;
  },
  async borrar() { await this.listar(); for (const x of this.ids) await google(`${API}/files/${x}`, { method: 'DELETE' }); const t = await llaveGoogle(); await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', body: new URLSearchParams({ token: t }) }).catch(() => {}); },
};
const manija = () => db.leer('varios', 'archivo');
const archivo = {
  async leer(marca) {
    let texto; if (ES_ANDROID) texto = (await pideNativo('archivo', 'leer')).texto;
    else { const m = await manija(); if (!m || await m.queryPermission({ mode: 'readwrite' }) !== 'granted') throw new Traba('permiso', 'El navegador pide tu permiso otra vez para abrir el archivo.'); try { texto = await (await m.getFile()).text(); } catch { throw new Traba('error', 'El archivo ya no está donde lo dejaste. Desconéctalo y escoge otro.'); } }
    const nueva = sello(texto); return marca === nueva ? { igual: true } : { textos: texto.trim() ? [texto] : [], marca: nueva };
  },
  async escribir(texto) { if (ES_ANDROID) await pideNativo('archivo', 'escribir', texto); else { const w = await (await manija()).createWritable(); await w.write(texto); await w.close(); } return sello(texto); },
  async borrar() { if (ES_ANDROID) await pideNativo('archivo', 'borrar'); else await (await manija())?.remove?.(); },
};
const SITIOS = { drive, archivo };

// ---- El motor ----
/** Una copia hecha a mano (formato 1) también sirve para empezar. */
function abrirTexto(t) {
  let p; try { p = JSON.parse(t); if (p?.app === 'Like Music' && p.formato === 1 && Array.isArray(p.escuchas)) p = empacar({ escuchas: p.escuchas.filter((e) => typeof e?.id === 'string' && Number.isFinite(e.t) && typeof e.ti === 'string'), reg: registrar(null, aplanar(p.ajustes || {}, p.letras), new Set(), [], 1), duelos: unirDuelos({}, p.ajustes?.duelos), trivia: p.ajustes?.trivia }); return { p, x: desempacar(p) }; } catch (e) { throw e.message === 'copia nueva' ? new Traba('vieja', 'Esa copia la guardó una versión más nueva de Like Music. Actualiza la app en este equipo.') : new Traba('daño', 'La copia guardada no se pudo leer. No la tocamos, y lo de este equipo sigue completo.'); }
}
/** De paquete a copia corriente, para «Abrir copia». */
export function copiaDePaquete(p) { const x = desempacar(p); const { letras, ...a } = desplegar(x.reg); return { escuchas: x.escuchas, letras, ajustes: { ...a, duelos: x.duelos, trivia: x.trivia, apps: Object.fromEntries(Object.entries(x.apps).map(([k, n]) => [k, { n }])) } }; }
const resumenTrivia = () => { const t = S.ajustes.trivia; return t?.n ? { n: t.n, bien: t.bien, nivel: t.nivel, mejor: t.mejor, malas: [...t.malas].sort(), dias: Object.fromEntries(Object.entries(t.dias).sort(([a], [b]) => (a < b ? -1 : 1))) } : null; };
let propio = false; let sucio = false; let relojCuenta = 0; let corriendo = null;
const sinAviso = (f) => { propio = true; try { return f(); } finally { propio = false; } };
async function unaVuelta() {
  const sitio = SITIOS[C.tipo]; const m = (await db.leer('varios', 'nube')) || { reg: null, ids: [], marca: '', firma: '' }; const letras = await cargarLetras();
  const r = await sitio.leer(m.marca); const copias = (r.textos || []).map(abrirTexto);
  // De aquí a aplicar los ajustes no se espera a nadie: lo que la persona toque después entra en la vuelta siguiente.
  sucio = false; const ahora = Date.now(); const ids = new Set(S.escuchas.map((e) => e.id)); const a = S.ajustes; let reg = registrar(m.reg, aplanar(a, letras, m.reg || {}), ids, m.ids, ahora); const equipos = { ...C.equipos };
  let entran = 0;
  if (copias.length) {
    for (const { x } of copias) { reg = unirReg(reg, x.reg); a.duelos = unirDuelos(a.duelos, x.duelos); unirTrivia(x.trivia); for (const [k, n] of Object.entries(x.apps)) a.apps[k] ||= { n: String(n) }; for (const [k, y] of Object.entries(x.equipos)) if (Array.isArray(y) && !(equipos[k]?.[1] >= y[1])) equipos[k] = [String(y[0]), +y[1] || 0]; }
    const { letras: todas, ...resto } = desplegar(reg); Object.assign(a, resto); const quitada = (id) => reg[`e:${id}`] && reg[`e:${id}`][1] === undefined;
    const fuera = S.escuchas.filter((e) => quitada(e.id)).map((e) => e.id); if (fuera.length) S.escuchas = S.escuchas.filter((e) => !quitada(e.id)); invalidar();
    await Promise.all([sinAviso(guardarAjustes), reponerLetras(todas), fuera.length && db.borrar('escuchas', fuera)]);
    const llegan = new Map(); for (const { x } of copias) for (const e of x.escuchas) if (!ids.has(e.id) && !quitada(e.id)) llegan.set(e.id, e);
    const s = await agregarEscuchas([...llegan.values()]); entran = s.entran; const relevo = new Map();
    for (const [nueva, primera] of s.gemelas) { const vieja = relevo.get(primera.id) || primera; const queda = mejorGemela(nueva, vieja); const sobra = queda === nueva ? vieja : nueva; reg[`e:${sobra.id}`] = [ahora]; if (queda !== nueva) continue; relevo.set(primera.id, nueva); S.escuchas = S.escuchas.filter((e) => e.id !== vieja.id).concat(nueva).sort((x, y) => x.t - y.t); await db.borrar('escuchas', vieja.id); await db.guardar('escuchas', nueva); invalidar(); }
  }
  const p = empacar({ escuchas: S.escuchas, reg, duelos: a.duelos, trivia: resumenTrivia(), apps: Object.fromEntries(Object.entries(a.apps).filter(([, x]) => x.n).map(([k, x]) => [k, x.n])), equipos }); const firma = sello(firmaDe(p));
  const nota = { reg, ids: S.escuchas.map((e) => e.id), marca: r.igual ? m.marca : r.marca, firma: r.igual ? m.firma : copias.length === 1 ? sello(firmaDe(copias[0].p)) : '' }; await db.guardar('varios', nota, 'nube');
  if (firma !== nota.firma) { equipos[C.equipo] = [C.nombre, ahora]; p.equipos = equipos; nota.marca = await sitio.escribir(JSON.stringify(p)); nota.firma = firma; await db.guardar('varios', nota, 'nube'); }
  if (C) { C.cuando = Date.now(); C.equipos = equipos; await db.guardar('varios', C, 'cuenta'); } return entran;
}
/** @returns {Promise<number|null>} cuántas escuchas llegaron, o null si no se pudo */
export function ponerAlDia() {
  if (!C || S.ajustes.ejemplo) return Promise.resolve(null); clearTimeout(relojCuenta);
  return corriendo ||= (async () => {
    N.estado = 'va'; P.pintar(true); let n = null;
    try { n = navigator.locks ? await navigator.locks.request('lm-cuenta', unaVuelta) : await unaVuelta(); N.estado = 'quieto'; N.texto = ''; } catch (e) { N.estado = e.tipo || 'error'; N.texto = e instanceof Traba ? e.message : 'No se pudo guardar la copia. Lo de este equipo sigue completo.'; if (!e.tipo) console.error(e); sucio = true; }
    corriendo = null; if (sucio && ['quieto', 'red'].includes(N.estado)) programar(N.estado === 'red' ? RATO : 45000); P.pintar(!n); return n;
  })();
}
function programar(ms) { clearTimeout(relojCuenta); relojCuenta = setTimeout(ponerAlDia, ms); }
async function empezar(tipo, extra = {}) {
  if (S.ajustes.ejemplo) await quitarEjemplo(); const vacia = !S.escuchas.length;
  C = { tipo, equipo: crypto.randomUUID().slice(0, 8), nombre: ES_ANDROID ? (window.LM_TABLETA ? 'Tablet' : 'Celular Android') : /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone o iPad' : /Android/.test(navigator.userAgent) ? 'Navegador del celular' : 'Computador', cuando: 0, equipos: {}, ...extra };
  await db.borrar('varios', 'nube'); await db.guardar('varios', C, 'cuenta'); S.ajustes.visto = 1; await guardarAjustes(); const n = await ponerAlDia();
  if (n === null) return P.avisar(N.texto || 'No se pudo conectar.'); if (n && vacia) { S.ajustes.periodo = 'todo'; await sinAviso(guardarAjustes); }
  if (tipo === 'drive') google(`${API}/about?fields=user(emailAddress)`).then((r) => r.json()).then(async (x) => { if (!C) return; C.correo = x.user?.emailAddress || ''; await db.guardar('varios', C, 'cuenta'); P.pintar(true); }).catch(() => {});
  P.avisar(n ? `Listo: ${n === 1 ? 'llegó' : 'llegaron'} ${plural(n, 'escucha', 'escuchas')} de tu copia.` : 'Listo. Tu copia se mantiene sola.');
}
export async function desconectar() {
  if (!C) return; await corriendo; const { tipo } = C; C = null; clearTimeout(relojCuenta); sucio = false; N.estado = 'quieto'; await db.borrar('varios', ['cuenta', 'nube', 'archivo']); sessionStorage.removeItem('lm-cuenta'); if (ES_ANDROID && tipo === 'archivo') await pideNativo('archivo', 'olvidar').catch(() => {});
}
export async function iniciarCuenta(partes, regreso) {
  P = partes; C = (await db.leer('varios', 'cuenta').catch(() => null)) || null;
  ENGANCHE.cambio = () => { if (propio || !C) return; sucio = true; if (!['permiso', 'vieja', 'daño'].includes(N.estado)) programar(45000); };
  document.addEventListener('visibilitychange', () => { if (!C) return; if (document.hidden ? sucio && N.estado === 'quieto' : Date.now() - C.cuando > RATO) ponerAlDia(); });
  if (regreso === 'negado') P.avisar('No se conectó. Para guardar tu copia hace falta marcar el permiso de Google Drive.'); else if (regreso === 'listo' && C?.tipo !== 'drive') return empezar('drive');
  if (C) return ponerAlDia();
}

// ---- Pantalla ----
const hayGoogle = () => !!CLIENTE_WEB && (ES_ANDROID || location.protocol === 'https:' || location.hostname === 'localhost') && !window.LM_ENLACE;
const hayArchivo = () => ES_ANDROID || (!!window.showOpenFilePicker && !window.LM_ENLACE);
const donde = () => (C.tipo === 'drive' ? `tu Google Drive${C.correo ? `, ${esc(C.correo)}` : ''}` : `el archivo ${esc(C.archivo || ARCHIVO)}`);
const estadoCuenta = () => (N.estado === 'va' ? 'Poniendo al día…' : N.estado !== 'quieto' ? N.texto : C.cuando ? `Al día. Última vez: ${haceCuanto(C.cuando)}.` : 'Falta la primera copia.');
export const resumenCuenta = () => (C ? `Tu copia va en ${donde()}. ${esc(estadoCuenta())}` : hayGoogle() || hayArchivo() ? 'Guarda tu historia en un lugar tuyo y ábrela en otro equipo. Se mantiene al día sola.' : 'Un archivo con tus escuchas, listas y ajustes. Sirve de respaldo y para pasar tu cuenta a otro equipo: al abrirlo se suma, sin repetir.');
/** En Inicio solo se avisa si la copia lleva días quieta. */
export const avisoCuenta = () => (C && C.cuando && Date.now() - C.cuando > 3 * 864e5 && N.estado !== 'va' ? `<p class="prueba">Tu copia lleva ${num((Date.now() - C.cuando) / 864e5)} días sin ponerse al día. ${boton('cuenta-ya', 'Poner al día')}</p>` : '');
const aMano = () => `<section class="bloque"><h2>Copia a mano</h2><p>Un archivo que guardas y abres cuando quieras. Al abrirlo se suma a lo que haya, sin repetir.</p><p class="acciones">${boton('exportar', 'Guardar copia')}${boton('nombres', 'Llevarte los nombres')}${boton('elegir-historial', 'Abrir copia')}</p><p id="avance-importe" class="nota" aria-live="polite">${esc(S.importe || '')}</p></section>`;
export function vCuenta() {
  const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Tu cuenta</h1></header>${vTarjetaY(S.ajustes.yo)}`;
  if (!C) return `${cab}<p class="entrada">Tus escuchas, listas, letras y recuerdos, guardados en un lugar tuyo. Like Music no tiene servidor: nadie más los ve.</p>
  ${hayGoogle() ? `<section class="bloque"><h2>Con tu cuenta de Google</h2><p>Queda en una carpeta oculta de tu Drive que solo abre Like Music. No puede ver tus otros archivos.</p>${boton('cuenta-google', 'Conectar con Google', { clase: 'principal' })}</section>` : ''}
  ${hayArchivo() ? `<section class="bloque"><h2>En un archivo tuyo</h2><p>${ES_ANDROID ? 'Escoge dónde: tu Google Drive, OneDrive, Dropbox o el mismo celular.' : 'Si lo guardas en la carpeta de Drive, OneDrive o Dropbox de tu computador, también llega a tus otros equipos.'} Like Music lo mantiene al día.</p><p class="acciones">${boton('cuenta-crear', 'Crear el archivo', { clase: hayGoogle() ? '' : 'principal' })}${boton('cuenta-abrir', 'Ya tengo uno')}</p></section>` : ''}${aMano()}`;
  const otros = Object.entries(C.equipos || {}).filter(([id]) => id !== C.equipo).sort((x, y) => y[1][1] - x[1][1]);
  return `${cab}<section class="bloque"><h2>${N.estado === 'quieto' || N.estado === 'va' ? 'Tu copia se mantiene sola' : 'Tu copia necesita algo'}</h2><p>Va en ${donde()}.</p><p role="status">${esc(estadoCuenta())}</p>
  <p class="acciones">${N.estado === 'daño' ? boton('cuenta-reemplazar', 'Reemplazarla con lo de este equipo', { clase: 'principal' }) : boton('cuenta-ya', 'Poner al día', { clase: 'principal' })}${boton('cuenta-salir', 'Desconectar', { clase: 'leve' })}</p></section>
  ${otros.length ? `<section class="bloque"><h2>Tus otros equipos</h2><ul class="lista simple">${otros.map(([, [n, t]]) => `<li class="fila"><span class="txt"><strong>${esc(n)}</strong><small>Guardó ${haceCuanto(t)}</small></span></li>`).join('')}</ul></section>` : ''}
  ${aMano()}<section><h2>Borrar la copia</h2><p>Quita la copia de ${C.tipo === 'drive' ? 'tu Drive' : 'ese archivo'} y desconecta este equipo. Lo que tienes aquí se queda.</p>${boton('cuenta-borrar', 'Borrar la copia', { clase: 'leve peligro' })}</section>`;
}
const TIPO_ARCHIVO = [{ description: 'Copia de Like Music', accept: { 'application/json': ['.json'] } }];
async function escogerArchivo(nuevo) {
  if (ES_ANDROID) { const e = await pideNativo('archivo', nuevo ? 'crear' : 'abrir'); return empezar('archivo', { archivo: e.nombre }); }
  let m; try { m = nuevo ? await showSaveFilePicker({ suggestedName: ARCHIVO, types: TIPO_ARCHIVO }) : (await showOpenFilePicker({ types: TIPO_ARCHIVO }))[0]; if (await m.requestPermission({ mode: 'readwrite' }) !== 'granted') return; } catch { return; }
  await db.guardar('varios', m, 'archivo'); return empezar('archivo', { archivo: m.name });
}
const conAviso = (f) => async (d) => { try { await f(d); } catch (e) { if (!(e instanceof Traba)) throw e; P.avisar(e.message); } P.pintar(); };
export const ACCIONES_CUENTA = {
  'cuenta-google': conAviso(async () => { if (!ES_ANDROID) return irAGoogle(); await llaveGoogle(true); await empezar('drive'); }),
  'cuenta-crear': conAviso(() => escogerArchivo(true)), 'cuenta-abrir': conAviso(() => escogerArchivo(false)),
  'cuenta-ya': conAviso(async () => {
    if (C.tipo === 'drive') { if (ES_ANDROID) await llaveGoogle(true); else if (!(guardado().vence > Date.now() + 60000)) return irAGoogle(C.correo); } else if (!ES_ANDROID) await (await manija())?.requestPermission?.({ mode: 'readwrite' });
    const n = await ponerAlDia(); P.avisar(n === null ? N.texto || 'No se pudo.' : n ? `${n === 1 ? 'Llegó' : 'Llegaron'} ${plural(n, 'escucha', 'escuchas')} de tus otros equipos.` : 'Todo está al día.');
  }),
  'cuenta-salir': () => P.abrirHoja('¿Desconectar este equipo?', `<p>Lo que tienes aquí se queda, y la copia también. Solo dejan de juntarse.</p><p class="acciones">${boton('cuenta-salir-si', 'Desconectar', { clase: 'principal' })}${boton('cerrar-hoja', 'Dejarlo así', { clase: 'leve' })}</p>`),
  'cuenta-salir-si': conAviso(async () => { P.cerrarHoja(); await desconectar(); P.avisar('Este equipo ya no está conectado.'); }),
  'cuenta-borrar': () => P.abrirHoja('¿Borrar la copia?', `<p>Se borra para todos tus equipos. Cada uno conserva lo que ya tenía.</p><p class="acciones">${boton('cuenta-borrar-si', 'Borrar la copia', { clase: 'peligro' })}${boton('cerrar-hoja', 'Dejarla', { clase: 'leve' })}</p>`),
  'cuenta-borrar-si': conAviso(async () => { P.cerrarHoja(); await corriendo; await SITIOS[C.tipo].borrar(); await desconectar(); P.avisar('Copia borrada.'); }),
  'cuenta-reemplazar': conAviso(async () => { await SITIOS[C.tipo].escribir(''); await db.borrar('varios', 'nube'); await ponerAlDia(); }),
};
