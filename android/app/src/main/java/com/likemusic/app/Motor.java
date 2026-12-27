package com.likemusic.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/**
 * Reproductor propio, para cuando se mueven las capas: abre el archivo, lo pasa por Capas y lo entrega al sistema.
 * Se deja manejar igual que un MediaPlayer, así ServicioMusica no distingue cuál está usando.
 */
final class Motor extends MediaPlayer {
    private static final int LOTE = 2048;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Object llave = new Object();
    private final float[] ganancias = {1, 1, 1, 1};
    private OnPreparedListener alListo; private OnCompletionListener alFin; private OnErrorListener alFallo;
    private Context c; private Uri uri; private AudioAttributes attr; private int sesion;
    private MediaExtractor x; private MediaCodec k; private volatile AudioTrack salida; private Capas capas; private Fino fino; private final boolean separa; private final int retraso; private volatile int que;
    private volatile boolean vivo = true, toca, acabo; private volatile long pedido = -1, baseMs; private volatile int hz = 44100;
    private volatile float volumen = 1; private volatile PlaybackParams ritmo; private long durMs; private MediaPlayer sigue; private PowerManager.WakeLock despierto;

    /** separa: si hay que separar la canción en capas. Sin eso solo pasa por Fino, que casi no gasta ni agrega retraso. */
    Motor(boolean separa) { this.separa = separa; retraso = separa ? Capas.RETRASO : 0; }
    void fino(int q) { que = q; Fino f = fino; if (f != null) f.poner(q); }

    // ---- Lo mismo que ofrece MediaPlayer ----
    @Override public void setOnPreparedListener(OnPreparedListener l) { alListo = l; }
    @Override public void setOnCompletionListener(OnCompletionListener l) { alFin = l; }
    @Override public void setOnErrorListener(OnErrorListener l) { alFallo = l; }
    @Override public void setAudioSessionId(int s) { sesion = s; }
    @Override public void setAudioAttributes(AudioAttributes a) { attr = a; }
    @Override public void setWakeMode(Context c, int modo) { despierto = ((PowerManager) c.getSystemService(Context.POWER_SERVICE)).newWakeLock(modo, "likemusic:capas"); despierto.setReferenceCounted(false); }
    @Override public void setDataSource(Context c, Uri u) { this.c = c.getApplicationContext(); uri = u; }
    @Override public void setNextMediaPlayer(MediaPlayer m) { sigue = m; }
    @Override public void setVolume(float a, float b) { volumen = a; AudioTrack s = salida; if (s != null) try { s.setVolume(a); } catch (IllegalStateException e) { /* se estaba cerrando */ } }
    @Override public void setPlaybackParams(PlaybackParams p) { ritmo = p; AudioTrack s = salida; if (s != null) try { s.setPlaybackParams(p); } catch (IllegalArgumentException | IllegalStateException e) { /* el celular no acepta ese ritmo */ } }
    @Override public boolean isPlaying() { return toca && !acabo; }
    @Override public int getDuration() { return (int) durMs; }
    @Override public int getCurrentPosition() {
        long p = pedido; if (p >= 0) return (int) p; AudioTrack s = salida; if (s == null) return (int) baseMs;
        try { return (int) Math.min(durMs, baseMs + (s.getPlaybackHeadPosition() & 0xffffffffL) * 1000 / hz); } catch (IllegalStateException e) { return (int) baseMs; }
    }
    @Override public void prepareAsync() { new Thread(this::correr, "capas").start(); }
    @Override public void start() { synchronized (llave) { if (acabo) { acabo = false; pedido = 0; } toca = true; llave.notifyAll(); } AudioTrack s = salida; if (s != null) try { s.play(); } catch (IllegalStateException e) { return; } if (despierto != null) despierto.acquire(4 * 3600_000L); }
    @Override public void pause() { toca = false; AudioTrack s = salida; if (s != null) try { s.pause(); } catch (IllegalStateException e) { /* ya cerró */ } if (despierto != null) despierto.release(); }
    @Override public void seekTo(int ms) { synchronized (llave) { pedido = Math.max(0, ms); acabo = false; llave.notifyAll(); } }
    @Override public void release() { synchronized (llave) { vivo = false; toca = false; llave.notifyAll(); } if (despierto != null) despierto.release(); ui.removeCallbacksAndMessages(null); super.release(); }

    void poner(float[] g) { System.arraycopy(g, 0, ganancias, 0, 4); Capas q = capas; if (q != null) q.poner(g); }

