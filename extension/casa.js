// En la página de Like Music: entrega lo contado y recibe las órdenes. Lo que está guardado se borra solo cuando la app dice que ya lo tiene.
let puerto = null;
const abrir = () => { try { puerto = chrome.runtime.connect({ name: 'casa' }); } catch { return; } puerto.onMessage.addListener((m) => postMessage({ lm: 'extension', version: chrome.runtime.getManifest().version, ...m }, location.origin)); puerto.onDisconnect.addListener(() => { puerto = null; if (chrome.runtime?.id) setTimeout(abrir, 500); }); };
addEventListener('message', (e) => { const d = e.source === window && e.origin === location.origin && e.data?.lm === 'pagina' ? e.data : null; if (!d) return; if (!puerto) abrir(); puerto?.postMessage(d); });
abrir();
