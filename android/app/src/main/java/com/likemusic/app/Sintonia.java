package com.likemusic.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.media.MediaCodec;
import android.media.MediaFormat;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayDeque;

/**
 * El sintonizador: baja la emisora, guarda unos segundos por si la red se atrasa y la entrega al sistema. Si se cae la conexión, vuelve solo.
 * Se maneja como un MediaPlayer. Lo que no es MP3 ni AAC se lo devuelve a ServicioMusica, que lo abre con el reproductor del sistema.
 */
final class Sintonia extends MediaPlayer {
    interface Oyente { void dice(String todo); void espera(boolean si); }
    /** Códigos de error: que lo intente el sistema · no hay cómo llegar · contestó, pero sin sonido. */
    static final int AJENO = 9001, SIN_LLEGAR = 9002, SIN_SONIDO = 9003;
    private static final long ARRANQUE = 1_200_000, REPUESTO = 2_500_000, TOPE = 25_000_000;
    private static final int[] PAUSAS = {400, 1000, 2000, 4000, 8000, 15000, 30000};

    private final Handler ui = new Handler(Looper.getMainLooper()); private final Oyente oyente; private final Object llave = new Object();
    private final ArrayDeque<Tramas.Trama> cola = new ArrayDeque<>(); private long guardado; private boolean bajando = true;
    private OnPreparedListener alListo; private OnErrorListener alFallo; private String url; private AudioAttributes attr; private int sesion;
    private volatile boolean vivo = true, toca; private volatile Corriente corriente; private volatile AudioTrack salida; private volatile float volumen = 1; private PowerManager.WakeLock despierto;
    /** La dirección a la que se llegó después de las vueltas: sirve para el reproductor del sistema. */
    volatile String llego = "";
    /** Otra dirección de la misma emisora, por si la primera no contesta. */
    String otra = "";
    /** Cada vez que la red falla, la próxima reserva es más grande. */
    private long repuesto = REPUESTO; private volatile String pendiente; private volatile boolean anuncia; private boolean reconecta;
    /** Los últimos doce segundos, en un canal, para reconocer la canción sin micrófono. */
    private static volatile Sintonia ultima; private short[] aro = new short[0]; private int aroVa, aroHz, junta, juntas; private long aroTotal;
    private final ArrayDeque<Object[]> niveles = new ArrayDeque<>(); private final float[] cuadro = new float[1024]; private int cuadroVa; private volatile long escritos;

    Sintonia(Oyente o) { oyente = o; }
    @Override public void setOnPreparedListener(OnPreparedListener l) { alListo = l; }
    @Override public void setOnErrorListener(OnErrorListener l) { alFallo = l; }
    @Override public void setAudioSessionId(int s) { sesion = s; }
    @Override public void setAudioAttributes(AudioAttributes a) { attr = a; }
    @Override public void setWakeMode(Context c, int modo) { despierto = ((PowerManager) c.getSystemService(Context.POWER_SERVICE)).newWakeLock(modo, "likemusic:radio"); despierto.setReferenceCounted(false); }
    @Override public void setDataSource(Context c, Uri u) { url = u.toString(); }
    @Override public void setVolume(float a, float b) { volumen = a; AudioTrack s = salida; if (s != null) try { s.setVolume(a); } catch (IllegalStateException e) { /* se estaba cerrando */ } }
    @Override public boolean isPlaying() { return toca; }
    @Override public int getDuration() { return 0; }
    @Override public int getCurrentPosition() { return 0; }
    @Override public void seekTo(int ms) { }
    @Override public void prepareAsync() { if (despierto != null) despierto.acquire(12 * 3600_000L); new Thread(this::bajar, "radio-baja").start(); new Thread(this::preguntar, "radio-letrero").start(); new Thread(this::sonar, "radio-suena").start(); }
    @Override public void start() { synchronized (llave) { toca = true; llave.notifyAll(); } ultima = this; Vista.propia(true); ui.removeCallbacks(mostrar); ui.post(mostrar); }
    @Override public void pause() { toca = false; }
    @Override public void release() {
        synchronized (llave) { vivo = false; toca = false; llave.notifyAll(); } ui.removeCallbacksAndMessages(null); if (ultima == this) { ultima = null; Vista.propia(false); } if (despierto != null) despierto.release();
        Corriente c = corriente; if (c != null) new Thread(c::close).start(); // cerrar una conexión toca la red: no va en el hilo de la pantalla
        super.release();
    }
    private void avisar(Runnable r) { ui.post(() -> { if (vivo) r.run(); }); }
    private void fallar(int que) { avisar(() -> { if (alFallo != null) alFallo.onError(this, que, 0); }); }

