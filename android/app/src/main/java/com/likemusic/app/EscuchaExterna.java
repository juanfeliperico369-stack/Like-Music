package com.likemusic.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSession;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * El oído: mira los controles multimedia de las otras apps y mide cuánto suena cada canción.
 * Android exige el acceso a notificaciones para esto, pero aquí no se lee ninguna notificación.
 */
public final class EscuchaExterna extends NotificationListenerService {
    private static EscuchaExterna viva;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Map<MediaSession.Token, Seguidor> seguidores = new HashMap<>();
    private MediaSessionManager sesiones;
    private final MediaSessionManager.OnActiveSessionsChangedListener alCambiar = this::actualizar;

    static ComponentName nombre(Context c) { return new ComponentName(c, EscuchaExterna.class); }

    static boolean permitida(Context c) {
        String s = Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
        if (s == null) return false;
        for (String x : s.split(":")) if (nombre(c).equals(ComponentName.unflattenFromString(x))) return true;
        return false;
    }

    @Override public void onListenerConnected() {
        viva = this;
        sesiones = (MediaSessionManager) getSystemService(MEDIA_SESSION_SERVICE);
        try {
            sesiones.removeOnActiveSessionsChangedListener(alCambiar);
            sesiones.addOnActiveSessionsChangedListener(alCambiar, nombre(this), ui);
            actualizar(sesiones.getActiveSessions(nombre(this)));
        } catch (SecurityException e) { /* el permiso se quitó justo ahora */ }
    }

    @Override public void onListenerDisconnected() { soltar(); requestRebind(nombre(this)); }
    @Override public void onDestroy() { soltar(); super.onDestroy(); }

    private void soltar() {
        if (viva == this) viva = null;
        if (sesiones != null) sesiones.removeOnActiveSessionsChangedListener(alCambiar);
        ui.post(() -> { for (Seguidor s : seguidores.values()) s.terminar(); seguidores.clear(); });
    }

    private void actualizar(List<MediaController> lista) {
        Set<MediaSession.Token> activas = new HashSet<>();
        if (lista != null) for (MediaController c : lista) {
            if (getPackageName().equals(c.getPackageName())) continue;
            activas.add(c.getSessionToken());
            if (!seguidores.containsKey(c.getSessionToken())) seguidores.put(c.getSessionToken(), new Seguidor(c));
        }
        seguidores.entrySet().removeIf(e -> { if (activas.contains(e.getKey())) return false; e.getValue().terminar(); return true; });
        contar();
    }

    private Seguidor principal() {
        Seguidor r = null;
        for (Seguidor s : seguidores.values()) if (s.ti != null && (r == null || (s.suena() && !r.suena()))) r = s;
        return r;
    }

