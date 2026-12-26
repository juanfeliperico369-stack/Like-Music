#!/bin/sh
# Prueba el sintonizador con emisoras de verdad: se conecta, corta el sonido en tramas y, si hay ffmpeg, lo decodifica. Uso: sh pruebas/radio.sh direcciones.txt
set -e; L=$(realpath "$1"); cd "$(dirname "$0")/.."; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p "$T/p"
cp android/app/src/main/java/com/likemusic/app/Corriente.java android/app/src/main/java/com/likemusic/app/Tramas.java "$T/p/"
cat > "$T/p/Prueba.java" <<'J'
package com.likemusic.app;
import java.nio.file.*; import java.util.*; import java.util.concurrent.*;
public final class Prueba { public static void main(String[] a) throws Exception {
  List<String> l = Files.readAllLines(Paths.get(a[0])); ExecutorService e = Executors.newFixedThreadPool(40); Map<String, Integer> r = new ConcurrentSkipListMap<>(); int[] j = {0};
  for (String u : l) { int n = j[0]++; e.submit(() -> { String s; String[] t = {""}; long t0 = System.nanoTime(); try (Corriente c = Corriente.abrir(u, x -> t[0] = x)) { Tramas q = new Tramas(); byte[] b = new byte[8192]; int k = 0; long us = 0, ini = 0; java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); Tramas.Formato f = null; int cambios = 0, malos = 0;
      while (us < 6_000_000 && System.nanoTime() - t0 < 14e9 && q.perdidos < 300_000) { int m = c.leer(b); if (m < 0) break; q.meter(b, m); for (Tramas.Trama z; (z = q.sacar()) != null; ) { if (z.f != f) { cambios++; f = z.f; } k++; us += z.us; if (us > 1_000_000 && ini == 0) ini = (System.nanoTime() - t0) / 1000000;
          if (z.f.clave != null) { int g = z.d.length + 7, p = (z.f.clave[0] & 255) >> 3, i = (z.f.clave[0] & 7) << 1 | (z.f.clave[1] & 255) >> 7, h = (z.f.clave[1] & 255) >> 3 & 15; o.write(255); o.write(0xF1); o.write((p - 1) << 6 | i << 2 | h >> 2); o.write((h & 3) << 6 | g >> 11); o.write(g >> 3 & 255); o.write((g & 7) << 5 | 31); o.write(0xFC); } o.write(z.d); } }
      if (k > 20) { Files.write(Paths.get(a[1], n + (f.clave != null ? ".aac" : ".mp3")), o.toByteArray()); s = "suena " + f.mime + (cambios > 1 ? " (cambia)" : ""); System.out.println("ok " + ini + " ms · " + f.hz + " · " + t[0]); } else s = "sin tramas " + c.tipo; }
    catch (Corriente.PorPedazos x) { s = "hls: la abre el sistema"; } catch (Throwable x) { s = "no: " + x.getClass().getSimpleName() + " " + String.valueOf(x.getMessage()).replaceAll("[0-9a-zA-Z.-]+\\.[a-z]{2,}.*", "…"); } r.merge(s, 1, Integer::sum); }); }
  e.shutdown(); e.awaitTermination(50, TimeUnit.SECONDS); r.forEach((k, v) -> System.out.println(v + "\t" + k)); System.exit(0);
} }
J
javac -d "$T/o" "$T"/p/*.java; mkdir "$T/s"; java -Djava.net.useSystemProxies=true $JAVA_RADIO -cp "$T/o" com.likemusic.app.Prueba "$L" "$T/s"
command -v ffmpeg > /dev/null && { b=0; m=0; for f in "$T"/s/*; do if [ -z "$(ffmpeg -v error -i "$f" -f null - 2>&1 | grep -v 'Estimating\|timestamp' | head -1)" ]; then b=$((b+1)); else m=$((m+1)); fi; done; echo "decodificadas sin queja: $b, con queja: $m"; }