    /** Cambió la red (de wifi a datos, o volvió la señal): se conecta otra vez ya, sin esperar a que la conexión vieja se muera. */
    void otraRed() { synchronized (llave) { reconecta = true; llave.notifyAll(); } Corriente c = corriente; if (c != null) new Thread(c::close).start(); }

    // ---- Lo que se oye ----
    /** Cuánto falta, en milisegundos, para que se oiga lo último que se entregó. */
    private long enSalida() { AudioTrack s = salida; if (s == null || hzSalida == 0) return 0; try { return Math.max(0, Math.min(3000, (escritos - (s.getPlaybackHeadPosition() & 0xFFFFFFFFL)) * 1000 / hzSalida)); } catch (IllegalStateException e) { return 0; } }
    private void recordar(int bytes, int canales, int hz) {
        boolean chico = ByteOrder.nativeOrder() == ByteOrder.LITTLE_ENDIAN, mira = Vista.mira(); int entre = Math.max(1, Math.round(hz / 11025f)), lejos = hz / 20; if (aroHz != hz / entre) { aroHz = hz / entre; synchronized (this) { aro = new short[aroHz * 12]; aroVa = 0; aroTotal = 0; } } long n = escritos;
        for (int p = 0; p + 1 < bytes; n++) {
            int m = 0; for (int c = 0; c < canales; c++, p += 2) m += chico ? lote[p] & 255 | lote[p + 1] << 8 : lote[p + 1] & 255 | lote[p] << 8; m /= canales;
            junta += m; if (++juntas == entre) { aro[aroVa] = (short) (junta / entre); aroVa = (aroVa + 1) % aro.length; aroTotal++; junta = juntas = 0; }
            if (!mira) continue; long q = n % lejos; if (q < 1024) { cuadro[(int) q] = m / 32768f; if (q == 0) cuadroVa = 0; if (++cuadroVa == 1024 && q == 1023) { int[] b = Vista.medir(cuadro, hz); synchronized (niveles) { if (niveles.size() < 80) niveles.add(new Object[]{n, b}); } } }
        }
    }
    /** Los niveles salen a la pantalla cuando ese pedazo de sonido de verdad se oye. */
    private final Runnable mostrar = new Runnable() { @Override public void run() {
        if (!vivo) return; AudioTrack s = salida; int[] b = null; if (s != null && Vista.mira()) { long va; try { va = s.getPlaybackHeadPosition() & 0xFFFFFFFFL; } catch (IllegalStateException e) { va = 0; } synchronized (niveles) { while (!niveles.isEmpty() && (Long) niveles.peek()[0] <= va) b = (int[]) niveles.poll()[1]; } }
        if (b != null) Vista.niveles(b); ui.postDelayed(this, Vista.mira() ? 40 : 500);
    } };
    /** Cuatro bytes con las muestras por segundo y después el sonido, en 16 bits. */
    static byte[] oido() {
        Sintonia s = ultima; if (s == null) return null; synchronized (s) { int n = (int) Math.min(s.aro.length, s.aroTotal); if (n < s.aroHz * 5) return null; ByteBuffer b = ByteBuffer.allocate(4 + n * 2).order(ByteOrder.LITTLE_ENDIAN); b.putInt(s.aroHz); int de = (s.aroVa - n + s.aro.length) % s.aro.length; for (int i = 0; i < n; i++) b.putShort(s.aro[(de + i) % s.aro.length]); return b.array(); }
    }
    /** Si en el sonido no viene el nombre de la canción, se mira en la página del servidor. */
    private void preguntar() {
        Cartelera.Sitio s = new Cartelera.Sitio(); String antes = ""; long falta = 9000;
        while (vivo && !s.muda) { synchronized (llave) { long fin = System.nanoTime() + falta * 1_000_000L; while (vivo && System.nanoTime() < fin) try { llave.wait(Math.max(1, (fin - System.nanoTime()) / 1_000_000L)); } catch (InterruptedException e) { return; } } if (!vivo || anuncia) return; if (llego.isEmpty()) continue; falta = 15000; String t = Cartelera.leer(llego, s); if (vivo && !anuncia && !t.isEmpty() && !t.equals(antes)) { antes = t; avisar(() -> oyente.dice(t)); } }
    }

