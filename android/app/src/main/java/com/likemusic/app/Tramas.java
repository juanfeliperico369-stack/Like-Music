package com.likemusic.app;

/** Corta el sonido de una emisora en tramas de MP3 o AAC, que es como lo pide el decodificador. Si llega basura, busca dónde empieza la siguiente. */
final class Tramas {
    static final class Formato {
        final String mime; final int hz, canales; final byte[] clave;
        Formato(String mime, int hz, int canales, byte[] clave) { this.mime = mime; this.hz = hz; this.canales = canales; this.clave = clave; }
        boolean igual(Formato f) { return f != null && mime.equals(f.mime) && hz == f.hz && canales == f.canales && java.util.Arrays.equals(clave, f.clave); }
    }
    /** titulo: lo que la emisora empezó a decir justo en esta trama, o null. */
    static final class Trama { String titulo; final byte[] d; final Formato f; final long us; Trama(byte[] d, Formato f, long us) { this.d = d; this.f = f; this.us = us; } }

    private static final int[] HZ = {96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350};
    private static final int[][] KB = {{0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448}, {0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384}, {0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320}, {0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256}, {0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160}};
    private byte[] b = new byte[65536]; private int de, a, seguidas; private Formato f;
    /** Bytes que pasaron sin encontrar ninguna trama: si son muchos, no es MP3 ni AAC. */
    int perdidos;

    void meter(byte[] d, int n) {
        if (a + n > b.length) { System.arraycopy(b, de, b, 0, a - de); a -= de; de = 0; if (a + n > b.length) b = java.util.Arrays.copyOf(b, Math.max(b.length * 2, a + n)); }
        System.arraycopy(d, 0, b, a, n); a += n;
    }
    void limpiar() { de = a = seguidas = perdidos = 0; f = null; }

    // Lo que dice la última cabecera leída.
    private String mime; private int hz, canales, largo, cabeza, muestras, perfil, indice;
    private boolean cabecera(int p) {
        if (a - p < 7 || (b[p] & 255) != 255 || (b[p + 1] & 0xE0) != 0xE0) return false; int x = b[p + 1] & 255, y = b[p + 2] & 255, z = b[p + 3] & 255, capa = 4 - (x >> 1 & 3);
        if (capa == 4) { // AAC con cabecera ADTS
            if ((x & 0xF0) != 0xF0) return false; indice = y >> 2 & 15; if (indice > 12) return false; perfil = (y >> 6) + 1; hz = HZ[indice]; canales = (y & 1) << 2 | z >> 6; largo = (z & 3) << 11 | (b[p + 4] & 255) << 3 | (b[p + 5] & 255) >> 5; cabeza = (x & 1) == 1 ? 7 : 9; muestras = 1024 * ((b[p + 6] & 3) + 1); mime = "audio/mp4a-latm"; return largo > cabeza && canales > 0;
        }
        int v = x >> 3 & 3, k = y >> 4, h = y >> 2 & 3; if (v == 1 || k == 0 || k == 15 || h == 3) return false; boolean uno = v == 3;
        hz = new int[]{44100, 48000, 32000}[h] >> (uno ? 0 : v == 2 ? 1 : 2); int kb = KB[uno ? capa - 1 : capa == 1 ? 3 : 4][k] * 1000, pad = y >> 1 & 1;
        muestras = capa == 1 ? 384 : capa == 2 || uno ? 1152 : 576; largo = capa == 1 ? (12 * kb / hz + pad) * 4 : muestras / 8 * kb / hz + pad; cabeza = 0; canales = z >> 6 == 3 ? 1 : 2; mime = capa == 3 ? "audio/mpeg" : "audio/mpeg-L" + capa; return largo > 24;
    }
    /** La trama siguiente, o null si faltan datos. */
    Trama sacar() {
        while (a - de >= 7) {
            if (!cabecera(de)) { saltar(); continue; }
            int l = largo, m = muestras, q = cabeza, fr = hz, ca = canales, pe = perfil, ix = indice; String mi = mime; if (a - de < l + 7) return null;
            // Hasta tener tres seguidas, cada una se confirma con la que viene.
            if (seguidas < 3 && !(cabecera(de + l) && mime.equals(mi) && hz == fr)) { saltar(); continue; }
            boolean aac = q > 0; if (f == null || !f.mime.equals(mi) || f.hz != fr || (aac && f.canales != ca)) { int s = pe << 11 | ix << 7 | ca << 3; f = new Formato(mi, fr, ca == 7 ? 8 : ca, aac ? new byte[]{(byte) (s >> 8), (byte) s} : null); }
            byte[] d = new byte[l - q]; System.arraycopy(b, de + q, d, 0, d.length); de += l; seguidas++; perdidos = 0; return new Trama(d, f, m * 1000000L / fr);
        }
        return null;
    }
    private static final java.util.regex.Pattern CON_DATOS = java.util.regex.Pattern.compile("^(.*?)\\s*-?\\s*text=\"(.*?)\"", java.util.regex.Pattern.DOTALL);
    /** «Artista - Canción», como lo escribe casi toda emisora. Sin guion no se sabe cuál es cuál y no se anota. */
    static String[] titulo(String s) {
        java.util.regex.Matcher m = CON_DATOS.matcher(s); if (m.find()) return new String[]{m.group(1).trim(), m.group(1).trim().isEmpty() ? "" : m.group(2).trim()};
        s = s.trim(); int g = s.indexOf(" - "); return g > 0 ? new String[]{s.substring(0, g).trim(), s.substring(g + 3).trim()} : new String[]{"", ""};
    }
    private void saltar() { de++; perdidos++; seguidas = 0; }
}
