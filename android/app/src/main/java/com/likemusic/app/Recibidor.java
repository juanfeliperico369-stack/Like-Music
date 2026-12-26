package com.likemusic.app;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Collections;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;

/**
 * Recibe canciones, letras y copias que manda otro equipo de la misma red: el celular abre una página que sirve este aparato y escoge el archivo.
 * Nada pasa por internet. Solo atiende a la red de la casa, solo con la clave que sale en la pantalla y solo mientras esa pantalla está abierta.
 */
final class Recibidor {
    interface Llega { void archivo(File f, String nombre); }
    private static final long TOPE = 300L * 1024 * 1024; private static final String LETRAS = "23456789abcdefghjkmnpqrstuvwxyz";
    private final ServerSocket puerta; private final ExecutorService manos = Executors.newFixedThreadPool(3); private final File carpeta; private final String pagina; private final Llega llega; private final InetAddress yo;
    final String clave; private int cuenta;

    Recibidor(File carpeta, String pagina, Llega llega) throws IOException { this(casa(), carpeta, pagina, llega); }
    Recibidor(InetAddress donde, File carpeta, String pagina, Llega llega) throws IOException {
        yo = donde; if (yo == null) throw new IOException("sin red"); this.carpeta = carpeta; this.pagina = pagina; this.llega = llega; if (!carpeta.isDirectory() && !carpeta.mkdirs()) throw new IOException("sin espacio");
        StringBuilder s = new StringBuilder(); SecureRandom r = new SecureRandom(); for (int i = 0; i < 6; i++) s.append(LETRAS.charAt(r.nextInt(LETRAS.length()))); clave = s.toString();
        ServerSocket p; try { p = new ServerSocket(8421, 8, yo); } catch (IOException e) { p = new ServerSocket(0, 8, yo); } puerta = p;
        Thread t = new Thread(() -> { while (!puerta.isClosed()) try { Socket c = puerta.accept(); try { manos.execute(() -> atender(c)); } catch (RejectedExecutionException e) { c.close(); } } catch (IOException e) { /* se cerró la puerta */ } }, "recibidor"); t.setDaemon(true); t.start();
    }
    String direccion() { return "http://" + yo.getHostAddress() + ":" + puerta.getLocalPort() + "/" + clave; }
    void cerrar() { try { puerta.close(); } catch (IOException e) { /* ya estaba cerrada */ } manos.shutdown(); }

    /** La dirección de este aparato en la red de la casa; prefiere wifi y cable. */
    static InetAddress casa() {
        InetAddress otra = null;
        try { for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) { if (!n.isUp() || n.isLoopback() || n.isPointToPoint()) continue; for (InetAddress a : Collections.list(n.getInetAddresses())) if (a instanceof Inet4Address && a.isSiteLocalAddress()) { if (n.getName().matches("(wlan|eth|en|ap).*")) return a; otra = a; } } } catch (IOException | NullPointerException e) { return otra; }
        return otra;
    }

    private void atender(Socket c) {
        try (Socket s = c) {
            s.setSoTimeout(20000); if (!s.getInetAddress().isSiteLocalAddress() && !s.getInetAddress().isLoopbackAddress()) return;
            InputStream in = new BufferedInputStream(s.getInputStream(), 65536); OutputStream out = s.getOutputStream(); String[] p = renglon(in).split(" "); if (p.length < 2) return; long largo = -1;
            for (int i = 0; i < 80; i++) { String h = renglon(in); if (h.isEmpty()) break; if (h.toLowerCase(Locale.ROOT).startsWith("content-length:")) try { largo = Long.parseLong(h.substring(15).trim()); } catch (NumberFormatException e) { largo = -1; } }
            int q = p[1].indexOf('?'); String ruta = q < 0 ? p[1] : p[1].substring(0, q);
            if (!ruta.equals("/" + clave)) { responder(out, "404 Not Found", "text/plain", "Mira otra vez la dirección en la pantalla."); return; }
            if (p[0].equals("GET")) { responder(out, "200 OK", "text/html", pagina); return; }
            if (!p[0].equals("POST")) { responder(out, "405 Method Not Allowed", "text/plain", ""); return; }
            if (largo <= 0) { responder(out, "411 Length Required", "text/plain", "El archivo llegó vacío."); return; } if (largo > TOPE || largo > carpeta.getUsableSpace() - 20L * 1024 * 1024) { responder(out, "413 Content Too Large", "text/plain", "El archivo es muy grande para este equipo."); return; }
            String nombre = "Archivo"; if (q > 0 && p[1].startsWith("n=", q + 1)) try { nombre = URLDecoder.decode(p[1].substring(q + 3), "UTF-8"); } catch (IllegalArgumentException e) { /* queda «Archivo» */ }
            nombre = nombre.replaceAll("[\\p{Cntrl}/\\\\]", " ").trim(); if (nombre.length() > 160) nombre = nombre.substring(nombre.length() - 160); File f; synchronized (this) { f = new File(carpeta, "r" + (++cuenta)); } boolean entero = false;
            try (FileOutputStream o = new FileOutputStream(f)) { byte[] b = new byte[65536]; long falta = largo; for (int n; falta > 0 && (n = in.read(b, 0, (int) Math.min(b.length, falta))) > 0; falta -= n) o.write(b, 0, n); entero = falta == 0; } finally { if (!entero) f.delete(); }
            if (!entero) return; responder(out, "200 OK", "text/plain", "Listo"); llega.archivo(f, nombre.isEmpty() ? "Archivo" : nombre);
        } catch (IOException e) { /* el otro equipo cortó: puede volver a intentarlo */ }
    }
    private static String renglon(InputStream in) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); for (int b; (b = in.read()) >= 0 && b != '\n'; ) { if (b != '\r') o.write(b); if (o.size() > 8192) throw new IOException("renglón muy largo"); } return new String(o.toByteArray(), StandardCharsets.UTF_8); }
    private static void responder(OutputStream o, String estado, String tipo, String t) throws IOException {
        byte[] b = t.getBytes(StandardCharsets.UTF_8); o.write(("HTTP/1.1 " + estado + "\r\nContent-Type: " + tipo + "; charset=utf-8\r\nContent-Length: " + b.length + "\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\nReferrer-Policy: no-referrer\r\n\r\n").getBytes(StandardCharsets.UTF_8)); o.write(b); o.flush();
    }
}
