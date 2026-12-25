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
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Cuánto hay que bajar cada canción para que todas suenen parejas. Misma regla que web/js/sonido.js. */
final class Volumen {
    private static final double REFERENCIA = -18;
    private static final Pattern ANOTADA = Pattern.compile("replaygain_track_gain[^-+\\d]{0,6}([-+]?\\d{1,2}(?:\\.\\d+)?)", Pattern.CASE_INSENSITIVE);
    private static final ExecutorService hilo = Executors.newSingleThreadExecutor();
    private static final Set<Long> midiendo = new HashSet<>();
    private Volumen() { }

    private static SharedPreferences datos(Context c) { return c.getSharedPreferences("volumen", Context.MODE_PRIVATE); }

    /** Decibeles (cero o menos). Si no se ha medido devuelve 0, lo mide aparte y avisa al terminar. Se llama desde el hilo principal. */
    static float de(Context c, long id, Runnable listo) {
        float v = datos(c).getFloat(String.valueOf(id), Float.NaN); if (!Float.isNaN(v)) return v;
        if (midiendo.add(id)) { Context app = c.getApplicationContext(); hilo.execute(() -> { datos(app).edit().putFloat(String.valueOf(id), medir(app, id)).apply(); listo.run(); }); }
        return 0;
    }
    private static float ajuste(double db) { return (float) Math.max(-15, Math.min(0, db)); }

    private static float medir(Context c, long id) {
        Uri u = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id);
        try {
            Double g = anotada(c, u); if (g != null) return ajuste(g);
            Double m = medio(c, u); return m == null ? 0 : ajuste(REFERENCIA - m);
        } catch (IOException | RuntimeException e) { return 0; } // formato que no se deja medir: queda a su volumen
    }
    private static Double anotada(Context c, Uri u) throws IOException {
        try (InputStream in = c.getContentResolver().openInputStream(u)) {
            if (in == null) return null; StringBuilder s = new StringBuilder(); byte[] b = new byte[16384];
            for (int t = 0, n; t < 131072 && (n = in.read(b)) > 0; t += n) for (int i = 0; i < n; i++) if (b[i] != 0) s.append((char) (b[i] & 255));
            Matcher m = ANOTADA.matcher(s); return m.find() ? Double.valueOf(m.group(1).toLowerCase(Locale.ROOT)) : null;
        }
    }
    /** Decodifica tres trozos de seis segundos: basta para saber qué tan fuerte es y no gasta batería. */
    private static Double medio(Context c, Uri u) throws IOException {
        MediaExtractor x = new MediaExtractor(); MediaCodec k = null; List<Double> bloques = new ArrayList<>();
        try {
            x.setDataSource(c, u, null); MediaFormat f = null; String mime = "";
            for (int i = 0; i < x.getTrackCount(); i++) { MediaFormat y = x.getTrackFormat(i); mime = String.valueOf(y.getString(MediaFormat.KEY_MIME)); if (mime.startsWith("audio/")) { x.selectTrack(i); f = y; break; } }
            if (f == null) return null;
            long dur = f.containsKey(MediaFormat.KEY_DURATION) ? f.getLong(MediaFormat.KEY_DURATION) : 0;
            k = MediaCodec.createDecoderByType(mime); k.configure(f, null, null, 0); k.start();
            for (double donde : dur > 30_000_000L ? new double[]{.2, .5, .75} : new double[]{0}) {
                x.seekTo((long) (dur * donde), MediaExtractor.SEEK_TO_CLOSEST_SYNC); k.flush(); trozo(x, k, f, bloques);
            }
        } finally { if (k != null) k.release(); x.release(); }
        if (bloques.isEmpty()) return null;
        double corte = promedio(bloques, 0) / 10; return 10 * Math.log10(promedio(bloques, corte));
    }
    private static double promedio(List<Double> l, double corte) { double s = 0; int n = 0; for (double e : l) if (e >= corte) { s += e; n++; } return s / Math.max(1, n); }

    private static void trozo(MediaExtractor x, MediaCodec k, MediaFormat entrada, List<Double> bloques) {
        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo(); MediaFormat f = entrada; boolean fin = false; double suma = 0; long n = 0, total = 0; long limite = System.currentTimeMillis() + 8000;
        while (System.currentTimeMillis() < limite) {
            if (!fin) {
                int i = k.dequeueInputBuffer(5000);
                if (i >= 0) {
                    ByteBuffer b = k.getInputBuffer(i); int m = b == null ? -1 : x.readSampleData(b, 0);
                    if (m < 0) { fin = true; k.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); } else { k.queueInputBuffer(i, 0, m, x.getSampleTime(), 0); x.advance(); }
                }
            }
            int o = k.dequeueOutputBuffer(info, 5000);
            if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { f = k.getOutputFormat(); continue; }
            if (o < 0) continue;
            ByteBuffer b = k.getOutputBuffer(o); int hz = f.getInteger(MediaFormat.KEY_SAMPLE_RATE) * f.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
            boolean decimal = f.containsKey(MediaFormat.KEY_PCM_ENCODING) && f.getInteger(MediaFormat.KEY_PCM_ENCODING) == AudioFormat.ENCODING_PCM_FLOAT;
            if (b != null) {
                b.position(info.offset); b.limit(info.offset + info.size); b.order(ByteOrder.nativeOrder());
                while (b.remaining() >= (decimal ? 4 : 2)) {
                    double v = decimal ? b.getFloat() : b.getShort() / 32768.0; suma += v * v; total++;
                    if (++n >= hz * 2L / 5) { double e = suma / n; if (e > 1e-5) bloques.add(e); suma = 0; n = 0; }
                }
            }
            k.releaseOutputBuffer(o, false);
            if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0 || total >= hz * 6L) return;
        }
    }
}
