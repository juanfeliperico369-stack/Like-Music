#!/bin/sh
# Fino.java hace lo que promete: de una nota de 55 Hz saca sus armónicos, y pasa un poco de un lado al otro sin tocar los agudos.
set -e; cd "$(dirname "$0")/.."; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/com/likemusic/app"; cp android/app/src/main/java/com/likemusic/app/Fino.java "$T/com/likemusic/app/"
cat > "$T/com/likemusic/app/Prueba.java" <<'J'
package com.likemusic.app;
public final class Prueba {
  static final int HZ = 44100;
  static double nivel(float[] x, int lado, double f) { double a = 0, b = 0; int n = HZ; for (int i = 0; i < n; i++) { double v = x[2 * (HZ + i) + lado], w = 2 * Math.PI * f * i / HZ; a += v * Math.cos(w); b += v * Math.sin(w); } return 20 * Math.log10(2 * Math.hypot(a, b) / n + 1e-9); }
  static float[] pasa(int que, double f, double izq, double der) { float[] x = new float[4 * HZ]; for (int i = 0; i < 2 * HZ; i++) { double v = Math.sin(2 * Math.PI * f * i / HZ); x[2 * i] = (float) (izq * v); x[2 * i + 1] = (float) (der * v); } Fino q = new Fino(HZ); q.poner(que); long t = System.nanoTime(); q.pasar(x, 0, 2 * HZ); System.err.println("java: " + (System.nanoTime() - t) / 2e6 + " ms por segundo de musica"); return x; }
  static void ver(String n, boolean si) { System.out.println((si ? "bien  " : "FALLA ") + n); if (!si) System.exit(1); }
  public static void main(String[] a) {
    float[] h = pasa(Fino.HONDO, 55, .4, .4); System.out.printf("55 Hz: %.1f · 110: %.1f · 165: %.1f · 0: %.1f dB%n", nivel(h, 0, 55), nivel(h, 0, 110), nivel(h, 0, 165), nivel(h, 0, 0.001));
    ver("los armonicos se oyen", nivel(h, 0, 110) > -22 && nivel(h, 0, 165) > -34); ver("sin corriente continua", nivel(h, 0, .001) < -45);
    float[] v = pasa(Fino.HONDO, 1000, .4, .4); ver("la voz no se toca", Math.abs(nivel(v, 0, 1000) - 20 * Math.log10(.4)) < .3 && nivel(v, 0, 2000) < -60);
    float[] g = pasa(Fino.CUARTO, 200, .5, 0), s = pasa(Fino.CUARTO, 8000, .5, 0); System.out.printf("200 Hz pasa a %.1f dB; 8 kHz a %.1f dB%n", nivel(g, 1, 200) - nivel(g, 0, 200), nivel(s, 1, 8000) - nivel(s, 0, 8000));
    ver("lo grave cruza y lo agudo no", nivel(g, 1, 200) - nivel(g, 0, 200) > -9 && nivel(s, 1, 8000) - nivel(s, 0, 8000) < -30);
    float[] m = pasa(0, 300, .5, .2); ver("apagado no cambia nada", Math.abs(nivel(m, 0, 300) - 20 * Math.log10(.5)) < .001);
  } }
J
javac -encoding UTF-8 -d "$T/o" "$T"/com/likemusic/app/*.java; java -cp "$T/o" com.likemusic.app.Prueba 2>&1 | sort -u
