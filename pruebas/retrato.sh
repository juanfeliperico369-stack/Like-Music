#!/bin/sh
# El retrato de una canción se saca dos veces: Retrato.java (la app) y retrato.js (la web). Los dos deben medir y corregir igual.
set -e; cd "$(dirname "$0")/.."; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/com/likemusic/app"; cp android/app/src/main/java/com/likemusic/app/Retrato.java "$T/com/likemusic/app/"
cat > "$T/com/likemusic/app/Prueba.java" <<'J'
package com.likemusic.app;
public final class Prueba { public static void main(String[] a) {
  for (int hz : new int[]{44100, 11025}) { Retrato.Medidor m = new Retrato.Medidor(hz); long s = 1; for (int i = 0; i < hz * 6; i++) { s = s * 16807 % 2147483647; double t = (double) i / hz, r = s / 2147483647.0 - .5, v = i > hz * 3 ? 1 : .3; m.meter(v * (.3 * Math.sin(400 * t) + .2 * Math.sin(5000 * t) + r * .1), v * (.3 * Math.sin(400 * t) + r * .1)); }
    double[] r = m.fin(), b = java.util.Arrays.copyOfRange(r, 2, 12), t = {5, 5, 2, -1, -2, -2, -1, 0, 1, 1}, x = {2, 0, 0, 0, 0}; sale(r); sale(Retrato.correccion(b, t, x, 5, false, false)); sale(Retrato.correccion(b, t, x, 8, true, true)); sale(Retrato.correccion(null, t, x, 5, false, false)); }
  for (double v = 0; v <= 1; v += .1) sale(Retrato.compensar(v));
  for (double h : new double[]{0, 6.5, 14, 21.5, 23}) for (String k : new String[]{"celular", "audifonos", "carro"}) sale(Retrato.deNoche(h, k));
  for (double v = -30; v <= -6; v += 3) sale(new double[]{Retrato.alza(v, 4), Retrato.alza(v, 12)});
  for (String n : new String[]{"Karol G - Topic", "KarolGVEVO", "KAROL G, Shakira", "Beyoncé feat. Jay-Z", "The Beatles", "Carlos Vives", "Wisin & Yandel", "Молчат Дома", "米津玄師", "AC/DC", "Simón Díaz y otros"}) System.out.println(Retrato.clave(n));
} static void sale(double[] l) { StringBuilder s = new StringBuilder(); for (double v : l) s.append(Double.isNaN(v) ? "nada" : String.valueOf(v)).append(' '); System.out.println(s); } }
J
javac -encoding UTF-8 -d "$T/o" "$T"/com/likemusic/app/*.java 2>/dev/null; java -Dstdout.encoding=UTF-8 -Dfile.encoding=UTF-8 -cp "$T/o" com.likemusic.app.Prueba > "$T/j.txt"
cat > "$T/c.mjs" <<J
import { readFileSync } from 'node:fs'; import { deNoche } from '$PWD/web/js/perfiles.js'; import { Medidor, alzaDe, claveArtista, compensar, correccion, EXTRAS } from '$PWD/web/js/retrato.js';
const l = []; const c = (x) => [...x.g, ...EXTRAS.map((e) => x[e])];
for (const hz of [44100, 11025]) { const m = new Medidor(hz); let s = 1; for (let i = 0; i < hz * 6; i++) { s = (s * 16807) % 2147483647; const t = i / hz; const r = s / 2147483647 - 0.5; const v = i > hz * 3 ? 1 : 0.3; m.meter(v * (0.3 * Math.sin(400 * t) + 0.2 * Math.sin(5000 * t) + r * 0.1), v * (0.3 * Math.sin(400 * t) + r * 0.1)); }
  const r = m.fin(); l.push([r.v, r.d, ...r.b], c(correccion(r.b, 'urbano')), c(correccion(r.b, 'urbano', { cuanto: 8, viejo: true, vivo: true })), c(correccion(null, 'urbano'))); }
for (let v = 0; v <= 1; v += 0.1) l.push(compensar(v));
for (const h of [0, 6.5, 14, 21.5, 23]) for (const k of ['celular', 'audifonos', 'carro']) { const x = deNoche(h, k); l.push(x ? [...x.g, x.nivelar] : new Array(11).fill(0)); }
for (let v = -30; v <= -6; v += 3) l.push([alzaDe(v, 4), alzaDe(v, 12)]);
const nombres = ['Karol G - Topic', 'KarolGVEVO', 'KAROL G, Shakira', 'Beyoncé feat. Jay-Z', 'The Beatles', 'Carlos Vives', 'Wisin & Yandel', 'Молчат Дома', '米津玄師', 'AC/DC', 'Simón Díaz y otros'].map(claveArtista);
const j = readFileSync('$T/j.txt', 'utf8').trim().split('\n'); let m = 0; const malas = [];
l.forEach((f, i) => { const x = j[i].trim().split(' '); f.forEach((v, k) => { if (v === null ? x[k] !== 'nada' : Math.abs(v - x[k]) > 0.11) malas.push([i, k, v, x[k]]); else if (v !== null) m = Math.max(m, Math.abs(v - x[k])); }); });
nombres.forEach((n, i) => { if (n !== j[l.length + i].trim()) malas.push(['nombre', n, j[l.length + i]]); });
if (process.env.VER) console.log(l.slice(0, 4), nombres); console.log(malas.length ? 'FALLA: ' + JSON.stringify(malas) : 'Java y JavaScript miden y corrigen igual (diferencia ' + m.toFixed(2) + ' dB)'); process.exitCode = malas.length ? 1 : 0;
J
node "$T/c.mjs"
