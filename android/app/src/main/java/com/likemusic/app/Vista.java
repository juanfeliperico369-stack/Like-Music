package com.likemusic.app;

import android.media.audiofx.Visualizer;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Le cuenta a las escenas cómo se mueve el sonido ahora mismo, venga de la app que venga. Solo mira niveles: no graba. */
final class Vista {
    private static final int BARRAS = 16; private static Visualizer v;
    private Vista() { }

    static boolean poner(boolean si) {
        if (v != null) { try { v.setEnabled(false); v.release(); } catch (RuntimeException e) { /* ya no existía */ } v = null; }
        if (!si) return true;
        try {
            v = new Visualizer(0); v.setCaptureSize(Math.min(1024, Visualizer.getCaptureSizeRange()[1])); v.setScalingMode(Visualizer.SCALING_MODE_NORMALIZED);
            v.setDataCaptureListener(new Visualizer.OnDataCaptureListener() {
                @Override public void onWaveFormDataCapture(Visualizer x, byte[] o, int hz) { }
                @Override public void onFftDataCapture(Visualizer x, byte[] f, int mhz) { contar(f, mhz / 1000); }
            }, Math.min(20000, Visualizer.getMaxCaptureRate()), false, true);
            v.setEnabled(true); return true;
        } catch (RuntimeException | UnsatisfiedLinkError e) { v = null; return false; }
    }
    private static void contar(byte[] f, int hz) {
        int n = f.length / 2; double[] s = new double[BARRAS]; int[] m = new int[BARRAS];
        for (int k = 1; k < n; k++) { double x = (double) k * hz / f.length; int b = (int) Math.floor(Math.log(x / 40) / Math.log(400) * BARRAS); if (b < 0) b = 0; if (b >= BARRAS) continue; s[b] += Math.hypot(f[2 * k], f[2 * k + 1]); m[b]++; }
        JSONArray l = new JSONArray(); for (int b = 0; b < BARRAS; b++) l.put(m[b] == 0 ? 0 : (int) Math.min(100, s[b] / m[b] * (1 + b * .22) * 1.1));
        try { MainActivity.emitir("vista", new JSONObject().put("b", l)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
}
