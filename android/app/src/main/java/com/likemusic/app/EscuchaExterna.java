package com.likemusic.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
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
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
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
            MainActivity.emitir("externa", o);
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    static void avisarPantalla() { if (viva != null) viva.ui.post(viva::contar); }

    static void mandar(String orden) {
        Seguidor s = viva == null ? null : viva.principal();
        if (s == null) return;
        MediaController.TransportControls t = s.c.getTransportControls();
        switch (orden) {
            case "ext-alternar": if (s.suena()) t.pause(); else t.play(); break;
            case "ext-siguiente": t.skipToNext(); break;
            case "ext-anterior": t.skipToPrevious(); break;
            default:
        }
    }

    private final class Seguidor extends MediaController.Callback {
        final MediaController c; final String app;
        String ti, ar = "", al = ""; long dur;
        private long inicio, acumulado, desde;

        Seguidor(MediaController c) {
            this.c = c; app = etiqueta(c.getPackageName());
            c.registerCallback(this, ui);
            onMetadataChanged(c.getMetadata()); onPlaybackStateChanged(c.getPlaybackState());
        }

        boolean suena() { return desde > 0; }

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
            if (antes != suena()) contar();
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
