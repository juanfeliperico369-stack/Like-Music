package com.likemusic.app;

import android.content.ContentUris;
import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.graphics.Bitmap;
import android.provider.MediaStore;
import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.SynchronousQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.zip.GZIPOutputStream;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * La sala del Jam por el wifi: los invitados abren un enlace en su navegador y este aparato les entrega la página y los mensajes.
 * Solo existe mientras hay un Jam. Todo cuelga de un camino secreto que va en el enlace; sin él se responde 404.
 * De la música solo salen las canciones que el Jam tiene en la fila, y solo con «Altavoces» encendido.
 */
final class Sala {
    private static final int PUERTO = 8357, TOPE = 8192, GENTE = 40;
    private static Sala sala;
    private final Context c; private final String base; private final ServerSocket oido; private final ThreadPoolExecutor manos;
    private final Map<String, LinkedBlockingQueue<String>> oyentes = new ConcurrentHashMap<>();
    private volatile Set<Long> deja = Collections.emptySet(); private volatile boolean viva = true; private volatile String ultima; private byte[] pagina;

    static synchronized void orden(Context c, JSONObject o) {
        switch (o.optString("o")) {
            case "jam-abre": cerrar(); String t = o.optString("token"); if (!t.matches("[A-Z0-9]{8,32}")) return; Context a = c.getApplicationContext(); new Thread(() -> abrir(a, t), "jam").start(); break;
            case "jam-di": if (sala != null) sala.decir(o.optString("para"), o.optString("m")); break;
            case "jam-deja": if (sala != null) { Set<Long> s = new HashSet<>(); JSONArray l = o.optJSONArray("ids"); for (int i = 0; l != null && i < l.length() && i < 200; i++) s.add(l.optLong(i)); sala.deja = s; } break;
            default: cerrar();
        }
    }
    private static void abrir(Context c, String token) {
        String url = "";
        try {
            InetAddress d = direccion();
            if (d != null) {
                ServerSocket s; try { s = new ServerSocket(PUERTO, 50, d); } catch (IOException e) { s = new ServerSocket(0, 50, d); }
                Sala n = new Sala(c, "/j/" + token + "/", s); synchronized (Sala.class) { cerrar(); sala = n; } new Thread(n::atender, "jam-puerta").start();
                url = "http://" + d.getHostAddress() + ":" + s.getLocalPort() + n.base;
            }
        } catch (IOException e) { url = ""; }
        try { MainActivity.emitir("jam-sala", new JSONObject().put("url", url)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    static synchronized void cerrar() { if (sala == null) return; Sala s = sala; sala = null; s.viva = false; try { s.oido.close(); } catch (IOException e) { /* ya cerrada */ } s.manos.shutdownNow(); }

    private Sala(Context c, String base, ServerSocket oido) { this.c = c; this.base = base; this.oido = oido; manos = new ThreadPoolExecutor(2, GENTE * 3, 20, TimeUnit.SECONDS, new SynchronousQueue<>()); }

    /** La dirección de este aparato en el wifi, o en la zona wifi que comparte. Nunca la de los datos móviles. */
    private static InetAddress direccion() throws IOException {
        InetAddress mejor = null; int nota = 0;
        for (Iterator<NetworkInterface> i = Collections.list(NetworkInterface.getNetworkInterfaces()).iterator(); i.hasNext(); ) {
            NetworkInterface n = i.next(); if (!n.isUp() || n.isLoopback() || n.isPointToPoint()) continue; String q = n.getName();
            int v = q.matches("(wlan|ap|swlan|softap|wifi).*") ? 3 : q.startsWith("eth") ? 2 : q.matches("(rmnet|ccmni|pdp|v4-rmnet).*") ? 0 : 1;
            for (InetAddress d : Collections.list(n.getInetAddresses())) if (d instanceof Inet4Address && d.isSiteLocalAddress() && v > nota) { mejor = d; nota = v; }
        }
        return mejor;
    }
    private void atender() {
        while (viva) try { Socket s = oido.accept(); try { manos.execute(() -> { try (Socket x = s) { x.setSoTimeout(15_000); x.setTcpNoDelay(true); una(x); } catch (IOException | RuntimeException e) { /* se fue a mitad de camino */ } }); } catch (RuntimeException e) { s.close(); } } catch (IOException e) { if (!viva) return; }
    }
    private void una(Socket s) throws IOException {
        InputStream in = new BufferedInputStream(s.getInputStream()); OutputStream out = new BufferedOutputStream(s.getOutputStream(), 32768);
        String[] p = linea(in).split(" "); if (p.length < 2) return; long largo = 0, desde = -1, hasta = -1; boolean gz = false; int n = 0;
        for (String l; !(l = linea(in)).isEmpty(); ) {
            if (++n > 80) return; int k = l.indexOf(':'); if (k < 0) continue; String q = l.substring(0, k).trim().toLowerCase(java.util.Locale.ROOT), v = l.substring(k + 1).trim();
            if (q.equals("content-length")) largo = numero(v, 0); else if (q.equals("accept-encoding")) gz = v.contains("gzip"); else if (q.equals("range") && v.startsWith("bytes=")) { String[] r = v.substring(6).split("-", 2); desde = numero(r[0], -1); if (r.length > 1) hasta = numero(r[1], -1); }
        }
        String ruta = p[1], id = ""; int k = ruta.indexOf('?'); if (k >= 0) { String q = ruta.substring(k + 1); ruta = ruta.substring(0, k); if (q.startsWith("id=")) id = q.substring(3); }
        if (!ruta.startsWith(base)) { decir(out, 404, "text/plain", new byte[0], ""); return; }
        String r = ruta.substring(base.length()); boolean quien = id.matches("[A-Z0-9]{4,12}");
        if (p[0].equals("POST")) { if (!r.equals("di") || !quien || largo < 1 || largo > TOPE) { decir(out, 400, "text/plain", new byte[0], ""); return; } recibir(in, (int) largo, id); decir(out, 204, "text/plain", new byte[0], ""); return; }
        if (!p[0].equals("GET")) { decir(out, 405, "text/plain", new byte[0], ""); return; }
        if (r.isEmpty()) { byte[] h = pagina(); decir(out, 200, "text/html; charset=utf-8", gz ? h : desinflar(h), gz ? "Content-Encoding: gzip\r\n" : ""); }
        else if (r.equals("oye") && quien) oir(s, out, id);
        else if (r.startsWith("s/")) cancion(out, numero(r.substring(2), -1), desde, hasta);
        else if (r.startsWith("arte/")) { Bitmap b = Arte.leer(c, numero(r.substring(5), -1), 300); if (b == null) decir(out, 404, "text/plain", new byte[0], ""); else { ByteArrayOutputStream o = new ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.JPEG, 82, o); decir(out, 200, "image/jpeg", o.toByteArray(), "Cache-Control: max-age=3600\r\n"); } }
        else decir(out, 404, "text/plain", new byte[0], "");
    }
    private void recibir(InputStream in, int largo, String id) throws IOException {
        byte[] b = new byte[largo]; for (int k = 0, n; k < largo; k += n) if ((n = in.read(b, k, largo - k)) < 0) return;
        try { MainActivity.emitir("jam", new JSONObject().put("de", id).put("m", new String(b, StandardCharsets.UTF_8))); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    /** Los avisos para un invitado: la conexión queda abierta y por ella le llega todo. */
    private void oir(Socket s, OutputStream out, String id) throws IOException {
        if (oyentes.size() >= GENTE && !oyentes.containsKey(id)) { decir(out, 503, "text/plain", new byte[0], ""); return; }
        LinkedBlockingQueue<String> q = new LinkedBlockingQueue<>(200); oyentes.put(id, q);
        try {
            out.write("HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-store\r\nConnection: close\r\nX-Content-Type-Options: nosniff\r\n\r\nretry: 1500\n\n".getBytes(StandardCharsets.UTF_8)); String u = ultima; if (u != null) escribir(out, u); out.flush();
            while (viva && oyentes.get(id) == q) { String m = q.poll(12, TimeUnit.SECONDS); if (m == null) out.write(":\n\n".getBytes(StandardCharsets.UTF_8)); else do escribir(out, m); while ((m = q.poll()) != null); out.flush(); }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); } finally { oyentes.remove(id, q); }
    }
    private static void escribir(OutputStream out, String m) throws IOException { out.write(("data: " + m.replace("\n", " ").replace("\r", " ") + "\n\n").getBytes(StandardCharsets.UTF_8)); }
    private void decir(String para, String m) { if (para.isEmpty()) { if (m.startsWith("{\"t\":\"sala\"")) ultima = m; for (LinkedBlockingQueue<String> q : oyentes.values()) q.offer(m); } else { LinkedBlockingQueue<String> q = oyentes.get(para); if (q != null) q.offer(m); } }

    private void cancion(OutputStream out, long id, long desde, long hasta) throws IOException {
        if (!deja.contains(id)) { decir(out, 404, "text/plain", new byte[0], ""); return; }
        android.net.Uri u = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id); String tipo = c.getContentResolver().getType(u);
        try (AssetFileDescriptor f = c.getContentResolver().openAssetFileDescriptor(u, "r")) {
            if (f == null) { decir(out, 404, "text/plain", new byte[0], ""); return; }
            long t = f.getLength(); boolean parte = desde >= 0 && desde < t; if (!parte) desde = 0; if (!parte || hasta < 0 || hasta >= t) hasta = t - 1;
            out.write(((parte ? "HTTP/1.1 206 Partial Content\r\nContent-Range: bytes " + desde + "-" + hasta + "/" + t + "\r\n" : "HTTP/1.1 200 OK\r\n") + "Content-Type: " + (tipo == null ? "audio/mpeg" : tipo) + "\r\nContent-Length: " + (hasta - desde + 1) + "\r\nAccept-Ranges: bytes\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            try (FileInputStream in = f.createInputStream()) { for (long v = 0; v < desde; ) { long x = in.skip(desde - v); if (x <= 0) return; v += x; } byte[] b = new byte[65536]; for (long q = hasta - desde + 1; q > 0; ) { int n = in.read(b, 0, (int) Math.min(b.length, q)); if (n < 0) break; out.write(b, 0, n); q -= n; } }
        } catch (IOException | SecurityException e) { return; }
        out.flush();
    }
    /** La misma app, con una marca que le dice que está de invitada. Se guarda comprimida. */
    private synchronized byte[] pagina() throws IOException {
        if (pagina != null) return pagina; ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[32768];
        try (InputStream in = c.getAssets().open("index.html")) { for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); }
        String h = o.toString("UTF-8").replaceFirst("<head>", "<head><script>window.LM_SALA={base:'" + base + "'}</script>"); ByteArrayOutputStream z = new ByteArrayOutputStream(); try (GZIPOutputStream g = new GZIPOutputStream(z)) { g.write(h.getBytes(StandardCharsets.UTF_8)); } return pagina = z.toByteArray();
    }
    private static byte[] desinflar(byte[] z) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[32768]; try (InputStream in = new java.util.zip.GZIPInputStream(new java.io.ByteArrayInputStream(z))) { for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); } return o.toByteArray(); }
    private static void decir(OutputStream out, int n, String tipo, byte[] b, String mas) throws IOException { out.write(("HTTP/1.1 " + n + (n < 300 ? " OK" : " No") + "\r\nContent-Type: " + tipo + "\r\nContent-Length: " + b.length + "\r\n" + mas + "X-Content-Type-Options: nosniff\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8)); out.write(b); out.flush(); }
    private static long numero(String s, long si) { try { return Long.parseLong(s.trim()); } catch (NumberFormatException e) { return si; } }
    private static String linea(InputStream in) throws IOException { StringBuilder s = new StringBuilder(); for (int b; (b = in.read()) >= 0 && b != '\n'; ) { if (b != '\r') s.append((char) b); if (s.length() > 4096) throw new IOException("larga"); } return s.toString(); }
}
