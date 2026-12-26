package com.likemusic.app;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Muchas emisoras no escriben la canción dentro del sonido, pero su servidor la muestra en una página aparte. Aquí se lee esa página, y
 * también las etiquetas que traen las transmisiones por pedacitos. No usa nada de Android.
 */
final class Cartelera {
    private static final Pattern FUENTE = Pattern.compile("\\{[^{}]*\"listenurl\"[^{}]*\\}"), CUERPO = Pattern.compile("(?is)<body[^>]*>(.*?)</body>");
    private Cartelera() { }

    /** Qué página contestó la vez pasada, para no preguntar en todas. */
    static final class Sitio { int cual = -1, veces; boolean muda; }

    /** Lo que suena según el servidor de la emisora, o "" si no lo dice. */
    static String leer(String url, Sitio s) {
        if (s.muda) return ""; URL u; try { u = new URL(url); } catch (IOException e) { s.muda = true; return ""; }
        String base = u.getProtocol() + "://" + u.getAuthority(); String[] l = {base + "/status-json.xsl", base + "/currentsong?sid=1", base + "/7.html"}; boolean red = false;
        for (int i = 0; i < l.length; i++) {
            if (s.cual >= 0 && s.cual != i) continue; String t = "", x; try { x = pagina(l[i]); } catch (IOException e) { red |= !(e instanceof java.io.FileNotFoundException); continue; }
            if (i == 0) t = icecast(x, u.getPath()); else if (i == 1) t = x.contains("<") || x.length() > 300 ? "" : x.trim(); else t = siete(x);
            if (!t.isEmpty()) { s.cual = i; return t; }
        }
        if (s.cual < 0 && !red && ++s.veces >= 3) s.muda = true; return "";
    }
    static String icecast(String j, String camino) {
        Matcher m = FUENTE.matcher(j); String unica = ""; int n = 0;
        while (m.find()) {
            String f = m.group(), t = campo(f, "title"), a = campo(f, "artist"); if (t.isEmpty()) t = campo(f, "yp_currently_playing"); if (!a.isEmpty() && !t.isEmpty() && !t.contains(" - ")) t = a + " - " + t; n++; unica = t;
            if (campo(f, "listenurl").replaceAll("^https?://[^/]+", "").equals(camino)) return t;
        }
        return n == 1 ? unica : "";
    }
    static String siete(String h) { Matcher m = CUERPO.matcher(h); String[] c = (m.find() ? m.group(1) : h).trim().split(",", 7); return c.length < 7 || !c[0].trim().matches("\\d+") ? "" : c[6].trim(); }
    private static String campo(String f, String n) {
        Matcher m = Pattern.compile("\"" + n + "\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"").matcher(f); if (!m.find()) return ""; String s = m.group(1); StringBuilder o = new StringBuilder();
        for (int i = 0; i < s.length(); i++) { char c = s.charAt(i); if (c != '\\' || i + 1 >= s.length()) { o.append(c); continue; } c = s.charAt(++i); if (c == 'u' && i + 4 < s.length() && s.substring(i + 1, i + 5).matches("[0-9a-fA-F]{4}")) { o.append((char) Integer.parseInt(s.substring(i + 1, i + 5), 16)); i += 4; } else o.append(c == 'n' || c == 't' || c == 'r' ? ' ' : c); }
        return o.toString().trim();
    }
    private static String pagina(String u) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection(); c.setConnectTimeout(7000); c.setReadTimeout(7000); c.setRequestProperty("User-Agent", "Mozilla/5.0 " + Corriente.QUIEN);
        try { if (c.getResponseCode() != 200 || String.valueOf(c.getContentType()).startsWith("audio")) throw new java.io.FileNotFoundException(); InputStream in = c.getInputStream(); ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; for (int n; o.size() < 300_000 && (n = in.read(b)) > 0; ) o.write(b, 0, n); return Corriente.texto(o.toByteArray()); }
        finally { c.disconnect(); }
    }
    /** «Artista - Canción» de una etiqueta ID3, o "". */
    static String id3(byte[] b) {
        if (b == null || b.length < 20 || b[0] != 'I' || b[1] != 'D' || b[2] != '3') return ""; String ti = "", ar = ""; boolean cuatro = b[3] >= 4;
        for (int p = 10; p + 10 < b.length; ) {
            String q = new String(b, p, 4, StandardCharsets.ISO_8859_1); int g = cuatro ? 7 : 8, n = (b[p + 4] & 255) << 3 * g | (b[p + 5] & 255) << 2 * g | (b[p + 6] & 255) << g | b[p + 7] & 255; if (n <= 0 || p + 10 + n > b.length) break;
            if (q.equals("TIT2") || q.equals("TPE1")) { int e = b[p + 10]; String x = new String(b, p + 11, n - 1, e == 1 ? StandardCharsets.UTF_16 : e == 2 ? StandardCharsets.UTF_16BE : e == 3 ? StandardCharsets.UTF_8 : StandardCharsets.ISO_8859_1).replace("\0", "").trim(); if (q.equals("TIT2")) ti = x; else ar = x; }
            p += 10 + n;
        }
        return ti.isEmpty() ? "" : ar.isEmpty() ? ti : ar + " - " + ti;
    }
}
