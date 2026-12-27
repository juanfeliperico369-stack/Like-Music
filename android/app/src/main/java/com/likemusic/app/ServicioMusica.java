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
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.net.wifi.WifiManager;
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
    /** La canción que sigue, ya preparada: el sistema la encadena sin silencio en el medio. */
    private MediaPlayer sig;
    private int iSig = -1, sesionAudio;
    private boolean sigLista, bajito, parejo;
    /** Voz, batería, bajo y resto: ver Capas.java. */
    private final float[] capas = {1, 1, 1, 1}; private boolean conCapas, conRitmo; private int fino; private float tono = 1, ritmo = 1;
    /** Lo que la emisora dice que está sonando, y desde cuándo. */
    private String rTi = "", rAr = "", rDice = "", error = ""; private boolean delSistema, espera; private long rInicio, rAntes, rDur; private boolean rVio; private WifiManager.WifiLock wifi;
    /** La radio que ya sonó se vuelve a conectar sola; aquí va cuántas veces lo ha intentado. */
    private boolean sono, frente; private int vueltas, quieta, latidos; private long ultimaPos; private PowerManager.WakeLock despierto; private android.net.ConnectivityManager.NetworkCallback red; private android.net.Network esta;
    /** Lo que seguiría si se acaba la cola y la pantalla está cerrada. Lo escoge la página. */
    private JSONArray reserva = new JSONArray();
    private long dormir, guardada;
    /** La mezcla sola: `sale` es la canción que se va mientras `mp`, la que entró, va subiendo. Los planes los calcula la página. */
    private static JSONObject fusion;
    private boolean funde, seca; private int fundeS = 8; private JSONObject planes = new JSONObject(); private MediaPlayer sale; private long cruzaDesde, cruzaDura; private float fuerzaSale = 1, fuerzaEntra = 1, paso = 1;
    private long inicio, acumulado, desde;
    private MediaSession sesion;
    private AudioManager audio;
    private Bitmap arte;
    private final Runnable apagar = () -> { dormir = 0; EscuchaExterna.callar(); pausar(); };
    /** Despertador: suena por el canal de las alarmas y sube de a poco. Si no logra sonar, timbra el tono del celular. */
    private boolean alarma, alFinal; private long subeDesde, sube; private MediaPlayer timbre;
    private final Runnable mover = new Runnable() { @Override public void run() { ponerVolumen(); if (mueveVolumen()) ui.postDelayed(this, 400); } };
    private final Runnable vigilar = () -> { if (alarma && (mp == null || !lista || espera || !quiere)) timbrar(); };

    private final BroadcastReceiver ruido = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent x) { pausar(); } };
    private final AudioManager.OnAudioFocusChangeListener foco = f -> {
        if (f == AudioManager.AUDIOFOCUS_LOSS) { bajito = false; perdioFoco = false; pausar(); }
        else if (f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { bajito = false; prestar(); }
        else if (f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) { bajito = true; ponerVolumen(); }
        else if (f == AudioManager.AUDIOFOCUS_GAIN) { bajito = false; ponerVolumen(); if (perdioFoco) { perdioFoco = false; reanudar(); } }
    };

    static void mandar(Context c, JSONObject o) {
        String q = o.optString("o"); if (q.equals("dormir") && vivo == null) { EscuchaExterna.dormir(o.optLong("min")); return; }
        boolean suena = q.equals("despertar") || q.equals("cola") || q.equals("alternar") || q.equals("siguiente") || q.equals("anterior") || q.equals("ir");
        if (q.equals("fusion")) fusion = o; // el servicio puede no estar vivo todavía
        if (!suena) { if (vivo != null) vivo.ui.post(() -> vivo.hacer(o)); return; }
        ordenes.add(o);
        iniciar(c);
    }

    private static SharedPreferences datos(Context c) { return c.getSharedPreferences("ajustes", MODE_PRIVATE); }
    /** Falso si el servicio no está: el widget se arregla con la última cola guardada. */
    static boolean pintarWidget() { if (vivo == null) return false; vivo.ui.post(() -> { if (vivo != null) Widget.pintar(vivo, vivo.pista(), vivo.quiere, vivo.arte); }); return true; }

    private static void iniciar(Context c) {
        Intent x = new Intent(c, ServicioMusica.class);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(x); else c.startService(x);
    }

    /** Lo que la pantalla necesita al abrirse; si el servicio no está, la última cola guardada. */
    static void avisarPantalla(Context c) {
        if (vivo != null) { vivo.ui.post(() -> vivo.avisar(true)); return; }
        try { JSONObject g = guardado(c); if (g != null) MainActivity.emitir("estado", g.put("sonando", false).put("dormir", EscuchaExterna.dormir)); } catch (JSONException e) { /* sin cola anterior */ }
    }
    private static File archivo(Context c) { return new File(c.getFilesDir(), "cola.json"); }
    static JSONObject guardado(Context c) {
        File f = archivo(c); if (!f.exists()) return null;
        try (FileInputStream in = new FileInputStream(f); ByteArrayOutputStream o = new ByteArrayOutputStream()) {
            byte[] b = new byte[16384]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return new JSONObject(o.toString("UTF-8"));
        } catch (IOException | JSONException e) { return null; }
    }

    /** Falso si Android no dejó arrancar la música: pasa sin el permiso de alarmas exactas. */
    static boolean despertar(Context c, JSONObject a) throws JSONException {
        ordenes.add(new JSONObject().put("o", "despertar").put("cola", a.optJSONArray("cola")).put("sube", a.optInt("sube")).put("vib", a.optBoolean("vib")));
        try { iniciar(c); return true; } catch (IllegalStateException e) { ordenes.clear(); return false; }
    }
    static void apagarDespertador() { if (vivo != null) vivo.ui.post(() -> { if (vivo != null) vivo.pausar(); }); }

    @Override public void onCreate() {
        super.onCreate(); vivo = this;
        audio = (AudioManager) getSystemService(AUDIO_SERVICE); sesionAudio = audio.generateAudioSessionId();
        if (fusion != null) hacer(fusion); parejo = Sonido.de(this).parejo(); fino = Sonido.de(this).fino(); Sonido.de(this).sesionPropia(sesionAudio);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel n = new NotificationChannel(CANAL, Idioma.texto(this, R.string.canal), NotificationManager.IMPORTANCE_LOW); n.setShowBadge(false);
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
            @Override public void onPlayFromMediaId(String id, android.os.Bundle b) { desdeCarro(Carro.cola(ServicioMusica.this, id)); }
            @Override public void onPlayFromSearch(String q, android.os.Bundle b) { desdeCarro(Carro.buscar(ServicioMusica.this, q)); }
            @Override public void onPrepare() { pintar(); }
        });
        sesion.setSessionActivity(abrir()); sesion.setActive(true);
        registerReceiver(ruido, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
        JSONObject g = guardado(this);
        if (g != null) { cola = g.optJSONArray("cola") != null ? g.optJSONArray("cola") : cola; i = g.optInt("i", -1); guardada = g.optLong("pos"); repetir = g.optString("repetir", "no"); }
        sesion.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PLAY_FROM_MEDIA_ID | PlaybackState.ACTION_PLAY_FROM_SEARCH).setState(PlaybackState.STATE_PAUSED, guardada, 1f).build());
    }

    private void mandarPropia(String o) { try { ordenes.add(new JSONObject().put("o", o)); iniciar(this); } catch (JSONException e) { throw new IllegalStateException(e); } }

    @Override public int onStartCommand(Intent x, int b, int id) {
        // Android exige mostrar la notificación enseguida, antes de cualquier otra cosa.
        adelante();
        // Android cerró la app mientras sonaba y la vuelve a abrir: la música sigue donde iba.
        if (x == null && ordenes.isEmpty()) { JSONObject g = guardado(this); if (g != null && g.optBoolean("sonando") && pista() != null) { anotarCorte(this); reanudar(); } else stopSelf(); }
        if (x != null && x.getAction() != null) try { hacer(new JSONObject().put("o", x.getAction())); } catch (JSONException e) { throw new IllegalStateException(e); }
        for (JSONObject o; (o = ordenes.poll()) != null; ) hacer(o);
        if (!quiere && timbre == null && !perdioFoco) atras();
        return quiere || perdioFoco ? START_STICKY : START_NOT_STICKY;
    }

    private void hacer(JSONObject o) {
        switch (o.optString("o")) {
            case "despertar": alarma = true; if (o.optBoolean("vib")) Tacto.insistir(this); error = ""; cola = o.optJSONArray("cola") == null ? new JSONArray() : o.optJSONArray("cola"); repetir = "todo"; fallos = 0; sube = o.optInt("sube") * 60000L; subeDesde = SystemClock.elapsedRealtime();
                ui.removeCallbacks(vigilar); ui.postDelayed(vigilar, 25000); ui.removeCallbacks(mover); ui.post(mover); if (cola.length() == 0) timbrar(); else poner(0, 0); guardar(); break;
            case "cola": finAlarma(); error = ""; cola = o.optJSONArray("cola"); repetir = o.optString("repetir", "no"); fallos = 0; poner(o.optInt("i"), 0); guardar(); if (o.optBoolean("carro")) avisar(true); break;
            case "charla": charlaHasta = o.optBoolean("si") && radio() ? SystemClock.elapsedRealtime() + 6000 : 0; ui.removeCallbacks(bajar); ui.post(bajar); break;
            case "alternar": if (quiere) pausar(); else reanudar(); break;
            case "reanudar": reanudar(); break;
            case "siguiente": saltar(1, false); break;
            case "anterior": saltar(-1, false); break;
            case "ir": error = ""; fallos = 0; poner(o.optInt("i"), 0); break;
            case "buscar": buscar(o.optLong("ms")); break;
            case "repetir": repetir = o.optString("modo", "no"); guardar(); alistar(); break;
            case "sonido": parejo = o.optBoolean("parejo"); ponerVolumen(); revisarFino(); break;
            case "capas": aplicarCapas(o); break;
            case "fusion": boolean antes = funde; String iba = String.valueOf(plan()); funde = o.optBoolean("si"); seca = o.optBoolean("seca"); fundeS = Math.max(2, Math.min(16, o.optInt("s", 8))); planes = o.optJSONObject("planes") == null ? new JSONObject() : o.optJSONObject("planes"); if (sale == null && (antes != funde || !iba.equals(String.valueOf(plan())))) alistar(); break;
            case "reserva": reserva = o.optJSONArray("l") == null ? new JSONArray() : o.optJSONArray("l"); break;
            // La página comprobó cuál es el título y cuál el artista, o que no era una canción.
            case "radio-nombre": if (radio() && !rDice.isEmpty() && o.optString("dice").equals(rDice)) { rTi = o.optString("ti"); rAr = o.optString("ar"); rDur = o.optLong("dur"); pintar(); } break;
            case "reordenar": reordenar(o); break;
            case "insertar": insertar(o.optJSONObject("p"), o.optInt("i")); break;
            case "dormir": ui.removeCallbacks(apagar); long min = o.optLong("min"), m = min * 60000; alFinal = min < 0; dormir = m > 0 ? System.currentTimeMillis() + m : m < 0 ? -1 : 0; if (m > 0) { ui.postDelayed(apagar, m); ui.removeCallbacks(mover); ui.postDelayed(mover, Math.max(0, m - BAJA) + 200); } alistar(); ponerVolumen(); avisar(false); break;
            default:
        }
    }

    // ---- Despertar y dormir ----
    private static final long BAJA = 45000;
    private boolean mueveVolumen() { return alarma && subeDesde > 0 && SystemClock.elapsedRealtime() - subeDesde < sube || dormir > 0 && dormir - System.currentTimeMillis() < BAJA; }
    /** Al despertar sube de a poco; en los últimos 45 segundos antes de apagarse, baja de a poco. */
    private float marea() {
        float v = 1; if (alarma && sube > 0) v = Math.min(1, .05f + .95f * (SystemClock.elapsedRealtime() - subeDesde) / sube);
        if (dormir > 0) v *= Math.max(0, Math.min(1, (dormir - System.currentTimeMillis()) / (float) BAJA)); return v * charla;
    }
    /** Menos charla: la página avisa cada segundo y medio mientras hablan. Si deja de avisar, el volumen vuelve solo. */
    private float charla = 1; private long charlaHasta;
    private final Runnable bajar = new Runnable() { @Override public void run() { float a = SystemClock.elapsedRealtime() < charlaHasta ? .22f : 1; charla += Math.max(-.08f, Math.min(.08f, a - charla)); if (Math.abs(a - charla) < .01f) charla = a; ponerVolumen(); if (charla != a) ui.postDelayed(this, 50); else if (a < 1) ui.postDelayed(this, 1000); } };
    private void timbrar() {
        if (timbre != null || !alarma || audio.getMode() != AudioManager.MODE_NORMAL) return; android.net.Uri u = android.media.RingtoneManager.getActualDefaultRingtoneUri(this, android.media.RingtoneManager.TYPE_ALARM); if (u == null) u = android.provider.Settings.System.DEFAULT_ALARM_ALERT_URI;
        MediaPlayer t = timbre = new MediaPlayer(); try { t.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()); t.setDataSource(this, u); t.setLooping(true); t.setOnPreparedListener(MediaPlayer::start); t.prepareAsync(); } catch (IOException | RuntimeException e) { t.release(); timbre = null; }
    }
    private void finAlarma() { if (!alarma) return; alarma = false; Tacto.parar(this); sube = 0; ui.removeCallbacks(vigilar); if (timbre != null) { timbre.release(); timbre = null; } Despertador.quitar(this); }

    private void insertar(JSONObject p, int en) {
        JSONArray n = new JSONArray();
        for (int j = 0; j < cola.length(); j++) { if (j == en) n.put(p); n.put(cola.opt(j)); }
        if (en >= cola.length()) n.put(p);
        cola = n; guardar(); alistar();
    }
    /** La página pudo mandar la cola justo cuando cambiaba la canción: manda la que suena, no el número. */
    private void reordenar(JSONObject o) {
        JSONObject p = pista(); cola = o.optJSONArray("cola"); int n = o.optInt("i"); JSONObject q = cola.optJSONObject(n);
        i = p != null && q != null && p.optLong("id") != q.optLong("id") && cola.optJSONObject(n + 1) != null && cola.optJSONObject(n + 1).optLong("id") == p.optLong("id") ? n + 1 : n;
        guardar(); alistar();
    }
    private JSONObject pista() { return i >= 0 ? cola.optJSONObject(i) : null; }

    private void poner(int n, long pos) {
        cerrarCuenta(); soltarSale();
        i = n; JSONObject p = pista(); if (p == null) { detener(); return; }
        soltarSiguiente(); if (mp != null) mp.release(); mp = null; delSistema = espera = sono = rVio = false; vueltas = 0; paso = 1; rDice = ""; ui.removeCallbacks(otraVez);
        quiere = true; arte = null; inicio = rInicio = System.currentTimeMillis(); mantener(); cargar(p, pos); leerArte(); pintar();
    }
    private boolean radio() { JSONObject p = pista(); return p != null && p.has("url"); }
    private void cargar(JSONObject p, long pos) {
        lista = false; guardada = radio() ? 0 : pos; conRitmo = false; MediaPlayer m = mp = nuevo(radio()); if (m instanceof Sintonia) ((Sintonia) m).otra = p.optString("url2");
        m.setOnPreparedListener(x -> { if (x != mp) return; lista = true; fallos = 0; if (radio()) { sono = true; espera = false; } if (guardada > 0) x.seekTo((int) guardada); if (quiere) arrancar(); else pintar(); if (sig == null) alistar(); });
        try { m.setDataSource(this, archivoDe(p)); m.prepareAsync(); } catch (IOException | RuntimeException e) { ui.post(() -> { if (m == mp) fallo(0); }); }
    }
    private static Uri archivoDe(JSONObject p) { if (p.has("url")) return Uri.parse(p.optString("url")); return ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, p.optLong("id")); }
    private MediaPlayer nuevo(boolean radio) {
        MediaPlayer m; if (radio && !delSistema) m = new Sintonia(oidoRadio); else if ((conCapas || fino != 0) && !radio) { Motor k = new Motor(conCapas); k.poner(capas); k.fino(fino); m = k; } else m = new MediaPlayer(); m.setAudioSessionId(sesionAudio); // una sola sesión: el ecualizador vale para todas
        m.setAudioAttributes(new AudioAttributes.Builder().setUsage(alarma ? AudioAttributes.USAGE_ALARM : AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
        m.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
        if (radio && delSistema) m.setOnTimedMetaDataAvailableListener((x, d) -> { String t = d == null ? "" : Cartelera.id3(d.getMetaData()); if (x == mp && !t.isEmpty()) oidoRadio.dice(t); });
        m.setOnCompletionListener(x -> { if (x == sale) { soltarSale(); return; } if (x != mp || !lista) return; if (radio()) { reconectar(Sintonia.SIN_LLEGAR); return; } if (sigLista && iSig == proxima()) { if (plan() != null) try { sig.start(); } catch (RuntimeException e) { saltar(1, true); return; } relevar(); } else saltar(1, true); });
        m.setOnErrorListener((x, a, b) -> { if (x == sig) soltarSiguiente(); if (x == sale) soltarSale(); if (x != mp) return true;
            if (a == Sintonia.AJENO && radio()) { String u = ((Sintonia) x).llego; delSistema = true; x.release(); JSONObject p = pista(); try { cargar(u.isEmpty() ? p : new JSONObject(p.toString()).put("url", u), 0); } catch (JSONException e) { throw new IllegalStateException(e); } pintar(); } else if (radio()) reconectar(a);
            else if (a == MediaPlayer.MEDIA_ERROR_SERVER_DIED && fallos++ < 3) { lista = false; x.release(); cargar(pista(), ultimaPos); } // se cayó el reproductor del celular, no la canción
            else fallo(a);
            return true; });
        return m;
    }

    // ---- Sin pausas ----
    /** La que sonaría sola al terminar esta, o -1. */
    private int proxima() { return alFinal ? -1 : cola.length() == 0 ? -1 : repetir.equals("una") ? i : i + 1 < cola.length() ? i + 1 : repetir.equals("todo") ? 0 : -1; }
    private void soltarSiguiente() {
        if (sig != null) { if (mp != null && lista && sigLista) try { mp.setNextMediaPlayer(null); } catch (RuntimeException e) { /* ya había terminado */ } sig.release(); }
        sig = null; iSig = -1; sigLista = false; ui.removeCallbacks(fundir);
    }
    private void alistar() {
        soltarSiguiente(); if (mp == null || !lista || sale != null) return;
        int n = proxima(); JSONObject p = n < 0 ? null : cola.optJSONObject(n); if (p == null || radio() || p.has("url")) return;
        MediaPlayer m = sig = nuevo(false); iSig = n;
        m.setOnPreparedListener(x -> { if (x != sig || mp == null || !lista) return; ponerVolumen(); JSONObject q = plan(); if (q != null) { if (q.optLong("entra") > 0) x.seekTo((int) q.optLong("entra")); sigLista = true; citar(); return; } try { mp.setNextMediaPlayer(x); sigLista = true; } catch (RuntimeException e) { soltarSiguiente(); } });
        try { m.setDataSource(this, archivoDe(p)); m.prepareAsync(); } catch (IOException | RuntimeException e) { soltarSiguiente(); }
    }
    /** La siguiente ya está sonando: solo falta cerrar la cuenta de la anterior y ponerse al día. */
    private void relevar() {
        cerrarCuenta(); MediaPlayer vieja = mp; mp = sig; i = iSig; sig = null; iSig = -1; sigLista = false; vieja.release();
        fallos = 0; guardada = 0; arte = null; inicio = System.currentTimeMillis();
        if (quiere) desde = SystemClock.elapsedRealtime(); else mp.pause();
        conRitmo = false; ponerRitmo(); ponerVolumen(); leerArte(); guardar(); pintar(); alistar();
    }

    // ---- Dos canciones a la vez ----
    /** Cómo se pasa de esta canción a la que sigue, o null si se pega sin mezclar. Sin estudio de la página, un cruce sencillo al final. */
    private JSONObject plan() {
        int n = proxima(); JSONObject a = pista(), b = n < 0 || n == i ? null : cola.optJSONObject(n); if (!funde || alarma || a == null || b == null || radio() || b.has("url")) return null;
        JSONObject p = planes.optJSONObject(a.optLong("id") + "|" + b.optLong("id")); if (p != null) return p.optBoolean("pegada") ? null : p; if (seca) return null; // sin estudio no se sabe dónde hay silencio
        long d = duracion(), s = Math.min(5, fundeS) * 1000L; if (d < 60_000) return null; try { return new JSONObject().put("sale", d - s).put("entra", 0).put("dura", s).put("ritmo", 1); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    /** Se cita otra vez en cada latido: así llega puntual aunque el reproductor se demore o la persona adelante la canción. */
    private void citar() {
        ui.removeCallbacks(fundir); JSONObject q = plan(); if (q == null || !quiere || !sigLista || sale != null || mp == null || !lista) return;
        ui.postDelayed(fundir, Math.max(0, (long) ((q.optLong("sale") - posicion()) / (ritmo * paso))));
    }
    private final Runnable fundir = () -> {
        JSONObject q = plan(); if (q == null || !quiere || !sigLista || sale != null || mp == null || !lista || iSig != proxima()) return; if (q.optLong("sale") - posicion() > 400) { citar(); return; }
        long dura = Math.min(q.optLong("dura", 5000), (long) ((duracion() - posicion() - 150) / ritmo)); boolean corta = q.optBoolean("seca"); if (dura < (corta ? 40 : 700)) return; // queda muy poco: se pega al terminar
        MediaPlayer vieja = mp, nueva = sig; entraYa = corta; if (!corta) nueva.setVolume(0, 0); try { nueva.start(); } catch (RuntimeException e) { soltarSiguiente(); return; }
        cerrarCuenta(); sale = vieja; fuerzaSale = volumenDe(pista()) / (bajito ? .25f : 1); mp = nueva; i = iSig; sig = null; iSig = -1; sigLista = false; fuerzaEntra = volumenDe(pista()) / (bajito ? .25f : 1); cruzaDesde = desde = SystemClock.elapsedRealtime(); cruzaDura = dura;
        fallos = 0; guardada = 0; ultimaPos = -1; quieta = 0; arte = null; inicio = System.currentTimeMillis(); paso = (float) q.optDouble("ritmo", 1); conRitmo = false; ponerRitmo(); leerArte(); guardar(); pintar(); ui.post(this.cruce);
    };
    private boolean entraYa; // sin silencios: la que llega entra a su volumen de una vez
    private float cruza() { return Math.min(1, (SystemClock.elapsedRealtime() - cruzaDesde) / (float) Math.max(1, cruzaDura)); }
    private final Runnable cruce = new Runnable() { @Override public void run() {
        if (sale == null || mp == null) return; float q = cruza(), m = marea() * (bajito ? .25f : 1); if (q >= 1) { soltarSale(); alistar(); return; }
        float a = (float) Math.cos(q * Math.PI / 2) * fuerzaSale * m, b = (entraYa ? 1 : (float) Math.sin(q * Math.PI / 2)) * fuerzaEntra * m; sale.setVolume(a, a); mp.setVolume(b, b); ui.postDelayed(this, 25);
    } };
    /** Termina la mezcla: suelta la que se iba y la que entró vuelve a su velocidad de a poquito. */
    private void soltarSale() { ui.removeCallbacks(cruce); if (sale == null) return; sale.release(); sale = null; ponerVolumen(); ui.removeCallbacks(alPaso); if (paso != 1) ui.postDelayed(alPaso, 250); }
    private final Runnable alPaso = new Runnable() { @Override public void run() { if (mp == null || !lista || !quiere || radio()) { paso = 1; return; } float d = 1 - paso; paso = Math.abs(d) <= .003f ? 1 : paso + Math.signum(d) * .003f; ponerRitmo(); if (paso != 1) ui.postDelayed(this, 250); } };

    // ---- Volumen parejo y ecualizador ----
    private float volumenDe(JSONObject p) {
        float v = bajito ? .25f : 1; if (!parejo || p == null || p.has("url")) return v;
        return v * (float) Math.pow(10, Volumen.de(this, p.optLong("id"), () -> ui.post(() -> { if (vivo == this) ponerVolumen(); })) / 20);
    }
    private void ponerVolumen() {
        if (sale != null) { fuerzaEntra = volumenDe(pista()) / (bajito ? .25f : 1); return; } // durante la mezcla manda el cruce
        if (mp != null) { float v = volumenDe(pista()) * marea(); mp.setVolume(v, v); }
        if (sig != null) { float v = volumenDe(cola.optJSONObject(iSig)); sig.setVolume(v, v); }
    }
    /** Capas, tono y ritmo. Con las capas quietas toca el reproductor del sistema, que gasta menos. */
    private void aplicarCapas(JSONObject o) {
        JSONArray g = o.optJSONArray("g"); if (g != null) for (int j = 0; j < 4; j++) capas[j] = (float) g.optDouble(j, 1);
        tono = (float) Math.pow(2, o.optDouble("tono", 0) / 12); ritmo = (float) (o.optDouble("ritmo", 100) / 100); boolean si = o.optBoolean("si");
        if (si == conCapas) { if (mp instanceof Motor) ((Motor) mp).poner(capas); if (sig instanceof Motor) ((Motor) sig).poner(capas); ponerRitmo(); return; }
        conCapas = si; rearmar();
    }
    /** Cambió el aparato o el ajuste: ¿los archivos pasan ahora por el reproductor propio? */
    static void revisarFino() { ServicioMusica s = vivo; if (s != null) s.ui.post(() -> { if (vivo != s) return; int q = Sonido.de(s).fino(), antes = s.fino; if (q == antes) return; s.fino = q; if (s.conCapas || (q != 0 && antes != 0)) { if (s.mp instanceof Motor) ((Motor) s.mp).fino(q); if (s.sig instanceof Motor) ((Motor) s.sig).fino(q); } else s.rearmar(); }); }
    private void rearmar() {
        if (mp == null || !lista || radio()) return;
        // Cambia de reproductor en el mismo punto, sin cerrar la cuenta de la canción.
        long pos = posicion(); soltarSale(); soltarSiguiente(); mp.release(); cargar(pista(), pos);
    }
    private void ponerRitmo() {
        if (mp == null || !lista || !quiere || radio() || (ritmo * paso == 1 && tono == 1 && !conRitmo)) return; conRitmo = ritmo * paso != 1 || tono != 1;
        try { mp.setPlaybackParams(new PlaybackParams().setSpeed(ritmo * paso).setPitch(tono)); } catch (RuntimeException e) { /* este celular no cambia el ritmo */ }
    }

    private void leerArte() {
        JSONObject p = pista(); if (p == null || radio()) return; long id = p.optLong("id");
        new Thread(() -> { Bitmap b = Arte.leer(this, id, 512); ui.post(() -> { JSONObject q = pista(); if (vivo == this && q != null && q.optLong("id") == id) { arte = b; pintar(); } }); }).start();
    }

    @SuppressWarnings("deprecation")
    private void arrancar() {
        // Si otra app habla encima y solo pidió bajar el volumen, el turno sigue siendo nuestro: pedirlo otra vez la callaría a ella en cada canción.
        if (!bajito && audio.requestAudioFocus(foco, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) { // hay una llamada: entra apenas termine
            quiere = false; perdioFoco = true; pintar(); ui.removeCallbacks(insistir); ui.postDelayed(insistir, 3000); return; }
        adelante(); mantener(); error = ""; ponerVolumen(); mp.start(); if (radio() && delSistema) try { MediaPlayer.TrackInfo[] l = mp.getTrackInfo(); for (int j = 0; j < l.length; j++) if (l[j].getTrackType() == MediaPlayer.TrackInfo.MEDIA_TRACK_TYPE_METADATA) mp.selectTrack(j); } catch (RuntimeException e) { /* no trae etiquetas */ } ponerRitmo(); if (sigLista) citar(); else if (sig == null && !radio()) alistar(); if (desde == 0) desde = SystemClock.elapsedRealtime(); sintonizar(); pintar();
    }
    private void reanudar() {
        if (timbre != null) finAlarma(); perdioFoco = false; quiere = true; error = ""; adelante(); mantener();
        if (mp != null && lista) arrancar(); else if (mp == null) poner(i < 0 ? 0 : i, guardada);
    }

    // ---- Seguir sonando con la pantalla apagada ----
    /** En primer plano: sin esto Android congela la app al minuto, aunque esté sonando. */
    private void adelante() {
        try { Notification n = notificacion(); if (Build.VERSION.SDK_INT >= 29) startForeground(AVISO, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(AVISO, n); frente = true; }
        catch (IllegalStateException e) { frente = false; } // Android 12 o más no lo deja en algunos momentos; se insiste en cada latido
    }
    private void atras() { frente = false; stopForeground(STOP_FOREGROUND_DETACH); }
    private void mantener() {
        if (despierto == null) { despierto = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "likemusic:suena"); despierto.setReferenceCounted(false); }
        despierto.acquire(600_000L); ui.removeCallbacks(latido); ui.postDelayed(latido, 2500);
    }
    private void soltar() { ui.removeCallbacks(latido); if (despierto != null && despierto.isHeld()) despierto.release(); }
    /** Cada 2,5 segundos: dice por dónde va de verdad la canción y revisa que siga sonando. */
    private final Runnable latido = new Runnable() { @Override public void run() {
        if (!quiere) { soltar(); return; } if (++latidos % 40 == 0) despierto.acquire(600_000L); if (!frente) adelante();
        if (mp != null && lista && !radio()) {
            long p = posicion(); boolean parada = p == ultimaPos && p < duracion() - 1500; ultimaPos = p; quieta = parada ? quieta + 1 : 0;
            if (quieta == 2) try { mp.start(); } catch (RuntimeException e) { /* se vuelve a abrir abajo */ }
            if (quieta >= 5) { quieta = 0; soltarSiguiente(); mp.release(); cargar(pista(), p); }
            else if (!parada) decirDonde(); if (sigLista && sale == null) citar();
            if (latidos % 6 == 0) guardar();
        }
        ui.postDelayed(this, 2500);
    } };
    private void decirDonde() { try { MainActivity.emitir("pos", new JSONObject().put("i", i).put("pos", posicion()).put("t", System.currentTimeMillis()).put("ritmo", ritmo * paso)); } catch (JSONException e) { throw new IllegalStateException(e); } }
    /** Una llamada o un audio de WhatsApp: se calla un rato sin soltar el lugar, y vuelve sola. */
    private void prestar() {
        if (!quiere) return; quiere = false; perdioFoco = true; ui.removeCallbacks(otraVez); ui.removeCallbacks(fundir); soltarSale();
        if (radio()) { cerrarCuenta(); if (mp != null) mp.release(); mp = null; lista = false; }
        else { if (mp != null && lista && mp.isPlaying()) mp.pause(); if (desde > 0) { acumulado += SystemClock.elapsedRealtime() - desde; desde = 0; } }
        guardar(); pintar(); ui.removeCallbacks(rendirse); ui.postDelayed(rendirse, 45 * 60_000L);
    }
    private final Runnable rendirse = () -> { if (!quiere && perdioFoco) { perdioFoco = false; soltar(); atras(); } };
    private final Runnable insistir = () -> { if (perdioFoco && !quiere) { perdioFoco = false; reanudar(); } };
    private void anotarHueco() { if (desde > 0) { acumulado += SystemClock.elapsedRealtime() - desde; desde = 0; } }
    /** La emisora se cayó después de haber sonado: se intenta cada vez más espaciado, y de una apenas vuelve la red. */
    private void reconectar(int que) {
        if (!quiere || !sono || ++vueltas > 60) { fallo(que); return; }
        anotarHueco(); if (mp != null) mp.release(); mp = null; lista = false; delSistema = false; espera = true; pintar(); ui.removeCallbacks(otraVez); ui.postDelayed(otraVez, Math.min(30_000, 1000L << Math.min(5, vueltas)));
    }
    private final Runnable otraVez = () -> { if (quiere && radio() && mp == null) { cargar(pista(), 0); pintar(); } };
    private void oirRed() {
        if (red != null) return; android.net.ConnectivityManager m = (android.net.ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE); esta = m.getActiveNetwork();
        red = new android.net.ConnectivityManager.NetworkCallback() { @Override public void onAvailable(android.net.Network n) { ui.post(() -> { if (vivo != ServicioMusica.this || n.equals(esta)) { if (mp == null) otraVez.run(); return; } esta = n; if (!quiere || !radio()) return; if (mp == null) { ui.removeCallbacks(otraVez); otraVez.run(); } else if (mp instanceof Sintonia) ((Sintonia) mp).otraRed(); }); } };
        try { m.registerDefaultNetworkCallback(red); } catch (RuntimeException e) { red = null; }
    }
    private void dejarRed() { if (red != null) try { ((android.net.ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).unregisterNetworkCallback(red); } catch (RuntimeException e) { /* ya no estaba */ } red = null; }
    private static void anotarCorte(Context c) { datos(c).edit().putLong("corte", System.currentTimeMillis()).apply(); }
    /** Cuándo cerró Android la app mientras sonaba, o 0. */
    static long corte(Context c) { if (vivo == null) { JSONObject g = guardado(c); if (g != null && g.optBoolean("sonando")) { if (archivo(c).lastModified() > System.currentTimeMillis() - SystemClock.elapsedRealtime()) anotarCorte(c); /* si se apagó el celular, no cuenta */ try (FileOutputStream o = new FileOutputStream(archivo(c))) { o.write(g.put("sonando", false).toString().getBytes(StandardCharsets.UTF_8)); } catch (IOException | JSONException e) { /* se verá otra vez */ } } } return datos(c).getLong("corte", 0); }

    // ---- Radio ----
    private void sintonizar() {
        if (!radio()) return; if (wifi == null) { wifi = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "likemusic:radio"); wifi.setReferenceCounted(false); }
        wifi.acquire(); oirRed();
    }
    private final Sintonia.Oyente oidoRadio = new Sintonia.Oyente() {
        @Override public void dice(String todo) {
            if (!radio() || todo.equals(rDice)) return; String[] x = Tramas.titulo(todo); String nombre = pista().optString("ti"), ar = x[0], ti = x[1]; boolean vio = !rDice.isEmpty(); cerrarCancionRadio(); rDice = todo; rVio = vio;
            boolean propia = ti.isEmpty() || ti.equalsIgnoreCase(nombre) || ar.equalsIgnoreCase(nombre); rTi = propia ? "" : ti; rAr = propia ? "" : ar; pintar();
        }
        @Override public void espera(boolean si) { espera = si; pintar(); }
    };
    private long oido() { return acumulado + (desde > 0 ? SystemClock.elapsedRealtime() - desde : 0); }
    private void cerrarCancionRadio() { if (!rTi.isEmpty()) Registro.de(this).anotar("radio", pista() == null ? "" : pista().optString("ti"), rTi, rAr, "", rInicio, oido() - rAntes, 0); rTi = rAr = rDice = ""; rDur = 0; rInicio = System.currentTimeMillis(); rAntes = oido(); }
    private void apagarRadio() { if (wifi != null) wifi.release(); dejarRed(); }

    private void pausar() {
        quiere = false; perdioFoco = false; finAlarma(); soltar(); ui.removeCallbacks(fundir); soltarSale(); ui.removeCallbacks(otraVez); ui.removeCallbacks(insistir); ui.removeCallbacks(rendirse);
        // Una emisora no se pausa: se suelta, y al volver se oye lo que esté pasando en ese momento.
        if (radio()) { cerrarCuenta(); soltarSiguiente(); if (mp != null) mp.release(); mp = null; lista = false; guardar(); pintar(); atras(); return; }
        if (mp != null && lista && mp.isPlaying()) mp.pause();
        if (desde > 0) { acumulado += SystemClock.elapsedRealtime() - desde; desde = 0; }
        guardar(); pintar(); atras();
    }
    private void saltar(int d, boolean sola) {
        if (cola.length() == 0) { detener(); return; }
        if (sola && alFinal) { alFinal = false; dormir = 0; detener(); return; }
        if (sola && repetir.equals("una")) { poner(i, 0); return; }
        if (d < 0 && posicion() > 4000) { buscar(0); return; }
        int n = i + d;
        if (n >= cola.length() && sola && repetir.equals("no") && reserva.length() > 0) { JSONArray l = new JSONArray(); try { for (int j = Math.max(0, cola.length() - 200); j < cola.length(); j++) l.put(cola.get(j)); for (int j = 0; j < reserva.length(); j++) l.put(reserva.get(j)); } catch (JSONException e) { throw new IllegalStateException(e); } n = l.length() - reserva.length(); cola = l; reserva = new JSONArray(); poner(n, 0); guardar(); avisar(true); return; }
        if (n >= cola.length()) { if (sola && !repetir.equals("todo")) { detener(); return; } n = 0; }
        poner(n < 0 ? cola.length() - 1 : n, 0);
    }
    private void fallo(int que) {
        error = Idioma.texto(this, que == Sintonia.SIN_LLEGAR ? R.string.radio_sin_red : que == Sintonia.SIN_SONIDO ? R.string.radio_callada : R.string.no_abrio, pista() == null ? "" : pista().optString("ti"));
        // En la radio no se salta a otra: se queda en la que la persona escogió y dice qué pasó.
        if (!radio() && ++fallos < Math.min(4, cola.length())) { avisar(false); saltar(1, true); } else { detener(); if (alarma) timbrar(); }
    }
    private void detener() {
        cerrarCuenta(); soltarSale(); soltarSiguiente(); quiere = false; lista = false; guardada = 0; soltar(); ui.removeCallbacks(otraVez);
        if (mp != null) { mp.release(); mp = null; }
        guardar(); pintar(); atras();
    }
    private void buscar(long ms) { if (radio()) return; boolean cruzaba = sale != null; soltarSale(); guardada = ms; if (mp != null && lista) mp.seekTo((int) ms); pintar(ms); if (cruzaba) alistar(); else { ui.removeCallbacks(fundir); ui.postDelayed(this::citar, 600); } }
    private long posicion() { return mp != null && lista ? mp.getCurrentPosition() : guardada; }
    private long duracion() { return mp != null && lista ? Math.max(0, mp.getDuration()) : pista() == null ? 0 : pista().optLong("dur"); }

    private void cerrarCuenta() {
        long ms = oido(); JSONObject p = pista(); apagarRadio();
        if (radio()) { cerrarCancionRadio(); Registro.de(this).anotar("radio-tiempo", p.optString("id"), p.optString("ti"), "", "", inicio, ms, 0); rAntes = 0; }
        else if (p != null) Registro.de(this).anotar("local", "Mis archivos", p.optString("ti"), p.optString("ar"), p.optString("al"), inicio, ms, duracion());
        acumulado = 0; desde = 0;
    }

    private JSONObject estado(boolean conCola) throws JSONException {
        JSONObject e = new JSONObject().put("i", i).put("sonando", quiere).put("pos", posicion()).put("t", System.currentTimeMillis()).put("dur", duracion()).put("dormir", dormir).put("repetir", repetir).put("ritmo", ritmo * paso).put("lista", lista).put("cargando", quiere && (!lista || espera)); if (!error.isEmpty()) e.put("error", error); if (radio()) e.put("radio", new JSONObject().put("ti", rTi).put("ar", rAr).put("dice", rDice).put("dur", rDur).put("vio", rVio).put("va", System.currentTimeMillis() - rInicio));
        return conCola ? e.put("cola", cola) : e;
    }
    private void avisar(boolean conCola) { try { MainActivity.emitir("estado", estado(conCola)); } catch (JSONException e) { throw new IllegalStateException(e); } }
    private void guardar() { try (FileOutputStream o = new FileOutputStream(archivo(this))) { o.write(estado(true).toString().getBytes(StandardCharsets.UTF_8)); } catch (IOException | JSONException e) { /* sin espacio: la música sigue */ } }

    private String titulo(JSONObject p) { return rTi.isEmpty() || !radio() ? p.optString("ti") : rAr + " - " + rTi; }
    private String segunda(JSONObject p) { return radio() ? rTi.isEmpty() ? p.optString("ar") : p.optString("ti") : p.optString("ar"); }
    private void pintar() { pintar(posicion()); }
    /** Le dice al ecualizador qué está sonando de aquí; con la música quieta, manda la otra app. */
    private void contarSonido(JSONObject p) {
        Sonido s = Sonido.de(this); if (p == null || !quiere) { s.suenaPropia(null); return; }
        Sonido.Suena x = new Sonido.Suena(radio() ? "radio|" + rTi : "local|" + p.optLong("id"), radio() ? rAr : p.optString("ar"), p.optString("fam"), true, p.optBoolean("viejo"), p.optBoolean("vivo"));
        if (!radio()) { x.medida = Volumen.retrato(this, p.optLong("id"), () -> ui.post(() -> { if (vivo == this) { ponerVolumen(); contarSonido(pista()); } })); x.b = Volumen.bandas(x.medida); } s.suenaPropia(x);
    }
    private void pintar(long pos) {
        JSONObject p = pista();
        if (p != null) {
            MediaMetadata.Builder m = new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, titulo(p)).putString(MediaMetadata.METADATA_KEY_ARTIST, segunda(p)).putString(MediaMetadata.METADATA_KEY_ALBUM, p.optString("al")).putLong(MediaMetadata.METADATA_KEY_DURATION, duracion());
            if (arte != null) m.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, arte);
            sesion.setMetadata(m.build());
        }
        sesion.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_SEEK_TO | PlaybackState.ACTION_STOP | PlaybackState.ACTION_PLAY_FROM_MEDIA_ID | PlaybackState.ACTION_PLAY_FROM_SEARCH)
            .setState(!quiere ? PlaybackState.STATE_PAUSED : lista && !espera ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_BUFFERING, pos, 1f).build());
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(AVISO, notificacion()); Widget.pintar(this, p, quiere, arte); contarSonido(p);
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
        return b.setSmallIcon(R.drawable.aviso).setContentTitle(p == null ? "Like Music" : titulo(p)).setContentText(p == null ? "" : segunda(p)).setLargeIcon(arte)
            .setContentIntent(abrir()).setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(quiere).setShowWhen(false)
            .addAction(accion(R.drawable.ic_ant, Idioma.texto(this, R.string.w_ant), "anterior")).addAction(quiere ? accion(R.drawable.ic_pausa, Idioma.texto(this, R.string.w_pausar), "alternar") : accion(R.drawable.ic_play, Idioma.texto(this, R.string.w_play), "alternar")).addAction(accion(R.drawable.ic_sig, Idioma.texto(this, R.string.w_sig), "siguiente"))
            .setStyle(new Notification.MediaStyle().setMediaSession(sesion.getSessionToken()).setShowActionsInCompactView(0, 1, 2)).build();
    }

    @Override public void onTaskRemoved(Intent x) { if (!quiere) stopSelf(); }
    @SuppressWarnings("deprecation")
    @Override public void onDestroy() {
        cerrarCuenta(); guardada = posicion(); guardar(); soltar(); dejarRed(); ui.removeCallbacksAndMessages(null); Widget.pintar(this, pista(), false, arte); soltarSale(); soltarSiguiente(); finAlarma(); Sonido.de(this).suenaPropia(null); Sonido.de(this).sesionPropia(0);
        if (mp != null) { mp.release(); mp = null; }
        audio.abandonAudioFocus(foco); unregisterReceiver(ruido); sesion.release();
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(AVISO);
        if (vivo == this) vivo = null;
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent x) { return x != null && "carro".equals(x.getAction()) ? new android.os.Binder() : null; }
    /** Para el tablero del carro: la sesión que ya maneja la música. */
    static MediaSession.Token ficha() { return vivo == null ? null : vivo.sesion.getSessionToken(); }
    /** Suena lo que escogieron o pidieron en el tablero. */
    private void desdeCarro(JSONObject o) { if (o == null) return; ordenes.add(o); try { iniciar(this); } catch (IllegalStateException e) { for (JSONObject y; (y = ordenes.poll()) != null; ) hacer(y); } }
}
