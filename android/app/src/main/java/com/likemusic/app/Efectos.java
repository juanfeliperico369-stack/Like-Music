package com.likemusic.app;

import android.media.audiofx.AudioEffect;
import android.media.audiofx.DynamicsProcessing;
import android.media.audiofx.Equalizer;
import android.media.audiofx.LoudnessEnhancer;
import android.media.audiofx.Virtualizer;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Los efectos del sistema sobre una sesión de sonido. La sesión 0 es la mezcla completa: todo lo que suena en el celular. */
final class Efectos {
    private static final int[] HZ = {31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000};
    private static final int FINAS = 31, PRIORIDAD = 1000;
    final int sesion; private DynamicsProcessing dp; private Equalizer eq; private LoudnessEnhancer fuerte; private Virtualizer ancho;
    boolean manda = true;

    Efectos(int sesion, Runnable cambio) {
        this.sesion = sesion;
        if (Build.VERSION.SDK_INT >= 28) try {
            // 31 bandas de un tercio de octava, un nivelador, y un tope que impide que el refuerzo reviente.
            dp = new DynamicsProcessing(PRIORIDAD, sesion, new DynamicsProcessing.Config.Builder(DynamicsProcessing.VARIANT_FAVOR_FREQUENCY_RESOLUTION, 2, true, FINAS, true, 1, false, 0, true).build());
        } catch (RuntimeException | UnsatisfiedLinkError e) { dp = null; }
        if (dp == null) {
            try { eq = new Equalizer(PRIORIDAD, sesion); } catch (RuntimeException e) { eq = null; }
            try { fuerte = new LoudnessEnhancer(sesion); } catch (RuntimeException e) { fuerte = null; }
            if (eq == null && fuerte == null) throw new IllegalStateException("sin efectos");
        }
        AudioEffect uno = dp != null ? dp : eq != null ? eq : fuerte; manda = uno.hasControl();
        uno.setControlStatusListener((x, si) -> { manda = si; cambio.run(); });
        if (sesion != 0) try { ancho = new Virtualizer(PRIORIDAD, sesion); if (!ancho.getStrengthSupported()) { ancho.release(); ancho = null; } } catch (RuntimeException e) { ancho = null; }
    }

    /** ¿Está puesto de verdad? Se le pregunta al sistema, no a lo que pedimos. */
    boolean puesto() { try { AudioEffect e = dp != null ? dp : eq != null ? eq : fuerte; return e.getEnabled() && e.hasControl(); } catch (RuntimeException x) { return false; } }
    boolean fino() { return dp != null; }

    private static double loma(double hz, double c, double a) { double z = Math.log(hz / c) / Math.log(2) / a; return Math.exp(-z * z); }
    /** La voz de otra app: no se puede separar, pero sí acercar (v > 0) o alejar (v < 0). De -10 a 10. */
    static double vozAjena(double v, double hz) {
        if (v < 0) return v * 1.5 * loma(hz, 1300, 1.25); if (v == 0) return 0;
        double grave = hz < 240 ? -Math.min(1, Math.log(240 / hz) / Math.log(2) / 1.3) : 0, agudo = hz > 5200 ? -Math.min(1, Math.log(hz / 5200) / Math.log(2) / 1.2) : 0; return v * (2.2 * grave + 1.5 * agudo + .35 * loma(hz, 1800, 1.1));
    }
    /** La misma curva de web/js/perfiles.js. */
    static double curva(JSONObject p, double hz) {
        JSONArray g = p.optJSONArray("g"); double v = 0;
        if (g != null) { if (hz <= HZ[0]) v = g.optDouble(0, 0); else if (hz >= HZ[9]) v = g.optDouble(9, 0); else { int k = 0; while (hz > HZ[k + 1]) k++; double a = Math.log(hz / HZ[k]) / Math.log((double) HZ[k + 1] / HZ[k]), s = a * a * (3 - 2 * a); v = g.optDouble(k, 0) * (1 - s) + g.optDouble(k + 1, 0) * s; } }
        return v + vozAjena(p.optDouble("fuera", 0), hz) + p.optDouble("golpe", 0) * .9 * (hz < 70 ? 1 : loma(hz, 70, .8)) + p.optDouble("claridad", 0) * .6 * (hz > 7000 ? 1 : loma(hz, 7000, 1.2)) + p.optDouble("voz", 0) * loma(hz, 1500, 1.5);
    }

    void aplicar(JSONObject p) {
        double mas = 0; for (double hz = 31; hz < 16001; hz *= 1.26) mas = Math.max(mas, curva(p, hz));
        float fuerza = (float) p.optDouble("fuerza", 0), nivel = (float) p.optDouble("nivelar", 0), lado = (float) p.optDouble("balance", 0), alza = (float) p.optDouble("alza", 0), entra = (float) (-mas * .7) + fuerza * .5f + alza;
        try {
            if (dp != null && Build.VERSION.SDK_INT >= 28) {
                for (int c = 0; c < 2; c++) {
                    float b = c == 0 ? Math.max(0, lado) : Math.max(0, -lado); dp.setInputGainbyChannel(c, entra - (b >= 10 ? 80 : b * 2));
                    for (int i = 0; i < FINAS; i++) { double hz = 20 * Math.pow(2, i / 3.0); dp.setPreEqBandByChannelIndex(c, i, new DynamicsProcessing.EqBand(true, (float) (i == FINAS - 1 ? 20000 : hz * Math.pow(2, 1 / 6.0)), (float) curva(p, hz))); }
                    dp.setMbcBandByChannelIndex(c, 0, new DynamicsProcessing.MbcBand(true, 20000, 12, 140, 1 + nivel * .35f, -10 - nivel * 2.4f, 8, -90, 1, 0, fuerza * .5f + nivel * .9f));
                    dp.setLimiterByChannelIndex(c, new DynamicsProcessing.Limiter(true, true, 0, 1, 70, 20, -1.5f, 0));
                }
                dp.setEnabled(true);
            } else {
                if (eq != null) { short[] r = eq.getBandLevelRange(); for (short b = 0; b < eq.getNumberOfBands(); b++) eq.setBandLevel(b, (short) Math.max(r[0], Math.min(r[1], Math.round(100 * (curva(p, eq.getCenterFreq(b) / 1000.0) - mas * .5))))); eq.setEnabled(true); }
                if (fuerte != null) { float f = Math.max(0, fuerza + alza); fuerte.setTargetGain(Math.round(100 * f)); fuerte.setEnabled(f > 0); }
            }
            if (ancho != null) { int e = p.optInt("espacio"); ancho.setStrength((short) (e * 100)); ancho.setEnabled(e > 0); }
        } catch (RuntimeException e) { /* otra app tomó el mando del efecto: puesto() lo dice */ }
    }
    void soltar() { for (AudioEffect e : new AudioEffect[]{dp, eq, fuerte, ancho}) if (e != null) try { e.release(); } catch (RuntimeException x) { /* ya no existía */ } }
}
