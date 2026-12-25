package com.likemusic.app;

import java.util.Arrays;

/**
 * Separa voz, batería, bajo y resto mientras suena. Es el mismo cálculo de web/js/capas.js, donde está explicado:
 * si cambia uno, cambia el otro (pruebas/capas.sh compara los dos).
 */
final class Capas {
    static final int N = 2048, S = N / 4, K = N / 2 + 1, T = 13, M = T / 2, RETRASO = N + M * S;
    private final float[] v = new float[N], cos = new float[N / 2], sen = new float[N / 2], grave = new float[K], canta = new float[K];
    private final int[] rev = new int[N];
    private final float[] re = new float[N], im = new float[N], eL = new float[N], eR = new float[N], sL = new float[N], sR = new float[N], colaL = new float[S], colaR = new float[S], orden = new float[T];
    private final float[][] mag = new float[T][K], er = new float[T][N], ei = new float[T][N];
    private final float[] g = {1, 1, 1, 1};
    private volatile float[] meta = {1, 1, 1, 1};
    private int f, p; private double lados, todo;

    Capas(int hz) {
        for (int i = 0; i < N; i++) { v[i] = (float) Math.sqrt(.5 - .5 * Math.cos(2 * Math.PI * i / N)); rev[i] = Integer.reverse(i) >>> 21; }
        for (int i = 0; i < N / 2; i++) { cos[i] = (float) Math.cos(2 * Math.PI * i / N); sen[i] = (float) -Math.sin(2 * Math.PI * i / N); }
        for (int k = 0; k < K; k++) { double x = (double) k * hz / N; grave[k] = (float) (1 - rampa(x, 150, 260)); canta[k] = (float) (rampa(x, 110, 200) * (1 - rampa(x, 9000, 14000))); }
    }
    private static double rampa(double x, double a, double z) { return Math.max(0, Math.min(1, (x - a) / (z - a))); }

    /** Ganancias en el orden voz, batería, bajo, resto. */
    void poner(float[] n) { meta = n.clone(); }
    private boolean unLado() { return todo > .01 && lados / todo < 1e-4; }

    private void fft(float[] a, float[] b, boolean inversa) {
        for (int i = 0; i < N; i++) { int j = rev[i]; if (j > i) { float t = a[i]; a[i] = a[j]; a[j] = t; t = b[i]; b[i] = b[j]; b[j] = t; } }
        for (int h = 1; h < N; h <<= 1) {
            int e = N / (h << 1);
            for (int i = 0; i < N; i += h << 1) for (int j = 0, k = 0; j < h; j++, k += e) {
                float c = cos[k], s = inversa ? -sen[k] : sen[k]; int q = i + j, r = q + h;
                float x = a[r] * c - b[r] * s, y = a[r] * s + b[r] * c; a[r] = a[q] - x; b[r] = b[q] - y; a[q] += x; b[q] += y;
            }
        }
    }
    private float mediana() {
        for (int i = 1; i < T; i++) { float x = orden[i]; int j = i - 1; while (j >= 0 && orden[j] > x) { orden[j + 1] = orden[j]; j--; } orden[j + 1] = x; }
        return orden[T / 2];
    }

    private void bloque() {
        float[] R = er[f], I = ei[f], m = mag[f];
        for (int i = 0; i < N; i++) { R[i] = eL[i] * v[i]; I[i] = eR[i] * v[i]; }
        fft(R, I, false);
        for (int k = 0; k < K; k++) { int q = N - k & N - 1; float a = (R[k] + R[q]) / 2, b = (I[k] - I[q]) / 2, c = (I[k] + I[q]) / 2, d = (R[q] - R[k]) / 2; m[k] = (float) (Math.sqrt(a * a + b * b) + Math.sqrt(c * c + d * d)); }
        int en = (f + T - M) % T; float[] X = er[en], Y = ei[en], C = mag[en]; f = (f + 1) % T; float[] w = meta;
        for (int i = 0; i < 4; i++) g[i] += (w[i] - g[i]) * .25f;
        boolean mono = unLado();
        for (int k = 0; k < K; k++) {
            for (int t = 0; t < T; t++) orden[t] = mag[t][k]; float h = mediana();
            for (int t = 0; t < T; t++) { int j = Math.abs(k + t - M); if (j >= K) j = 2 * K - 2 - j; orden[t] = C[j]; } float pe = mediana(), golpe = pe * pe / (pe * pe + h * h + 1e-12f);
            int q = N - k & N - 1; float a = (X[k] + X[q]) / 2, b = (Y[k] - Y[q]) / 2, c = (Y[k] + Y[q]) / 2, d = (X[q] - X[k]) / 2;
            float centro = 2 * (a * c + b * d) / (a * a + b * b + c * c + d * d + 1e-12f); if (mono) centro = .7f; else if (centro > 0) { float z = centro * centro * centro; centro = z * z; } else centro = 0;
            float sos = 1 - golpe, bajo = sos * grave[k], voz = (sos - bajo) * centro * canta[k], x = golpe * g[1] + bajo * g[2] + voz * g[0] + (sos - bajo - voz) * g[3];
            re[k] = X[k] * x; im[k] = Y[k] * x; if (k > 0 && k < N / 2) { re[N - k] = X[N - k] * x; im[N - k] = Y[N - k] * x; }
        }
        fft(re, im, true); float e = 1f / (2 * N);
        for (int i = 0; i < N; i++) { sL[i] += re[i] * v[i] * e; sR[i] += im[i] * v[i] * e; }
        System.arraycopy(sL, 0, colaL, 0, S); System.arraycopy(sR, 0, colaR, 0, S);
        System.arraycopy(sL, S, sL, 0, N - S); System.arraycopy(sR, S, sR, 0, N - S); Arrays.fill(sL, N - S, N, 0); Arrays.fill(sR, N - S, N, 0);
    }

    /** Cambia n muestras de los dos lados, intercaladas, en su sitio. Salen RETRASO muestras después de entrar. */
    void pasar(float[] x, int n) {
        for (int i = 0; i < n; i++) {
            float l = x[2 * i], r = x[2 * i + 1]; x[2 * i] = colaL[p]; x[2 * i + 1] = colaR[p]; eL[N - S + p] = l; eR[N - S + p] = r;
            lados += (l - r) * (l - r); todo += l * l + r * r;
            if (++p == S) { p = 0; bloque(); System.arraycopy(eL, S, eL, 0, N - S); System.arraycopy(eR, S, eR, 0, N - S); if (todo > 4000) { todo /= 2; lados /= 2; } }
        }
    }
    void limpiar() { for (float[] a : new float[][]{eL, eR, sL, sR, colaL, colaR}) Arrays.fill(a, 0); for (int t = 0; t < T; t++) { Arrays.fill(mag[t], 0); Arrays.fill(er[t], 0); Arrays.fill(ei[t], 0); } p = 0; }
}
