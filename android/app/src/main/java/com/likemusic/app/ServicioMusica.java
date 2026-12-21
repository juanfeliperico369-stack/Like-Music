package com.likemusic.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.MediaStore;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ConcurrentLinkedQueue;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Reproduce los audios del celular con la pantalla apagada, desde la notificación o los audífonos. */
public final class ServicioMusica extends Service {
    private static final String CANAL = "musica";
    private static final int AVISO = 1;
    private static ServicioMusica vivo;
    /** Las órdenes viajan por memoria: una cola larga no cabe en un Intent. */
    private static final ConcurrentLinkedQueue<JSONObject> ordenes = new ConcurrentLinkedQueue<>();

    private final Handler ui = new Handler(Looper.getMainLooper());
    private JSONArray cola = new JSONArray();
    private int i = -1, fallos;
    private String repetir = "no";
    private MediaPlayer mp;
    private boolean lista, quiere, perdioFoco;
    private long dormir, guardada;
    private long inicio, acumulado, desde;
    private MediaSession sesion;
    private AudioManager audio;
    private Bitmap arte;
    private final Runnable apagar = () -> { dormir = 0; pausar(); };

    private final BroadcastReceiver ruido = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent x) { pausar(); } };
    private final AudioManager.OnAudioFocusChangeListener foco = f -> {
        if (f == AudioManager.AUDIOFOCUS_LOSS) { perdioFoco = false; pausar(); }
        else if (f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { boolean s = quiere; pausar(); perdioFoco = s; }
        else if (f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) { if (mp != null) mp.setVolume(.25f, .25f); }
        else if (f == AudioManager.AUDIOFOCUS_GAIN) { if (mp != null) mp.setVolume(1, 1); if (perdioFoco) { perdioFoco = false; reanudar(); } }
    };

    static void mandar(Context c, JSONObject o) {
        String q = o.optString("o");
        boolean suena = q.equals("cola") || q.equals("alternar") || q.equals("siguiente") || q.equals("anterior") || q.equals("ir");
        if (!suena) { if (vivo != null) vivo.ui.post(() -> vivo.hacer(o)); return; }
        ordenes.add(o);
        iniciar(c);
    }

    private static void iniciar(Context c) {
        Intent x = new Intent(c, ServicioMusica.class);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(x); else c.startService(x);
    }

    /** Lo que la pantalla necesita al abrirse; si el servicio no está, la última cola guardada. */
    static void avisarPantalla(Context c) {
        if (vivo != null) { vivo.ui.post(() -> vivo.avisar(true)); return; }
        try { JSONObject g = guardado(c); if (g != null) MainActivity.emitir("estado", g.put("sonando", false)); } catch (JSONException e) { /* sin cola anterior */ }
    }
    private static File archivo(Context c) { return new File(c.getFilesDir(), "cola.json"); }
    private static JSONObject guardado(Context c) {
        File f = archivo(c); if (!f.exists()) return null;
        try (FileInputStream in = new FileInputStream(f); ByteArrayOutputStream o = new ByteArrayOutputStream()) {
            byte[] b = new byte[16384]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return new JSONObject(o.toString("UTF-8"));
        } catch (IOException | JSONException e) { return null; }
    }

    @Override public void onCreate() {
        super.onCreate(); vivo = this;
        audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel n = new NotificationChannel(CANAL, "Música sonando", NotificationManager.IMPORTANCE_LOW); n.setShowBadge(false);
            getSystemService(NotificationManager.class).createNotificationChannel(n);
        }
        sesion = new MediaSession(this, "LikeMusic");
        sesion.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { mandarPropia("reanudar"); }
            @Override public void onPause() { pausar(); }
            @Override public void onStop() { pausar(); }
            @Override public void onSkipToNext() { saltar(1, false); }
            @Override public void onSkipToPrevious() { saltar(-1, false); }
            @Override public void onSeekTo(long p) { buscar(p); }
        });
        sesion.setSessionActivity(abrir()); sesion.setActive(true);
        registerReceiver(ruido, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
        JSONObject g = guardado(this);
        if (g != null) { cola = g.optJSONArray("cola") != null ? g.optJSONArray("cola") : cola; i = g.optInt("i", -1); guardada = g.optLong("pos"); repetir = g.optString("repetir", "no"); }
    }

    private void mandarPropia(String o) { try { ordenes.add(new JSONObject().put("o", o)); iniciar(this); } catch (JSONException e) { throw new IllegalStateException(e); } }

    @Override public int onStartCommand(Intent x, int b, int id) {
        // Android exige mostrar la notificación enseguida, antes de cualquier otra cosa.
        Notification n = notificacion();
        if (Build.VERSION.SDK_INT >= 29) startForeground(AVISO, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(AVISO, n);
        if (x != null && x.getAction() != null) try { hacer(new JSONObject().put("o", x.getAction())); } catch (JSONException e) { throw new IllegalStateException(e); }
        for (JSONObject o; (o = ordenes.poll()) != null; ) hacer(o);
        if (!quiere) stopForeground(STOP_FOREGROUND_DETACH);
        return START_NOT_STICKY;
    }

    private void hacer(JSONObject o) {
        switch (o.optString("o")) {
            case "cola": cola = o.optJSONArray("cola"); repetir = o.optString("repetir", "no"); fallos = 0; poner(o.optInt("i"), 0); guardar(); break;
            case "alternar": if (quiere) pausar(); else reanudar(); break;
            case "reanudar": reanudar(); break;
            case "siguiente": saltar(1, false); break;
            case "anterior": saltar(-1, false); break;
            case "ir": fallos = 0; poner(o.optInt("i"), 0); break;
            case "buscar": buscar(o.optLong("ms")); break;
            case "repetir": repetir = o.optString("modo", "no"); guardar(); break;
            case "reordenar": cola = o.optJSONArray("cola"); i = o.optInt("i"); guardar(); break;
            case "insertar": insertar(o.optJSONObject("p"), o.optInt("i")); break;
            case "dormir": ui.removeCallbacks(apagar); long m = o.optLong("min") * 60000; dormir = m > 0 ? System.currentTimeMillis() + m : 0; if (m > 0) ui.postDelayed(apagar, m); avisar(false); break;
            default:
        }
    }

    private void insertar(JSONObject p, int en) {
        JSONArray n = new JSONArray();
        for (int j = 0; j < cola.length(); j++) { if (j == en) n.put(p); n.put(cola.opt(j)); }
        if (en >= cola.length()) n.put(p);
        cola = n; guardar();
    }
    private JSONObject pista() { return i >= 0 ? cola.optJSONObject(i) : null; }

    private void poner(int n, long pos) {
        cerrarCuenta();
        i = n; JSONObject p = pista(); if (p == null) { detener(); return; }
        if (mp != null) mp.release();
        lista = false; quiere = true; arte = null; guardada = pos;
        inicio = System.currentTimeMillis();
        MediaPlayer m = mp = new MediaPlayer();
        m.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
        m.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
        m.setOnPreparedListener(x -> { if (x != mp) return; lista = true; fallos = 0; if (guardada > 0) x.seekTo((int) guardada); if (quiere) arrancar(); else pintar(); });
        m.setOnCompletionListener(x -> { if (x == mp && lista) saltar(1, true); });
        m.setOnErrorListener((x, a, b) -> { if (x == mp) fallo(); return true; });
        Uri u = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, p.optLong("id"));
        try { m.setDataSource(this, u); m.prepareAsync(); } catch (IOException | RuntimeException e) { ui.post(() -> { if (m == mp) fallo(); }); }
        long id = p.optLong("id");
        new Thread(() -> { Bitmap b = Arte.leer(this, id, 512); ui.post(() -> { JSONObject q = pista(); if (vivo == this && q != null && q.optLong("id") == id) { arte = b; pintar(); } }); }).start();
        pintar();
    }

    @SuppressWarnings("deprecation")
    private void arrancar() {
        if (audio.requestAudioFocus(foco, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) { quiere = false; pintar(); return; }
        mp.setVolume(1, 1); mp.start(); if (desde == 0) desde = SystemClock.elapsedRealtime(); pintar();
    }
    private void reanudar() {
        quiere = true;
        if (mp != null && lista) arrancar(); else if (mp == null) poner(i < 0 ? 0 : i, guardada);
    }
    private void pausar() {
        quiere = false; perdioFoco = false;
        if (mp != null && lista && mp.isPlaying()) mp.pause();
        if (desde > 0) { acumulado += SystemClock.elapsedRealtime() - desde; desde = 0; }
        guardar(); pintar(); stopForeground(STOP_FOREGROUND_DETACH);
    }
    private void saltar(int d, boolean sola) {
        if (cola.length() == 0) { detener(); return; }
        if (sola && repetir.equals("una")) { poner(i, 0); return; }
        if (d < 0 && posicion() > 4000) { buscar(0); return; }
        int n = i + d;
        if (n >= cola.length()) { if (sola && !repetir.equals("todo")) { detener(); return; } n = 0; }
        poner(n < 0 ? cola.length() - 1 : n, 0);
    }
    private void fallo() {
        try { JSONObject e = estado(false).put("error", "No se pudo abrir «" + (pista() == null ? "" : pista().optString("ti")) + "»."); MainActivity.emitir("estado", e); } catch (JSONException e) { throw new IllegalStateException(e); }
        if (++fallos < Math.min(4, cola.length())) saltar(1, true); else detener();
    }
    private void detener() {
        cerrarCuenta(); quiere = false; lista = false; guardada = 0;
        if (mp != null) { mp.release(); mp = null; }
        guardar(); pintar(); stopForeground(STOP_FOREGROUND_DETACH);
    }
    private void buscar(long ms) { guardada = ms; if (mp != null && lista) mp.seekTo((int) ms); pintar(ms); }
    private long posicion() { return mp != null && lista ? mp.getCurrentPosition() : guardada; }
    private long duracion() { return mp != null && lista ? mp.getDuration() : pista() == null ? 0 : pista().optLong("dur"); }

    private void cerrarCuenta() {
        long ms = acumulado + (desde > 0 ? SystemClock.elapsedRealtime() - desde : 0); JSONObject p = pista();
        if (p != null) Registro.de(this).anotar("local", "Mis archivos", p.optString("ti"), p.optString("ar"), p.optString("al"), inicio, ms, duracion());
        acumulado = 0; desde = 0;
    }

    private JSONObject estado(boolean conCola) throws JSONException {
        JSONObject e = new JSONObject().put("i", i).put("sonando", quiere).put("pos", posicion()).put("dur", duracion()).put("dormir", dormir).put("repetir", repetir);
        return conCola ? e.put("cola", cola) : e;
    }
    private void avisar(boolean conCola) { try { MainActivity.emitir("estado", estado(conCola)); } catch (JSONException e) { throw new IllegalStateException(e); } }
    private void guardar() { try (FileOutputStream o = new FileOutputStream(archivo(this))) { o.write(estado(true).toString().getBytes(StandardCharsets.UTF_8)); } catch (IOException | JSONException e) { /* sin espacio: la música sigue */ } }

    private void pintar() { pintar(posicion()); }
    private void pintar(long pos) {
        JSONObject p = pista();
        if (p != null) {
            MediaMetadata.Builder m = new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, p.optString("ti")).putString(MediaMetadata.METADATA_KEY_ARTIST, p.optString("ar")).putString(MediaMetadata.METADATA_KEY_ALBUM, p.optString("al")).putLong(MediaMetadata.METADATA_KEY_DURATION, duracion());
            if (arte != null) m.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, arte);
            sesion.setMetadata(m.build());
        }
        sesion.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_SEEK_TO)
            .setState(!quiere ? PlaybackState.STATE_PAUSED : lista ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_BUFFERING, pos, 1f).build());
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(AVISO, notificacion());
        avisar(false);
    }
    private PendingIntent abrir() { return PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE); }
    private Notification.Action accion(int ic, String t, String a) {
        Intent x = new Intent(this, ServicioMusica.class).setAction(a);
        PendingIntent p = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(this, 0, x, PendingIntent.FLAG_IMMUTABLE) : PendingIntent.getService(this, 0, x, PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Action.Builder(Icon.createWithResource(this, ic), t, p).build();
    }
    @SuppressWarnings("deprecation")
    private Notification notificacion() {
        JSONObject p = pista();
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL) : new Notification.Builder(this);
        return b.setSmallIcon(R.drawable.aviso).setContentTitle(p == null ? "Like Music" : p.optString("ti")).setContentText(p == null ? "" : p.optString("ar")).setLargeIcon(arte)
            .setContentIntent(abrir()).setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(quiere).setShowWhen(false)
            .addAction(accion(R.drawable.ic_ant, "Anterior", "anterior")).addAction(quiere ? accion(R.drawable.ic_pausa, "Pausar", "alternar") : accion(R.drawable.ic_play, "Reproducir", "alternar")).addAction(accion(R.drawable.ic_sig, "Siguiente", "siguiente"))
            .setStyle(new Notification.MediaStyle().setMediaSession(sesion.getSessionToken()).setShowActionsInCompactView(0, 1, 2)).build();
    }

    @Override public void onTaskRemoved(Intent x) { if (!quiere) stopSelf(); }
    @SuppressWarnings("deprecation")
    @Override public void onDestroy() {
        cerrarCuenta(); guardada = posicion(); guardar(); ui.removeCallbacksAndMessages(null);
        if (mp != null) { mp.release(); mp = null; }
        audio.abandonAudioFocus(foco); unregisterReceiver(ruido); sesion.release();
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(AVISO);
        if (vivo == this) vivo = null;
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent x) { return null; }
}