    // ---- Bajar ----
    private void bajar() {
        int intento = 0; boolean sono = false;
        while (vivo) {
            int por = SIN_LLEGAR; long antes = System.nanoTime();
            try (Corriente c = Corriente.abrir(!sono && intento % 2 == 1 && !otra.isEmpty() ? otra : url, t -> { if (!t.isEmpty()) { anuncia = true; pendiente = t; } })) {
                corriente = c; llego = c.url; Tramas q = new Tramas(); byte[] b = new byte[8192];
                while (vivo) {
                    int n = c.leer(b); if (n < 0) break; q.meter(b, n);
                    for (Tramas.Trama t; (t = q.sacar()) != null; ) { sono = true; guardar(t); }
                    if (q.perdidos > 250_000) { if (sono) break; fallar(AJENO); return; }
                }
                if (System.nanoTime() - antes > 10_000_000_000L) intento = 0;
            }
            catch (Corriente.PorPedazos e) { llego = e.url; fallar(AJENO); return; }
            catch (Corriente.SinSonido e) { por = SIN_SONIDO; }
            catch (IOException | RuntimeException e) { if (System.nanoTime() - antes > 25_000_000_000L) intento = 0; }
            corriente = null; if (!vivo) return;
            // Si nunca sonó, no se insiste tanto: es mejor decirlo pronto.
            if (intento >= (sono ? PAUSAS.length : por == SIN_SONIDO ? 1 : 2)) { synchronized (llave) { bajando = false; llave.notifyAll(); } fallar(por); return; }
            synchronized (llave) { try { if (!reconecta) llave.wait(PAUSAS[intento]); } catch (InterruptedException e) { return; } if (reconecta) { reconecta = false; intento = 0; } else intento++; }
        }
    }
    private void guardar(Tramas.Trama t) {
        String di = pendiente; if (di != null) { pendiente = null; t.titulo = di; } synchronized (llave) { while (vivo && guardado > TOPE) try { llave.wait(500); } catch (InterruptedException e) { return; } cola.add(t); guardado += t.us; llave.notifyAll(); }
    }
    private Tramas.Trama tomar(long ms) {
        synchronized (llave) { if (cola.isEmpty() && vivo) try { llave.wait(ms); } catch (InterruptedException e) { return null; } Tramas.Trama t = cola.poll(); if (t != null) { guardado -= t.us; llave.notifyAll(); } return t; }
    }
    /** Espera a tener unos segundos guardados. */
    private void llenar(long us) { synchronized (llave) { while (vivo && bajando && guardado < us) try { llave.wait(500); } catch (InterruptedException e) { return; } } }

