#!/bin/sh
# El separador de voces existe dos veces: Capas.java (la app) y capas.js (la web). Los dos deben dar el mismo sonido.
set -e; cd "$(dirname "$0")/.."; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/com/likemusic/app"; cp android/app/src/main/java/com/likemusic/app/Capas.java "$T/com/likemusic/app/"
cat > "$T/com/likemusic/app/Prueba.java" <<'J'
package com.likemusic.app;
public final class Prueba { public static void main(String[] a) {
  int n = 44100; float[] x = new float[2 * n]; long s = 1; for (int i = 0; i < n; i++) { s = s * 16807 % 2147483647; double t = i / 44100.0, r = s / 2147483647.0 - .5; x[2 * i] = (float) (.3 * Math.sin(2764 * t) + .2 * Math.sin(500 * t) + r * .1); x[2 * i + 1] = (float) (.3 * Math.sin(2764 * t) + .1 * Math.sin(3300 * t) + r * .1); }
  Capas c = new Capas(44100); c.poner(new float[]{0, 1, .5f, 1}); long t0 = System.nanoTime(); c.pasar(x, n); long ms = (System.nanoTime() - t0) / 1000000; StringBuilder b = new StringBuilder(); for (int i = 20000; i < 20400; i++) b.append(x[2 * i]).append(' ').append(x[2 * i + 1]).append(' '); System.err.println("java: " + ms + " ms por segundo de musica"); System.out.println(b);
} }
J
javac -d "$T/o" "$T"/com/likemusic/app/*.java 2>/dev/null; java -cp "$T/o" com.likemusic.app.Prueba > "$T/j.txt" 2> "$T/e.txt"; grep '^java:' "$T/e.txt"
cat > "$T/c.mjs" <<J
import { readFileSync } from 'node:fs'; import { Capas } from '$PWD/web/js/capas.js';
const n = 44100; const L = new Float32Array(n); const R = new Float32Array(n); let s = 1; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const t = i / 44100; const r = s / 2147483647 - 0.5; L[i] = 0.3 * Math.sin(2764 * t) + 0.2 * Math.sin(500 * t) + r * 0.1; R[i] = 0.3 * Math.sin(2764 * t) + 0.1 * Math.sin(3300 * t) + r * 0.1; }
const c = new Capas(44100); c.poner([0, 1, 0.5, 1]); const a = new Float32Array(n); const b = new Float32Array(n); c.pasar(L, R, a, b); const j = readFileSync('$T/j.txt', 'utf8').trim().split(' ').map(Number); let m = 0; for (let i = 0; i < 400; i++) m = Math.max(m, Math.abs(j[2 * i] - a[20000 + i]), Math.abs(j[2 * i + 1] - b[20000 + i]));
console.log(m < 1e-3 ? 'Java y JavaScript suenan igual (diferencia ' + m.toExponential(1) + ')' : 'FALLA: diferencia ' + m); process.exitCode = m < 1e-3 ? 0 : 1;
J
node "$T/c.mjs"