    // ---- El hilo que decodifica ----
    private void correr() {
        android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO);
        try { abrir(); ui.post(() -> { if (vivo && alListo != null) alListo.onPrepared(this); }); tocar(); }
        catch (IOException | RuntimeException e) { ui.post(() -> { if (vivo && alFallo != null) alFallo.onError(this, MEDIA_ERROR_UNKNOWN, 0); }); }
        finally { AudioTrack s = salida; salida = null; if (s != null) s.release(); if (k != null) k.release(); if (x != null) x.release(); }
    }
    private void abrir() throws IOException {
        x = new MediaExtractor(); x.setDataSource(c, uri, null); MediaFormat f = null; String mime = "";
        for (int i = 0; i < x.getTrackCount() && f == null; i++) { MediaFormat y = x.getTrackFormat(i); mime = String.valueOf(y.getString(MediaFormat.KEY_MIME)); if (mime.startsWith("audio/")) { x.selectTrack(i); f = y; } }
        if (f == null) throw new IOException("sin audio");
        durMs = f.containsKey(MediaFormat.KEY_DURATION) ? f.getLong(MediaFormat.KEY_DURATION) / 1000 : 0; hz = f.getInteger(MediaFormat.KEY_SAMPLE_RATE);
        k = MediaCodec.createDecoderByType(mime); k.configure(f, null, null, 0); k.start();
    }
    private void armarSalida(int frecuencia) {
        hz = frecuencia; if (separa) { capas = new Capas(hz); capas.poner(ganancias); } fino = new Fino(hz); fino.poner(que); int min = AudioTrack.getMinBufferSize(hz, AudioFormat.CHANNEL_OUT_STEREO, AudioFormat.ENCODING_PCM_FLOAT);
        AudioTrack s = new AudioTrack.Builder().setAudioAttributes(attr).setAudioFormat(new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_FLOAT).setSampleRate(hz).setChannelMask(AudioFormat.CHANNEL_OUT_STEREO).build()).setBufferSizeInBytes(Math.max(min, hz * 8 / 4)).setSessionId(sesion).setTransferMode(AudioTrack.MODE_STREAM).build();
        s.setVolume(volumen); PlaybackParams p = ritmo; if (p != null) try { s.setPlaybackParams(p); } catch (IllegalArgumentException | IllegalStateException e) { /* suena al ritmo normal */ }
        salida = s; if (toca) s.play();
    }
    private void tocar() {
        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo(); MediaFormat f = k.getOutputFormat(); boolean finEntra = false; int tirar = retraso; float[] lote = new float[LOTE * 2]; int van = 0;
        while (vivo) {
            synchronized (llave) { while (vivo && pedido < 0 && (!toca || acabo)) try { llave.wait(); } catch (InterruptedException e) { return; } }
            if (!vivo) return;
            long p = pedido;
            if (p >= 0) {
                x.seekTo(p * 1000, MediaExtractor.SEEK_TO_CLOSEST_SYNC); k.flush(); finEntra = false; van = 0; tirar = retraso;
                AudioTrack s = salida; if (s != null) { s.pause(); s.flush(); if (separa) capas.limpiar(); }
                synchronized (llave) { baseMs = Math.max(0, x.getSampleTime() / 1000); if (pedido == p) pedido = -1; }
                if (s != null && toca) s.play(); continue;
            }
            if (!finEntra) {
                int i = k.dequeueInputBuffer(4000);
                if (i >= 0) { ByteBuffer b = k.getInputBuffer(i); int m = b == null ? -1 : x.readSampleData(b, 0); if (m < 0) { finEntra = true; k.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); } else { k.queueInputBuffer(i, 0, m, x.getSampleTime(), 0); x.advance(); } }
            }
            int o = k.dequeueOutputBuffer(info, 8000);
            if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { f = k.getOutputFormat(); continue; }
            if (o < 0) continue;
            ByteBuffer b = k.getOutputBuffer(o); int canales = f.getInteger(MediaFormat.KEY_CHANNEL_COUNT), tasa = f.getInteger(MediaFormat.KEY_SAMPLE_RATE);
            boolean decimal = f.containsKey(MediaFormat.KEY_PCM_ENCODING) && f.getInteger(MediaFormat.KEY_PCM_ENCODING) == AudioFormat.ENCODING_PCM_FLOAT;
            if (salida == null) armarSalida(tasa);
            if (b != null) {
                b.position(info.offset); b.limit(info.offset + info.size); b.order(ByteOrder.nativeOrder()); int paso = (decimal ? 4 : 2) * canales;
                while (b.remaining() >= paso && vivo && pedido < 0) {
                    float l = decimal ? b.getFloat() : b.getShort() / 32768f, r = canales > 1 ? (decimal ? b.getFloat() : b.getShort() / 32768f) : l;
                    for (int z = 2; z < canales; z++) if (decimal) b.getFloat(); else b.getShort();
                    lote[2 * van] = l; lote[2 * van + 1] = r; if (++van == LOTE) { tirar = escribir(lote, van, tirar); van = 0; }
                }
            }
            k.releaseOutputBuffer(o, false);
            if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0 && pedido < 0) {
                // Lo que quedó adentro del separador también es música.
                for (int falta = retraso + van; falta > 0 && vivo && pedido < 0; falta -= LOTE) { java.util.Arrays.fill(lote, 2 * van, lote.length, 0); tirar = escribir(lote, Math.min(LOTE, Math.max(van, falta)), tirar); van = 0; }
                esperarFin();
            }
        }
    }
    /** Pasa el lote por las capas y lo entrega. Las primeras muestras son el arranque del separador y no se tocan. */
    private int escribir(float[] d, int n, int tirar) {
        if (separa) capas.pasar(d, n); fino.pasar(d, 0, n); int de = Math.min(tirar, n); int va = de * 2;
        while (va < n * 2 && vivo && pedido < 0) {
            AudioTrack s = salida; int w = s.write(d, va, n * 2 - va, AudioTrack.WRITE_NON_BLOCKING); if (w < 0) throw new IllegalStateException("salida " + w); va += w;
            if (va < n * 2) synchronized (llave) { try { llave.wait(toca ? 12 : 400); } catch (InterruptedException e) { return 0; } }
        }
        return tirar - de;
    }
    private void esperarFin() {
        long quieta = 0; int antes = -1;
        while (vivo && pedido < 0) {
            AudioTrack s = salida; int en = s.getPlaybackHeadPosition(); if (toca && en == antes && ++quieta > 12) break; if (en != antes) quieta = 0; antes = en;
            if (toca && getCurrentPosition() >= durMs - 15 && durMs > 0 && quieta > 2) break;
            synchronized (llave) { try { llave.wait(25); } catch (InterruptedException e) { return; } }
        }
        if (!vivo || pedido >= 0) return; acabo = true;
        ui.post(() -> { if (!vivo) return; if (sigue != null) try { sigue.start(); } catch (IllegalStateException e) { /* la carga el servicio */ } if (alFin != null) alFin.onCompletion(this); });
    }
}
