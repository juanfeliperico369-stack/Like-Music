package com.likemusic.app;

import java.io.ByteArrayOutputStream;
import java.io.Closeable;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.InetSocketAddress;
import java.net.ProtocolException;
import java.net.Socket;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.net.ssl.SSLSocketFactory;

/**
 * La conexión con una emisora: sigue las direcciones que redirigen, abre las listas (.pls y .m3u) y separa del sonido los títulos que
 * la emisora escribe en medio. No usa nada de Android: pruebas/radio.sh la prueba con emisoras de verdad.
 */
final class Corriente implements Closeable {
    interface Titulo { void dice(String todo); }
    /** La emisora transmite por pedacitos (HLS): eso lo abre el reproductor del sistema. */
    static final class PorPedazos extends IOException { final String url; PorPedazos(String url) { super("hls"); this.url = url; } }
    /** Contestó, pero no con sonido. */
    static final class SinSonido extends IOException { SinSonido(String m) { super(m); } }

    static final String QUIEN = "LikeMusic/2 (Android)";
    private static final Pattern TITULO = Pattern.compile("StreamTitle='(.*?)';(?:\\s*Stream|\\s*$|\\s*\\w+=)", Pattern.DOTALL);
    private static final Pattern ENLACE = Pattern.compile("(?im)^\\s*(?:File\\d+\\s*=\\s*)?(https?://\\S+)");
    final String url, tipo; private final InputStream in; private final Closeable cerrar; private final int cada; private int falta; private final Titulo t;

    private Corriente(String url, String tipo, InputStream in, int cada, Closeable cerrar, Titulo t) { this.url = url; this.tipo = tipo; this.in = in; this.cada = cada > 0 && cada < 1 << 20 ? cada : 0; falta = this.cada; this.cerrar = cerrar; this.t = t; }

