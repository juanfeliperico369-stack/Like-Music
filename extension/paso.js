// El puente entre la página de música y la extensión.
addEventListener('message', (e) => { const x = e.source === window && e.origin === location.origin && e.data?.lmOye; if (x) try { chrome.runtime.sendMessage({ oye: x, sitio: location.hostname }).catch(() => {}); } catch { /* la extensión se actualizó: hay que recargar la página */ } });
chrome.runtime.onMessage.addListener((m) => { if (m.orden) postMessage({ lmOrden: m }, location.origin); });
addEventListener('pagehide', () => { try { chrome.runtime.sendMessage({ oye: { nada: true }, sitio: location.hostname }).catch(() => {}); } catch { /* nada */ } });
