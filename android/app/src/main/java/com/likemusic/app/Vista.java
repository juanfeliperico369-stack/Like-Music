package com.likemusic.app;

import android.media.audiofx.Visualizer;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Mira los niveles de lo que sale del celular, venga de la app que venga. Lo usan las escenas y el retrato de las canciones de otras apps. No graba. */
final class Vista {
    private static final int BARRAS = 16; private static Visualizer v;
    private Vista() { }
    interface Listo { void bandas(double[] b); }
    private static boolean escena; private static Listo pide; private static double[] suma; private static int cuadros;

    static boolean poner(boolean si) { escena = si; return poner(); }
    /** La emisora de la app entrega sus propios niveles: no hace falta el permiso de micrófono. */
    private static boolean propia; static boolean mira() { return escena; } static boolean propia() { return propia; }
    static void propia(boolean si) { propia = si; if (escena || !si) poner(); }
    /** Los de la emisora salen apenas se conocen, de a cuatro y cada uno con la hora en que se va a oír: la pantalla los muestra a tiempo y los juegos ven venir las notas. */
    private static JSONArray junto = new JSONArray();
    static synchronized void niveles(long cuando, int[] b) { if (!escena || !propia) return; JSONArray l = new JSONArray(); l.put(cuando); for (int x : b) l.put(x); junto.put(l); if (junto.length() < 4) return; JSONArray s = junto; junto = new JSONArray(); try { MainActivity.emitir("vista", new JSONObject().put("l", s)); } catch (JSONException e) { throw new IllegalStateException(e); } }
    /** Los mismos 16 niveles, medidos de 1.024 muestras en un canal. */
    static int[] medir(float[] x, int hz) {
        int n = x.length; float[] re = new float[n], im = new float[n]; int vuelta = Integer.numberOfLeadingZeros(n) + 1; for (int i = 0; i < n; i++) re[Integer.reverse(i) >>> vuelta] = (float) (x[i] * (.5 - .5 * Math.cos(2 * Math.PI * i / n)));
        for (int l = 2; l <= n; l <<= 1) { int m = l >> 1; for (int j = 0; j < m; j++) { double w = -2 * Math.PI * j / l; float c = (float) Math.cos(w), s = (float) Math.sin(w); for (int a = j; a < n; a += l) { int b = a + m; float p = re[b] * c - im[b] * s, q = re[b] * s + im[b] * c; re[b] = re[a] - p; im[b] = im[a] - q; re[a] += p; im[a] += q; } } }
        double[] s = new double[BARRAS]; int[] m = new int[BARRAS]; for (int k = 1; k < n / 2; k++) { int b = Math.max(0, (int) Math.floor(Math.log((double) k * hz / n / 40) / Math.log(400) * BARRAS)); if (b < BARRAS) { s[b] += Math.hypot(re[k], im[k]); m[b]++; } }
        int[] r = new int[BARRAS]; for (int b = 0; b < BARRAS; b++) r[b] = m[b] == 0 ? b > 0 ? r[b - 1] : 0 : (int) Math.min(200, s[b] / m[b] * (1 + b * .22) * 1.5); return r;
    }
    /** Junta unos 25 segundos de sonido y entrega cuánto hay en cada octava. Se cancela con null. */
    static void retratar(Listo l) { pide = l; suma = new double[10]; cuadros = 0; poner(); }

    private static boolean poner() {
        boolean si = escena && !propia || pide != null; if (si == (v != null)) return true;
        if (!si) { try { v.setEnabled(false); v.release(); } catch (RuntimeException e) { /* ya no existía */ } v = null; return true; }
        try {
            v = new Visualizer(0); v.setCaptureSize(Math.min(1024, Visualizer.getCaptureSizeRange()[1])); v.setScalingMode(Visualizer.SCALING_MODE_NORMALIZED);
            v.setDataCaptureListener(new Visualizer.OnDataCaptureListener() {
                @Override public void onWaveFormDataCapture(Visualizer x, byte[] o, int hz) { }
                @Override public void onFftDataCapture(Visualizer x, byte[] f, int mhz) { if (escena && !propia) contar(f, mhz / 1000); if (pide != null) juntar(f, mhz / 1000); }
            }, Math.min(20000, Visualizer.getMaxCaptureRate()), false, true);
            v.setEnabled(true); return true;
        } catch (RuntimeException | UnsatisfiedLinkError e) { v = null; pide = null; return false; }
    }
    private static void juntar(byte[] f, int hz) {
        double[] s = new double[10]; double todo = 0; int n = f.length / 2;
        for (int k = 1; k < n; k++) { double x = (double) k * hz / f.length, e = f[2 * k] * f[2 * k] + f[2 * k + 1] * f[2 * k + 1]; int b = (int) Math.round(Math.log(x / 1000) / Math.log(2)) + 5; if (b >= 0 && b < 10) s[b] += e; todo += e; }
        if (todo < 50) return; for (int i = 0; i < 10; i++) suma[i] += s[i];
        if (++cuadros < 480) return; double[] r = new double[10]; for (int i = 0; i < 10; i++) r[i] = 10 * Math.log10(suma[i] / cuadros + 1e-3); r[0] = Double.NaN; // el analizador del sistema no distingue lo más grave
        Listo l = pide; pide = null; poner(); l.bandas(r);
    }
    private static void contar(byte[] f, int hz) {
        int n = f.length / 2; double[] s = new double[BARRAS]; int[] m = new int[BARRAS];
        for (int k = 1; k < n; k++) { double x = (double) k * hz / f.length; int b = (int) Math.floor(Math.log(x / 40) / Math.log(400) * BARRAS); if (b < 0) b = 0; if (b >= BARRAS) continue; s[b] += Math.hypot(f[2 * k], f[2 * k + 1]); m[b]++; }
        JSONArray l = new JSONArray(); for (int b = 0; b < BARRAS; b++) l.put(m[b] == 0 ? 0 : (int) Math.min(100, s[b] / m[b] * (1 + b * .22) * 1.1));
        try { MainActivity.emitir("vista", new JSONObject().put("b", l)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
}