    private void contar() {
        Seguidor s = principal();
        try {
            JSONObject o = new JSONObject();
            if (s != null) o.put("app", s.c.getPackageName()).put("nombre", s.app).put("ti", s.ti).put("ar", s.ar).put("al", s.al).put("sonando", s.suena()).put("dur", s.dur);
            JSONArray l = new JSONArray(); for (Seguidor x : seguidores.values()) if (x.ti != null) l.put(new JSONObject().put("app", x.c.getPackageName()).put("nombre", x.app).put("ti", x.ti).put("ar", x.ar).put("al", x.al).put("sonando", x.suena()).put("pos", x.posicion()).put("vel", x.c.getPlaybackState() == null ? 1 : x.c.getPlaybackState().getPlaybackSpeed()).put("dur", x.dur).put("mueve", x.mueve()).put("pide", x.pide()).put("cola", x.cola()));
            MainActivity.emitir("externa", o.put("todas", l)); vigilarFila();
            Sonido.de(this).suenaAjena(s != null && s.suena() ? new Sonido.Suena(Retrato.clave(s.ar) + "|" + Retrato.clave(s.ti), s.ar, "", false, false, false) : null);
            if (s != null) { MediaMetadata m = s.c.getMetadata(); Widget.externa(this, s.c.getPackageName(), s.app, s.ti, s.ar, s.suena(), m == null ? null : arteDe(m)); } else Widget.externa(this, "", "", "", "", false, null);
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    static void avisarPantalla() { if (viva != null) viva.ui.post(viva::contar); }

    /** La carátula que la otra app está mostrando. */
    static Bitmap arte(String app) {
        EscuchaExterna v = viva; if (v == null) return null;
        for (Seguidor s : new ArrayList<>(v.seguidores.values())) if (s.c.getPackageName().equals(app)) { MediaMetadata m = s.c.getMetadata(); if (m == null) continue; Bitmap b = arteDe(m); if (b != null) return b; }
        return null;
    }
    private static Bitmap arteDe(MediaMetadata m) { for (String k : new String[]{MediaMetadata.METADATA_KEY_ALBUM_ART, MediaMetadata.METADATA_KEY_ART, MediaMetadata.METADATA_KEY_DISPLAY_ICON}) { Bitmap b = m.getBitmap(k); if (b != null) return b; } return null; }

    /** Apagar la otra app después de un rato, cuando aquí no suena nada. */
    static long dormir; private static final Handler reloj = new Handler(Looper.getMainLooper()); private static final Runnable callar = () -> { dormir = 0; callar(); };
    static void dormir(long min) { reloj.removeCallbacks(callar); dormir = min > 0 ? System.currentTimeMillis() + min * 60000 : 0; if (min > 0) reloj.postDelayed(callar, min * 60000); }
    static void callar() { if (viva != null) for (Seguidor s : new ArrayList<>(viva.seguidores.values())) if (s.suena()) s.c.getTransportControls().pause(); }

    // ---- La fila: lo que la persona quiere oír después, en la app que ya está sonando y sin abrirla ----
    private static JSONArray fila = new JSONArray(); private String pedida = "", antesDe = "";
    private final Runnable alFinal = () -> { Seguidor s = principal(); if (s == null || !s.suena() || s.dur <= 0 || fila.length() == 0) return; if (s.dur - s.posicion() > 1600) vigilarFila(); else pasarFila(s); };
    /** Pide la siguiente un instante antes del final: así la otra app no alcanza a poner la suya. */
    private void vigilarFila() {
        ui.removeCallbacks(alFinal); Seguidor s = principal(); if (s == null || !s.suena() || s.dur <= 0 || fila.length() == 0 || !s.pide()) return;
        ui.postDelayed(alFinal, Math.max(200, s.dur - s.posicion() - 900));
    }
    private void pasarFila(Seguidor s) { JSONObject x = fila.optJSONObject(0); if (x == null) return; fila.remove(0); poner(s, x); try { MainActivity.emitir("fila", new JSONObject().put("va", x.optString("u")).put("quedan", fila.length())); } catch (JSONException e) { throw new IllegalStateException(e); } }
    private void poner(Seguidor s, JSONObject x) {
        String ti = x.optString("ti"), ar = x.optString("ar"); android.os.Bundle b = new android.os.Bundle(); b.putString("android.intent.extra.focus", "vnd.android.cursor.item/audio"); b.putString("android.intent.extra.title", ti); if (!ar.isEmpty()) b.putString("android.intent.extra.artist", ar);
        pedida = ti; antesDe = String.valueOf(s.ti); s.c.getTransportControls().playFromSearch((ti + " " + ar).trim(), b);
        ui.postDelayed(() -> { if (!pedida.equals(ti)) return; pedida = ""; if (antesDe.equals(String.valueOf(s.ti)) && !Retrato.clave(antesDe).equals(Retrato.clave(ti))) try { MainActivity.emitir("fila", new JSONObject().put("falla", s.app).put("va", x.optString("u"))); } catch (JSONException e) { throw new IllegalStateException(e); } }, 6000);
    }

    static void mandar(JSONObject o) {
        if (o.optString("o").equals("ext-contar")) { avisarPantalla(); return; }
        if (o.optString("o").equals("ext-fila")) { fila = o.optJSONArray("l") == null ? new JSONArray() : o.optJSONArray("l"); if (viva != null) viva.ui.post(viva::vigilarFila); return; }
        String orden = o.optString("o"), app = o.optString("app"); Seguidor s = viva == null ? null : viva.principal();
        if (viva != null && !app.isEmpty()) for (Seguidor x : viva.seguidores.values()) if (x.ti != null && x.c.getPackageName().equals(app)) { s = x; if (x.suena()) break; }
        if (s == null) return;
        MediaController.TransportControls t = s.c.getTransportControls();
        switch (orden) {
            case "ext-alternar": if (s.suena()) t.pause(); else t.play(); break;
            case "ext-pausar": t.pause(); break;
            case "ext-seguir": t.play(); break;
            case "ext-siguiente": if (fila.length() > 0 && s.pide()) viva.pasarFila(s); else t.skipToNext(); break;
            case "ext-poner": viva.poner(s, o); break;
            case "ext-ir": t.skipToQueueItem(o.optLong("id")); break;
            case "ext-anterior": t.skipToPrevious(); break;
            case "ext-buscar": t.seekTo(o.optLong("ms")); break;
            default:
        }
    }

    private final class Seguidor extends MediaController.Callback {
        final MediaController c; final String app;
        String ti, ar = "", al = ""; long dur;
        private long inicio, acumulado, desde, ultima;

        Seguidor(MediaController c) {
            this.c = c; app = etiqueta(c.getPackageName());
            c.registerCallback(this, ui);
            onMetadataChanged(c.getMetadata()); onPlaybackStateChanged(c.getPlaybackState());
        }

        boolean suena() { return desde > 0; }
        long posicion() { PlaybackState p = c.getPlaybackState(); if (p == null || p.getPosition() < 0) return 0; long t = p.getPosition(); return suena() && p.getLastPositionUpdateTime() > 0 ? t + (long) ((SystemClock.elapsedRealtime() - p.getLastPositionUpdateTime()) * p.getPlaybackSpeed()) : t; }
        boolean mueve() { PlaybackState p = c.getPlaybackState(); return p != null && (p.getActions() & PlaybackState.ACTION_SEEK_TO) != 0; }

        /** ¿Deja escoger una canción desde afuera, con sus propios controles? */
        boolean pide() { PlaybackState p = c.getPlaybackState(); return p != null && (p.getActions() & PlaybackState.ACTION_PLAY_FROM_SEARCH) != 0; }
        /** La cola que la app muestra, si la muestra: lo que sigue después de lo que suena. */
        JSONArray cola() throws JSONException {
            JSONArray r = new JSONArray(); List<MediaSession.QueueItem> q = c.getQueue(); PlaybackState p = c.getPlaybackState(); if (q == null || p == null) return r; long va = p.getActiveQueueItemId(); int i = 0; for (int j = 0; j < q.size(); j++) if (q.get(j).getQueueId() == va) i = j + 1;
            for (int j = i; j < q.size() && r.length() < 20; j++) { android.media.MediaDescription d = q.get(j).getDescription(); if (d.getTitle() != null) r.put(new JSONObject().put("id", q.get(j).getQueueId()).put("ti", d.getTitle().toString()).put("ar", d.getSubtitle() == null ? "" : d.getSubtitle().toString())); } return r;
        }
        @Override public void onQueueChanged(List<MediaSession.QueueItem> q) { contar(); }

        private String etiqueta(String p) {
            try { PackageManager m = getPackageManager(); return m.getApplicationLabel(m.getApplicationInfo(p, 0)).toString(); } catch (PackageManager.NameNotFoundException e) { return p; }
        }
        private String primero(MediaMetadata m, String... claves) {
            for (String k : claves) { CharSequence s = m.getText(k); if (s != null && s.toString().trim().length() > 0) return s.toString().trim(); }
            return "";
        }

        @Override public void onMetadataChanged(MediaMetadata m) {
            if (m == null) return;
            boolean anuncio = m.getLong("android.media.metadata.ADVERTISEMENT") != 0;
            String t = primero(m, MediaMetadata.METADATA_KEY_TITLE, MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
            String a = primero(m, MediaMetadata.METADATA_KEY_ARTIST, MediaMetadata.METADATA_KEY_ALBUM_ARTIST, MediaMetadata.METADATA_KEY_AUTHOR, MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE);
            // Sin artista suele ser un anuncio o una app que no toca música.
            if (anuncio || t.isEmpty() || a.isEmpty()) { cerrar(); ti = null; contar(); return; }
            if (!t.equals(ti) || !a.equals(ar)) { cerrar(); ti = t; ar = a; al = ""; dur = 0; inicio = System.currentTimeMillis(); }
            // Muchas apps mandan el álbum y la duración un instante después del título.
            String b = primero(m, MediaMetadata.METADATA_KEY_ALBUM); if (!b.isEmpty()) al = b;
            long d = m.getLong(MediaMetadata.METADATA_KEY_DURATION); if (d > 0) dur = d;
            contar();
        }

        @Override public void onPlaybackStateChanged(PlaybackState p) {
            boolean s = p != null && p.getState() == PlaybackState.STATE_PLAYING;
            // La misma canción otra vez: la posición vuelve al comienzo cuando ya había sonado casi toda.
            if (s && dur > 0 && p.getPosition() < 5000 && transcurrido() >= Math.max(30000, dur * 8 / 10)) cerrar();
            boolean antes = suena();
            if (s && desde == 0) { desde = SystemClock.elapsedRealtime(); if (acumulado == 0) inicio = System.currentTimeMillis(); }
            else if (!s && desde > 0) { acumulado = transcurrido(); desde = 0; }
            if (antes != suena()) contar(); else if (p != null && Math.abs(p.getPosition() - ultima) > 3000) contar(); if (p != null) ultima = p.getPosition();
        }

        @Override public void onSessionDestroyed() { terminar(); seguidores.remove(c.getSessionToken()); contar(); }

        private long transcurrido() { return acumulado + (desde > 0 ? SystemClock.elapsedRealtime() - desde : 0); }

        /** Anota lo escuchado y deja el reloj en cero; si sigue sonando, el reloj sigue. */
        private void cerrar() {
            long ms = transcurrido(); if (dur > 0) ms = Math.min(ms, dur);
            if (ti != null) Registro.de(EscuchaExterna.this).anotar(c.getPackageName(), app, ti, ar, al, inicio, ms, dur);
            acumulado = 0; inicio = System.currentTimeMillis(); if (desde > 0) desde = SystemClock.elapsedRealtime();
        }
        void terminar() { cerrar(); desde = 0; ti = null; c.unregisterCallback(this); }
    }
}
