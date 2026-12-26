package com.likemusic.app;

import android.os.Handler;
import android.os.Looper;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Le pregunta a la emisora qué canción está poniendo. Muchas lo escriben entre el sonido; se lee un pedacito cada tanto y se cuelga. */
final class Emisora {
    interface Oyente { void dice(String artista, String titulo, String todo); }
    private static final int CADA = 25_000, TOPE = 300_000;
    private static final Pattern TITULO = Pattern.compile("StreamTitle='(.*?)';(?:\\s*Stream|\\s*$|\\s*\\w+=)", Pattern.DOTALL);
    private final Handler ui = new Handler(Looper.getMainLooper()); private final String url; private final Oyente o; private volatile boolean viva = true; private Thread hilo;

    Emisora(String url, Oyente o) { this.url = url; this.o = o; hilo = new Thread(this::mirar, "emisora"); hilo.start(); }
    void parar() { viva = false; hilo.interrupt(); }

    private void mirar() {
        int nada = 0;
        while (viva && nada < 3) {
            try { String s = preguntar(); if (s == null) nada++; else { nada = 0; String t = s.trim(); int g = t.indexOf(" - "); String ar = g > 0 ? t.substring(0, g).trim() : "", ti = g > 0 ? t.substring(g + 3).trim() : ""; ui.post(() -> { if (viva) o.dice(ar, ti, t); }); } }
            catch (IOException | RuntimeException e) { nada++; }
            try { Thread.sleep(CADA); } catch (InterruptedException e) { return; }
        }
    }
    /** Null si la emisora no escribe nada. */
    private String preguntar() throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection(); c.setConnectTimeout(8000); c.setReadTimeout(8000); c.setRequestProperty("Icy-MetaData", "1"); c.setRequestProperty("User-Agent", "LikeMusic");
        try {
            int cada = c.getHeaderFieldInt("icy-metaint", 0); if (cada <= 0 || cada > TOPE) return null;
            try (InputStream in = c.getInputStream()) {
                for (int v = 0; v < 2 && viva; v++) {
                    byte[] b = new byte[8192]; for (int falta = cada; falta > 0; ) { int n = in.read(b, 0, Math.min(b.length, falta)); if (n < 0) return null; falta -= n; }
                    int largo = in.read() * 16; if (largo < 0) return null; if (largo == 0) continue;
                    ByteArrayOutputStream o = new ByteArrayOutputStream(); while (o.size() < largo) { int n = in.read(b, 0, Math.min(b.length, largo - o.size())); if (n < 0) break; o.write(b, 0, n); }
                    Matcher m = TITULO.matcher(texto(o.toByteArray()).replace("\0", "")); return m.find() ? m.group(1) : null;
                }
            }
            return null;
        } finally { c.disconnect(); }
    }
    static String texto(byte[] b) { try { return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(b)).toString(); } catch (CharacterCodingException e) { return new String(b, StandardCharsets.ISO_8859_1); } }
}
