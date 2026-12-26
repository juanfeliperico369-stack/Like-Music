// Dentro de la página de música. Mira lo que ella misma le entrega al navegador para las teclas del teclado (Media Session) y al reproductor de audio. No lee nada más.
(() => {
  const medios = new Set(); const manos = {}; let puesto = null;
  // Algunas páginas suenan con un reproductor que nunca ponen en la pantalla: se anota cuando arranca.
  const toca = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function (...a) { medios.add(this); return toca.apply(this, a); };
  const MS = window.MediaSession?.prototype;
  if (MS) {
    const poner = MS.setActionHandler; MS.setActionHandler = function (q, f) { manos[q] = f; return poner.call(this, q, f); };
    const donde = MS.setPositionState; if (donde) MS.setPositionState = function (e) { puesto = e?.duration ? { dur: e.duration * 1000, pos: (e.position || 0) * 1000, vel: e.playbackRate || 1, t: performance.now() } : null; return donde.apply(this, e === undefined ? [] : [e]); };
  }
  const vivo = () => { const l = [...new Set([...medios, ...document.querySelectorAll('video,audio')])].filter((m) => m.currentSrc || m.srcObject || m.readyState > 0); for (const m of medios) if (!l.includes(m)) medios.delete(m); return l.find((m) => !m.paused && !m.ended && !m.muted) || l.find((m) => !m.paused && !m.ended) || l[0] || null; };
  let antes = '';
  const mirar = () => {
    const m = vivo(); const d = navigator.mediaSession?.metadata; if (!d?.title) { if (antes) { antes = ''; postMessage({ lmOye: { nada: true } }, location.origin); } return; }
    const va = m ? !m.paused && !m.ended : navigator.mediaSession.playbackState === 'playing'; const finita = m && Number.isFinite(m.duration) && m.duration > 0; const lugar = puesto ? { pos: puesto.pos + (va ? (performance.now() - puesto.t) * puesto.vel : 0), dur: puesto.dur } : finita ? { pos: m.currentTime * 1000, dur: m.duration * 1000 } : { pos: 0, dur: 0 };
    // Un anuncio no es una canción: YouTube lo dice en su reproductor.
    const anuncio = !!document.querySelector('.html5-video-player.ad-showing'); const x = { ti: d.title, ar: d.artist || '', al: d.album || '', va: va && !anuncio, pos: Math.min(lugar.pos, lugar.dur || lugar.pos), dur: lugar.dur, vel: m?.playbackRate || 1 }; antes = x.ti; postMessage({ lmOye: x }, location.origin);
  };
  setInterval(mirar, 1000); for (const e of ['play', 'pause', 'seeked', 'ended']) document.addEventListener(e, () => setTimeout(mirar, 60), true);
  addEventListener('message', (e) => {
    const o = e.source === window && e.origin === location.origin && e.data?.lmOrden; if (!o) return; const m = vivo(); if (o.orden === 'volumen') { if (m) { if (o.v < 1) { m.lmVol ??= m.volume; m.volume = m.lmVol * o.v; } else if (m.lmVol != null) { m.volume = m.lmVol; m.lmVol = null; } } return; } const va = m && !m.paused; const que = { alternar: va ? 'pause' : 'play', pausar: 'pause', seguir: 'play', siguiente: 'nexttrack', anterior: 'previoustrack', buscar: 'seekto' }[o.orden]; if (!que || (o.orden === 'pausar' && m && !va)) return;
    try { if (manos[que]) manos[que]({ action: que, ...(que === 'seekto' ? { seekTime: (o.ms || 0) / 1000 } : {}) }); else if (que === 'pause') m?.pause(); else if (que === 'play') m?.play(); else if (que === 'seekto' && m) m.currentTime = (o.ms || 0) / 1000; } catch { /* la página no quiso */ } setTimeout(mirar, 120);
  });
})();