    // ---- Sonar ----
    private void sonar() {
        android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO); MediaCodec k = null; Tramas.Formato f = null;
        try {
            llenar(ARRANQUE); if (!vivo || !bajando) return; avisar(() -> { if (alListo != null) alListo.onPrepared(this); });
            synchronized (llave) { while (vivo && !toca) llave.wait(); }
            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo(); long us = 0; Tramas.Trama t = null; long seco = 0;
            while (vivo) {
                if (t == null) t = tomar(20);
                if (t == null) {
                    // Se acabó lo guardado: lo que queda en la salida alcanza para un momento. Después se avisa y se junta otra vez.
                    if (seco == 0) seco = System.nanoTime(); else if (System.nanoTime() - seco > 700_000_000L) { avisar(() -> oyente.espera(true)); llenar(repuesto); repuesto = Math.min(9_000_000, repuesto * 3 / 2); if (!vivo || !bajando) return; avisar(() -> oyente.espera(false)); seco = 0; }
                } else { seco = 0; if (t.titulo != null) { String di = t.titulo; t.titulo = null; ui.postDelayed(() -> { if (vivo) oyente.dice(di); }, enSalida()); } }
                if (t != null && !t.f.igual(f)) { if (k != null) { k.release(); k = null; } k = abrir(t.f); f = t.f; }
                if (k == null) continue;
                if (t != null) {
                    int i = k.dequeueInputBuffer(5000);
                    if (i >= 0) { ByteBuffer b = k.getInputBuffer(i); if (b != null && b.capacity() >= t.d.length) { b.clear(); b.put(t.d); k.queueInputBuffer(i, 0, t.d.length, us, 0); } else k.queueInputBuffer(i, 0, 0, us, 0); us += t.us; t = null; }
                }
                for (int o; vivo && (o = k.dequeueOutputBuffer(info, t == null ? 0 : 5000)) >= 0; ) { ByteBuffer b = k.getOutputBuffer(o); if (b != null && info.size > 0) escribir(b, info, k.getOutputFormat()); k.releaseOutputBuffer(o, false); }
            }
        } catch (InterruptedException e) { /* se cerró */ }
        catch (IOException | RuntimeException e) { if (vivo) fallar(AJENO); }
        finally { AudioTrack s = salida; salida = null; if (s != null) s.release(); if (k != null) k.release(); }
    }
    private static MediaCodec abrir(Tramas.Formato f) throws IOException {
        MediaFormat m = MediaFormat.createAudioFormat(f.mime, f.hz, f.canales); if (f.clave != null) m.setByteBuffer("csd-0", ByteBuffer.wrap(f.clave)); m.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
        MediaCodec k = MediaCodec.createDecoderByType(f.mime); try { k.configure(m, null, null, 0); k.start(); return k; } catch (RuntimeException e) { k.release(); throw e; }
    }
    private int hzSalida, caSalida; private byte[] lote = new byte[0];
    private void escribir(ByteBuffer b, MediaCodec.BufferInfo info, MediaFormat f) {
        int hz = f.getInteger(MediaFormat.KEY_SAMPLE_RATE), ca = f.getInteger(MediaFormat.KEY_CHANNEL_COUNT); boolean decimal = f.containsKey(MediaFormat.KEY_PCM_ENCODING) && f.getInteger(MediaFormat.KEY_PCM_ENCODING) == AudioFormat.ENCODING_PCM_FLOAT;
        if (salida == null || hz != hzSalida || ca != caSalida) armar(hz, ca);
        b.position(info.offset); b.limit(info.offset + info.size); b.order(ByteOrder.nativeOrder()); int paso = (decimal ? 4 : 2) * ca, n = b.remaining() / paso, z = Math.min(2, ca); if (lote.length < n * z * 2) lote = new byte[n * z * 2]; int v = 0;
        for (int i = 0; i < n; i++) for (int c = 0; c < ca; c++) { int s = decimal ? Math.round(Math.max(-1, Math.min(1, b.getFloat())) * 32767) : b.getShort(); if (c < z) { boolean chico = ByteOrder.nativeOrder() == ByteOrder.LITTLE_ENDIAN; lote[v++] = (byte) (chico ? s : s >> 8); lote[v++] = (byte) (chico ? s >> 8 : s); } }
        recordar(v, z, hz); for (int va = 0; va < v && vivo; ) { AudioTrack s = salida; int w = s.write(lote, va, v - va, AudioTrack.WRITE_BLOCKING); if (w < 0) { if (w == AudioTrack.ERROR_DEAD_OBJECT) { armar(hz, ca); continue; } throw new IllegalStateException("salida " + w); } va += w; escritos += w / (2 * z); if (w == 0) return; }
    }
    private void armar(int hz, int ca) {
        AudioTrack v = salida; salida = null; if (v != null) v.release(); hzSalida = hz; caSalida = ca; int forma = ca == 1 ? AudioFormat.CHANNEL_OUT_MONO : AudioFormat.CHANNEL_OUT_STEREO, min = AudioTrack.getMinBufferSize(hz, forma, AudioFormat.ENCODING_PCM_16BIT);
        AudioTrack s = new AudioTrack.Builder().setAudioAttributes(attr).setAudioFormat(new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(hz).setChannelMask(forma).build()).setBufferSizeInBytes(Math.max(min, hz * Math.min(2, ca) * 2)).setSessionId(sesion).setTransferMode(AudioTrack.MODE_STREAM).build();
        s.setVolume(volumen); s.play(); escritos = 0; synchronized (niveles) { niveles.clear(); } salida = s;
    }
}