    static Corriente abrir(String url, Titulo t) throws IOException { return abrir(url, t, 0); }
    private static Corriente abrir(String url, Titulo t, int salto) throws IOException {
        if (salto > 7) throw new SinSonido("vueltas"); URL u = new URL(url); if (!u.getProtocol().startsWith("http")) throw new SinSonido("direccion");
        HttpURLConnection c = (HttpURLConnection) u.openConnection(); c.setConnectTimeout(9000); c.setReadTimeout(12000); c.setInstanceFollowRedirects(false); c.setUseCaches(false);
        c.setRequestProperty("Icy-MetaData", "1"); c.setRequestProperty("User-Agent", QUIEN); c.setRequestProperty("Accept", "*/*"); c.setRequestProperty("Accept-Encoding", "identity");
        int r; try { r = c.getResponseCode(); } catch (ProtocolException e) { r = -1; } catch (IOException e) { c.disconnect(); throw e; }
        if (r < 0) { c.disconnect(); return aMano(u, t, salto); } // «ICY 200 OK»: servidores viejos que no hablan HTTP del todo
        if (r >= 300 && r < 400 && c.getHeaderField("Location") != null) { String a = new URL(u, c.getHeaderField("Location")).toString(); c.disconnect(); return abrir(a, t, salto + 1); }
        if (r >= 400) { c.disconnect(); throw new SinSonido("respuesta " + r); }
        return entender(url, String.valueOf(c.getContentType()), c.getInputStream(), c.getHeaderFieldInt("icy-metaint", 0), c::disconnect, t, salto);
    }
    private static Corriente entender(String url, String mime, InputStream in, int cada, Closeable cerrar, Titulo t, int salto) throws IOException {
        String m = mime.toLowerCase(Locale.ROOT), camino = url.toLowerCase(Locale.ROOT).replaceAll("[?#].*", "");
        boolean lista = m.contains("mpegurl") || m.contains("scpls") || m.contains("text/") || ((camino.endsWith(".pls") || camino.endsWith(".m3u") || camino.endsWith(".m3u8")) && !m.startsWith("audio/mpeg") && !m.startsWith("audio/aac"));
        if (!lista) return new Corriente(url, m, in, cada, cerrar, t);
        ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[4096];
        try { for (int n; o.size() < 65536 && (n = in.read(b)) > 0; ) o.write(b, 0, n); } finally { cerrar.close(); }
        String s = texto(o.toByteArray()); if (s.contains("#EXT-X-")) throw new PorPedazos(url);
        Matcher x = ENLACE.matcher(s); if (s.toLowerCase(Locale.ROOT).contains("<html") || !x.find()) throw new SinSonido("no es sonido"); return abrir(x.group(1), t, salto + 1);
    }
    private static Corriente aMano(URL u, Titulo t, int salto) throws IOException {
        boolean s = u.getProtocol().equals("https"); int p = u.getPort() > 0 ? u.getPort() : s ? 443 : 80; Socket k = new Socket(); boolean bien = false;
        try {
            k.connect(new InetSocketAddress(u.getHost(), p), 9000); k.setSoTimeout(12000); if (s) k = ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(k, u.getHost(), p, true);
            if (s && !javax.net.ssl.HttpsURLConnection.getDefaultHostnameVerifier().verify(u.getHost(), ((javax.net.ssl.SSLSocket) k).getSession())) throw new SinSonido("certificado");
            k.getOutputStream().write(("GET " + (u.getFile().isEmpty() ? "/" : u.getFile()) + " HTTP/1.0\r\nHost: " + u.getHost() + "\r\nUser-Agent: " + QUIEN + "\r\nIcy-MetaData: 1\r\nAccept: */*\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1));
            InputStream in = new java.io.BufferedInputStream(k.getInputStream(), 16384); String l = linea(in), mime = "", va = null; int cada = 0; if (!l.matches("(ICY|HTTP/\\S+) (200|30\\d).*")) throw new SinSonido("respuesta " + (l.length() > 40 ? l.substring(0, 40) : l));
            for (int i = 0; i < 60 && !(l = linea(in)).isEmpty(); i++) { int d = l.indexOf(':'); if (d < 0) continue; String q = l.substring(0, d).trim().toLowerCase(Locale.ROOT), v = l.substring(d + 1).trim(); if (q.equals("content-type")) mime = v; else if (q.equals("location")) va = v; else if (q.equals("icy-metaint")) try { cada = Integer.parseInt(v); } catch (NumberFormatException e) { /* no escribe títulos */ } }
            if (va != null) return abrir(new URL(u, va).toString(), t, salto + 1); final Socket z = k; Corriente c = entender(u.toString(), mime, in, cada, z::close, t, salto); bien = true; return c;
        } finally { if (!bien) k.close(); }
    }
    private static String linea(InputStream in) throws IOException { StringBuilder s = new StringBuilder(); for (int c; (c = in.read()) >= 0 && c != '\n' && s.length() < 4096; ) if (c != '\r') s.append((char) c); return s.toString(); }

    /** Solo sonido: los títulos se apartan y se avisan. -1 si la emisora colgó. */
    int leer(byte[] b) throws IOException {
        if (cada > 0 && falta == 0) { titulo(); falta = cada; }
        int n = in.read(b, 0, cada > 0 ? Math.min(b.length, falta) : b.length); if (n > 0 && cada > 0) falta -= n; return n;
    }
    private void titulo() throws IOException {
        int largo = in.read(); if (largo < 0) throw new EOFException(); if (largo == 0) return; byte[] b = new byte[largo * 16];
        for (int v = 0; v < b.length; ) { int n = in.read(b, v, b.length - v); if (n < 0) throw new EOFException(); v += n; }
        Matcher m = TITULO.matcher(texto(b).replace("\0", "")); if (m.find() && t != null) t.dice(m.group(1).trim());
    }
    static String texto(byte[] b) { try { return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(b)).toString(); } catch (CharacterCodingException e) { return new String(b, StandardCharsets.ISO_8859_1); } }
    @Override public void close() { try { cerrar.close(); } catch (IOException | RuntimeException e) { /* ya estaba cerrada */ } }
}
