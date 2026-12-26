// Lleva la cuenta de cada pestaña. El navegador puede apagar este archivo en cualquier momento, así que todo queda guardado a cada paso.
importar();
function importar() { if (typeof importScripts === 'function') importScripts('cuenta.js'); }
const casas = new Set(); let turno = Promise.resolve(); const enFila = (f) => (turno = turno.then(f, f).catch(() => {}));
const estado = async () => (await chrome.storage.session.get('p')).p || {};
const guardar = (p) => chrome.storage.session.set({ p });
const contadas = async () => (await chrome.storage.local.get('l')).l || [];
const avisar = (m) => { for (const c of casas) try { c.postMessage(m); } catch { casas.delete(c); } };
const suena = (p) => Object.entries(p).map(([id, x]) => ({ ...x.ve, sitio: x.sitio, pestana: +id }));
async function entrar(id, sitio, ve) {
  const p = await estado(); const r = globalThis.LMCuenta.paso(p[id], ve.nada ? null : ve, sitio, Date.now()); if (r.x) p[id] = r.x; else delete p[id]; await guardar(p);
  if (r.lista) { const l = await contadas(); l.push(r.lista); await chrome.storage.local.set({ l: l.slice(-5000) }); avisar({ escuchas: [r.lista] }); } avisar({ suena: suena(p) });
}
chrome.runtime.onMessage.addListener((m, de) => { if (m.oye && de.tab) enFila(() => entrar(de.tab.id, m.sitio, m.oye)); });
chrome.tabs.onRemoved.addListener((id) => enFila(() => entrar(id, '', { nada: true })));
chrome.runtime.onConnect.addListener((c) => {
  casas.add(c); c.onDisconnect.addListener(() => casas.delete(c)); const saludar = () => enFila(async () => { c.postMessage({ suena: suena(await estado()), escuchas: await contadas() }); }); saludar();
  c.onMessage.addListener((m) => { if (m.hola) saludar(); if (Array.isArray(m.guardadas)) enFila(async () => { const ya = new Set(m.guardadas); await chrome.storage.local.set({ l: (await contadas()).filter((x) => !ya.has(x.id)) }); }); if (m.orden === 'mostrar' && Number.isInteger(m.pestana)) chrome.tabs.update(m.pestana, { active: true }).then((t) => chrome.windows?.update(t.windowId, { focused: true })).catch(() => {}); else if (m.orden && Number.isInteger(m.pestana)) chrome.tabs.sendMessage(m.pestana, { orden: m.orden, ms: m.ms }).catch(() => {}); });
});
