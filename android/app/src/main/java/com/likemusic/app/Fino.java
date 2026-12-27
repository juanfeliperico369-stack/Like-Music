package com.likemusic.app;

/**
 * Lo que el ecualizador del sistema no puede: bajos que un parlante chico no alcanza, por sus armónicos, y los dos lados juntos como en un cuarto.
 * Es la misma cuenta de ponerFino() en web/js/sonido.js, donde está explicada. No depende de Android.
 */
final class Fino {
    static final int HONDO = 1, CUARTO = 2;
    private static final double PASA = .45, JUNTO = 1 / (1 + PASA / 2);
    /** Un filtro de segundo orden sin pico. */
    private static final class Filtro {
        private final double b0, b1, b2, a1, a2; private double x1, x2, y1, y2;
        Filtro(boolean alto, double f, int hz) { double w = 2 * Math.PI * f / hz, c = Math.cos(w), al = Math.sin(w) / Math.sqrt(2), a = 1 + al; b0 = b2 = (alto ? 1 + c : 1 - c) / 2 / a; b1 = (alto ? -(1 + c) : 1 - c) / a; a1 = -2 * c / a; a2 = (1 - al) / a; }
        double de(double x) { double y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }
    }
    private final Filtro grave, quita, techo, izq, der; private final double[] colaL, colaR; private int p; private volatile int que; private double h, c;

    Fino(int hz) { grave = new Filtro(false, 130, hz); quita = new Filtro(true, 95, hz); techo = new Filtro(false, 420, hz); izq = new Filtro(false, 700, hz); der = new Filtro(false, 700, hz); int n = Math.max(1, (int) Math.round(hz * .00028)); colaL = new double[n]; colaR = new double[n]; }
    void poner(int que) { this.que = que; }
    /** Cambia n muestras de los dos lados, intercaladas, en su sitio. No agrega retraso. */
    void pasar(float[] x, int de, int n) {
        double mh = (que & HONDO) != 0 ? .9 : 0, mc = (que & CUARTO) != 0 ? 1 : 0; if (mh == 0 && mc == 0 && h < 1e-4 && c < 1e-4) return;
        for (int i = de; i < de + n; i++) {
            h += (mh - h) * .0005; c += (mc - c) * .0005; double l = x[2 * i], r = x[2 * i + 1], g = Math.max(-1, Math.min(1, grave.de((l + r) / 2)));
            double a = techo.de(quita.de(.9 * Math.abs(g) + .5 * Math.tanh(3 * g) - .5 * g)) * h, dl = colaL[p], dr = colaR[p]; colaL[p] = l; colaR[p] = r; if (++p == colaL.length) p = 0;
            double junto = 1 + (JUNTO - 1) * c, pasa = PASA * JUNTO * c, vl = izq.de(dl), vr = der.de(dr); x[2 * i] = (float) (l * junto + vr * pasa + a); x[2 * i + 1] = (float) (r * junto + vl * pasa + a);
        }
    }
}
