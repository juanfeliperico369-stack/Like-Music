package com.likemusic.app;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/** El retrato de una canción y lo que se le retoca. La misma cuenta que web/js/retrato.js; pruebas/retrato.sh comprueba que den igual. No depende de Android. */
final class Retrato {
    static final int[] HZ = {31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000};
    private static final double[] PAREJA = {-8, 0, 0, -2, -4, -6, -9, -12, -16, -25}, SUAVE = {5, 4.5, 3, 1, 0, 0, 0, 0, 1.5, 2.5};
    static final String[] EXTRAS = {"golpe", "voz", "claridad", "espacio", "nivelar"};
    static final double[] TROZOS = {.12, .3, .48, .66, .84}; static final int DURA_TROZO = 5;
    private Retrato() { }

    static String clave(String s) {
        String t = Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFD).replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT).split(",|;| & | feat\\.? | ft\\.? | featuring | con | with | x | y | and ", 2)[0];
        return t.replaceAll(" - topic$|vevo$| official$", "").replaceAll("^the ", "").replaceAll("[^\\p{L}\\p{N}]+", "");
    }

    private static final class Paso {
        private final double b0, b1, b2, a1, a2; private double x1, x2, y1, y2;
        Paso(double b0, double b1, double b2, double a1, double a2) { this.b0 = b0; this.b1 = b1; this.b2 = b2; this.a1 = a1; this.a2 = a2; }
        double de(double x) { double y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }
    }
    private static Paso alto(double hz) { double k = Math.tan(Math.PI * 1681.974450955533 / hz), q = .7071752369554196, h = Math.pow(10, 3.999843853973347 / 20), b = Math.pow(h, .4996667741545416), a = 1 + k / q + k * k; return new Paso((h + b * k / q + k * k) / a, 2 * (k * k - h) / a, (h - b * k / q + k * k) / a, 2 * (k * k - 1) / a, (1 - k / q + k * k) / a); }
    private static Paso bajo(double hz) { double k = Math.tan(Math.PI * 38.13547087602444 / hz), q = .5003270373238773, a = 1 + k / q + k * k; return new Paso(1, -2, 1, 2 * (k * k - 1) / a, (1 - k / q + k * k) / a); }
    private static Paso banda(double f, double hz) { double w = 2 * Math.PI * f / hz, al = Math.sin(w) / (2 * Math.sqrt(2)), a = 1 + al; return new Paso(al / a, 0, -al / a, -2 * Math.cos(w) / a, (1 - al) / a); }

    static final class Medidor {
        private final int tam; private final Paso[] sube, corta, filtros = new Paso[10]; private final List<double[]> bloques = new ArrayList<>(); private double[] e = new double[11]; private int n;
        Medidor(int hz) { tam = (int) Math.round(hz * .4); sube = new Paso[]{alto(hz), alto(hz)}; corta = new Paso[]{bajo(hz), bajo(hz)}; for (int i = 0; i < 10; i++) if (HZ[i] < hz * .45) filtros[i] = banda(HZ[i], hz); }
        void meter(double a, double b) {
            double x = corta[0].de(sube[0].de(a)), y = corta[1].de(sube[1].de(b)), m = (a + b) / 2; e[0] += x * x + y * y;
            for (int i = 0; i < 10; i++) if (filtros[i] != null) { double v = filtros[i].de(m); e[i + 1] += v * v; }
            if (++n >= tam) { for (int i = 0; i < 11; i++) e[i] /= n; bloques.add(e); e = new double[11]; n = 0; }
        }
        /** Volumen en LUFS, contraste y las diez bandas; NaN en la banda que no se pudo medir. Null si no hubo sonido. */
        double[] fin() {
            List<double[]> l = new ArrayList<>(); for (double[] x : bloques) if (x[0] > 0 && db(x[0]) > -70) l.add(x); if (l.isEmpty()) return null;
            double corte = media(l, 0) / 10; List<double[]> q = new ArrayList<>(); List<Double> o = new ArrayList<>(); for (double[] x : l) if (x[0] >= corte) { q.add(x); o.add(db(x[0])); } Collections.sort(o);
            double[] r = new double[12]; r[0] = cerca(db(media(q, 0))); r[1] = cerca(en(o, .95) - en(o, .1)); for (int i = 0; i < 10; i++) r[i + 2] = filtros[i] == null ? Double.NaN : cerca(10 * Math.log10(media(q, i + 1) + 1e-12)); return r;
        }
        private static double en(List<Double> o, double q) { return o.get(Math.min(o.size() - 1, (int) Math.floor(q * o.size()))); }
        private static double db(double e) { return -.691 + 10 * Math.log10(e); }
        private static double media(List<double[]> l, int i) { double s = 0; for (double[] x : l) s += x[i]; return s / l.size(); }
    }
    private static double cerca(double v) { return Math.round(v * 10) / 10.0; }
    private static double tope(double v, double t) { return Math.max(-t, Math.min(t, v)); }

    /** b: las diez bandas medidas o null; t: en qué se aparta la familia; x: lo que se le acerca, en el orden de EXTRAS. Devuelve las diez bandas y los cinco extras. */
    static double[] correccion(double[] b, double[] t, double[] x, double cuanto, boolean viejo, boolean vivo) {
        double k = cuanto / 5; double[] g = new double[15];
        if (b != null) {
            double sb = 0, sm = 0; int n = 0; for (int i = 1; i < 9; i++) if (!Double.isNaN(b[i])) { sb += b[i]; sm += PAREJA[i] + t[i]; n++; } double mb = n == 0 ? 0 : sb / n, mm = n == 0 ? 0 : sm / n; double[] c = new double[10];
            for (int i = 0; i < 10; i++) if (!Double.isNaN(b[i]) && b[i] - mb >= -45) { double d = PAREJA[i] + t[i] - mm - (b[i] - mb); c[i] = Math.signum(d) * Math.max(0, Math.abs(d) - 2) * .45; }
            for (int i = 0; i < 10; i++) g[i] = tope((c[i] * .5 + (i == 0 ? c[0] : c[i - 1]) * .25 + (i == 9 ? c[9] : c[i + 1]) * .25) * k, 4);
        } else for (int i = 0; i < 10; i++) g[i] = tope(t[i] * .5 * k, 3);
        if (viejo) for (int i : new int[]{0, 8, 9}) g[i] = Math.min(0, g[i]);
        for (int i = 0; i < 10; i++) g[i] = cerca(vivo ? g[i] / 2 : g[i]); for (int i = 0; i < 5; i++) g[10 + i] = cerca(x[i] * k * (vivo ? .5 : 1)); return g;
    }
    /** El volumen al que se llevan todas, en LUFS. */
    static final double REFERENCIA = -14;
    /** Cuánto se sube una grabación suave: menos si tiene mucho contraste. */
    static double alza(double v, double d) { return Double.isNaN(v) ? 0 : cerca(Math.max(0, Math.min(REFERENCIA - v, d > 8 ? 3 : 6))); }
    private static final double[] NOCHE_AIRE = {-5, -4, -2, 0, 0, 0, 0, 0, -1, -2}, NOCHE_OIDO = {-1, -1, 0, 0, 0, 0, 0, -1, -2, -2};
    static double cuantaNoche(double h) { return h >= 23 || h < 6 ? 1 : h >= 21 ? (h - 21) / 2 : h < 7 ? 7 - h : 0; }
    /** De noche, por aparato: diez bandas y cuánto nivelar. Ceros si no toca nada. */
    static double[] deNoche(double h, String clase) {
        double[] r = new double[11]; double k = cuantaNoche(h); if (k == 0 || clase.equals("carro") || clase.equals("auditivo")) return r; boolean oido = clase.equals("audifonos");
        for (int i = 0; i < 10; i++) r[i] = cerca((oido ? NOCHE_OIDO : NOCHE_AIRE)[i] * k); r[10] = cerca((oido ? 2 : 3) * k); return r;
    }
    /** Lo que se devuelve a bajo volumen, banda por banda. */
    static double[] compensar(double vol) { double k = Math.max(0, Math.min(1, (.6 - vol) / .5)); double[] r = new double[10]; for (int i = 0; i < 10; i++) r[i] = cerca(SUAVE[i] * k); return r; }
}
