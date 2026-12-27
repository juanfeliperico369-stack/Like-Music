package com.likemusic.app;

import android.content.ContentUris;
import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioFormat;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;
import android.provider.MediaStore;
import java.io.IOException;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** El retrato de cada archivo (Retrato.java) y cuánto hay que bajarlo para que todos suenen parejos. Misma regla que web/js/sonido.js. */
final class Volumen {
    private static final double REFERENCIA = -18;
    private static final Pattern ANOTADA = Pattern.compile("replaygain_track_gain[^-+\\d]{0,6}([-+]?\\d{1,2}(?:\\.\\d+)?)", Pattern.CASE_INSENSITIVE);
    private static final ExecutorService hilo = Executors.newSingleThreadExecutor();
    private static final Set<Long> midiendo = new HashSet<>();
    private Volumen() { }

    private static SharedPreferences datos(Context c) { return c.getSharedPreferences("retrato", Context.MODE_PRIVATE); }

    /** Lo medido: cuánto bajar, volumen, contraste y diez bandas. Null si no se ha medido: lo mide aparte y avisa al terminar. Se llama desde el hilo principal. */
    static double[] retrato(Context c, long id, Runnable listo) {
        double[] v = leer(datos(c).getString(String.valueOf(id), null)); if (v != null) return v;
        if (midiendo.add(id)) { Context app = c.getApplicationContext(); hilo.execute(() -> { datos(app).edit().putString(String.valueOf(id), escribir(medir(app, id))).apply(); listo.run(); }); }
        return null;
    }
    /** Decibeles (cero o menos) para dejarla pareja con las demás. */
    static float de(Context c, long id, Runnable listo) { double[] v = retrato(c, id, listo); return v == null ? 0 : (float) baja(v); }
    /** Con lo medido manda el volumen al que van todas; sin medida, lo que traiga anotado el archivo. */
    static double baja(double[] v) { return ajuste(Double.isNaN(v[1]) ? v[0] + Retrato.REFERENCIA - REFERENCIA : Retrato.REFERENCIA - v[1]); }
    static String escribir(double[] l) { StringBuilder s = new StringBuilder(); for (double v : l) s.append(s.length() > 0 ? ";" : "").append(Double.isNaN(v) ? "" : String.valueOf(v)); return s.toString(); }
    static double[] leer(String s) {
        if (s == null) return null; String[] x = s.split(";", -1); double[] r = new double[13]; if (x.length != 13) return null;
        try { for (int i = 0; i < 13; i++) r[i] = x[i].isEmpty() ? Double.NaN : Double.parseDouble(x[i]); } catch (NumberFormatException e) { return null; } return r;
    }
    /** Las diez bandas, o null si el archivo no se dejó medir. */
    static double[] bandas(double[] r) { return r == null || Double.isNaN(r[1]) ? null : java.util.Arrays.copyOfRange(r, 3, 13); }
    private static double ajuste(double db) { return Math.max(-15, Math.min(0, db)); }

    private static double[] medir(Context c, long id) {
        Uri u = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id); double[] r = new double[13]; java.util.Arrays.fill(r, Double.NaN); r[0] = 0;
        try {
            double[] m = medio(c, u); if (m != null) { System.arraycopy(m, 0, r, 1, 12); r[0] = ajuste(REFERENCIA - m[0]); }
            Double g = anotada(c, u); if (g != null) r[0] = ajuste(g); // el volumen que ya trae anotado el archivo manda
        } catch (IOException | RuntimeException e) { /* formato que no se deja medir: queda a su volumen */ }
        return r;
    }
    private static Double anotada(Context c, Uri u) throws IOException {
        try (InputStream in = c.getContentResolver().openInputStream(u)) {
            if (in == null) return null; StringBuilder s = new StringBuilder(); byte[] b = new byte[16384];
            for (int t = 0, n; t < 131072 && (n = in.read(b)) > 0; t += n) for (int i = 0; i < n; i++) if (b[i] != 0) s.append((char) (b[i] & 255));
            Matcher m = ANOTADA.matcher(s); return m.find() ? Double.valueOf(m.group(1).toLowerCase(Locale.ROOT)) : null;
        }
    }
    /** Decodifica cinco trozos de cinco segundos: basta para el retrato y no gasta batería. */
    private static double[] medio(Context c, Uri u) throws IOException {
        MediaExtractor x = new MediaExtractor(); MediaCodec k = null; Retrato.Medidor[] m = new Retrato.Medidor[1];
        try {
            x.setDataSource(c, u, null); MediaFormat f = null; String mime = "";
            for (int i = 0; i < x.getTrackCount(); i++) { MediaFormat y = x.getTrackFormat(i); mime = String.valueOf(y.getString(MediaFormat.KEY_MIME)); if (mime.startsWith("audio/")) { x.selectTrack(i); f = y; break; } }
            if (f == null) return null;
            long dur = f.containsKey(MediaFormat.KEY_DURATION) ? f.getLong(MediaFormat.KEY_DURATION) : 0;
            k = MediaCodec.createDecoderByType(mime); k.configure(f, null, null, 0); k.start();
            for (double donde : dur > 30_000_000L ? Retrato.TROZOS : new double[]{0}) { x.seekTo((long) (dur * donde), MediaExtractor.SEEK_TO_CLOSEST_SYNC); k.flush(); trozo(x, k, f, m); }
        } finally { if (k != null) k.release(); x.release(); }
        return m[0] == null ? null : m[0].fin();
    }

    private static void trozo(MediaExtractor x, MediaCodec k, MediaFormat entrada, Retrato.Medidor[] m) {
        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo(); MediaFormat f = entrada; boolean fin = false; long total = 0; long limite = System.currentTimeMillis() + 8000;
        while (System.currentTimeMillis() < limite) {
            if (!fin) {
                int i = k.dequeueInputBuffer(5000);
                if (i >= 0) {
                    ByteBuffer b = k.getInputBuffer(i); int n = b == null ? -1 : x.readSampleData(b, 0);
                    if (n < 0) { fin = true; k.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); } else { k.queueInputBuffer(i, 0, n, x.getSampleTime(), 0); x.advance(); }
                }
            }
            int o = k.dequeueOutputBuffer(info, 5000);
            if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { f = k.getOutputFormat(); continue; }
            if (o < 0) continue;
            ByteBuffer b = k.getOutputBuffer(o); int hz = f.getInteger(MediaFormat.KEY_SAMPLE_RATE), can = Math.max(1, f.getInteger(MediaFormat.KEY_CHANNEL_COUNT));
            boolean decimal = f.containsKey(MediaFormat.KEY_PCM_ENCODING) && f.getInteger(MediaFormat.KEY_PCM_ENCODING) == AudioFormat.ENCODING_PCM_FLOAT;
            if (m[0] == null) m[0] = new Retrato.Medidor(hz);
            if (b != null) {
                b.position(info.offset); b.limit(info.offset + info.size); b.order(ByteOrder.nativeOrder()); int ancho = (decimal ? 4 : 2) * can;
                while (b.remaining() >= ancho) { double izq = 0, der = 0; for (int i = 0; i < can; i++) { double v = decimal ? b.getFloat() : b.getShort() / 32768.0; if (i == 0) izq = der = v; else if (i == 1) der = v; } m[0].meter(izq, der); total++; }
            }
            k.releaseOutputBuffer(o, false);
            if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0 || total >= (long) hz * Retrato.DURA_TROZO) return;
        }
    }
}
