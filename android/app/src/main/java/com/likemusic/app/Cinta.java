package com.likemusic.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaFormat;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;

/** Lo que el video de una escena necesita del celular: codificar el sonido en AAC y dejar el archivo en la galería. */
final class Cinta {
    private Cinta() { }

    /** De muestras de 16 bits en dos canales a AAC. Devuelve primero la descripción y después cada trama, todas con su largo en dos bytes. */
    static byte[] aac(File pcm, int hz) throws IOException {
        MediaFormat f = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, hz, 2);
        f.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC); f.setInteger(MediaFormat.KEY_BIT_RATE, 192000); f.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
        ByteArrayOutputStream tramas = new ByteArrayOutputStream(); byte[] descripcion = null; MediaCodec k = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
        try (InputStream in = new BufferedInputStream(new FileInputStream(pcm), 65536)) {
            k.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE); k.start();
            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo(); boolean fin = false; long van = 0; byte[] lote = new byte[8192]; long limite = System.currentTimeMillis() + 60000;
            while (System.currentTimeMillis() < limite) {
                if (!fin) {
                    int i = k.dequeueInputBuffer(2000);
                    if (i >= 0) {
                        ByteBuffer b = k.getInputBuffer(i); if (b == null) throw new IOException("sin espacio de entrada"); b.clear();
                        int n = leer(in, lote, Math.min(lote.length, b.remaining()) & ~3); long us = van * 1000000L / (hz * 4L);
                        if (n <= 0) { fin = true; k.queueInputBuffer(i, 0, 0, us, MediaCodec.BUFFER_FLAG_END_OF_STREAM); } else { b.put(lote, 0, n); k.queueInputBuffer(i, 0, n, us, 0); van += n; }
                    }
                }
                int o = k.dequeueOutputBuffer(info, 2000);
                if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { ByteBuffer d = k.getOutputFormat().getByteBuffer("csd-0"); if (d != null) { descripcion = new byte[d.remaining()]; d.get(descripcion); } continue; }
                if (o < 0) continue;
                ByteBuffer b = k.getOutputBuffer(o);
                if (b != null && info.size > 0) {
                    byte[] t = new byte[info.size]; b.position(info.offset); b.get(t);
                    if ((info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) descripcion = t; else anotar(tramas, t);
                }
                k.releaseOutputBuffer(o, false);
                if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
                    if (descripcion == null) throw new IOException("sin descripción");
                    ByteArrayOutputStream r = new ByteArrayOutputStream(); anotar(r, descripcion); tramas.writeTo(r); return r.toByteArray();
                }
            }
            throw new IOException("tardó demasiado");
        } finally { k.release(); }
    }
    private static int leer(InputStream in, byte[] b, int cuantos) throws IOException { int n = 0; while (n < cuantos) { int m = in.read(b, n, cuantos - n); if (m < 0) break; n += m; } return n & ~3; }
    private static void anotar(ByteArrayOutputStream o, byte[] t) { o.write(t.length >> 8); o.write(t.length); o.write(t, 0, t.length); }

    /** Deja el video en Movies/Like Music. Desde Android 10 no pide permisos; en los anteriores se guarda con «Compartir». */
    static boolean guardar(Context c, File f) {
        if (Build.VERSION.SDK_INT < 29) return false;
        ContentResolver r = c.getContentResolver(); ContentValues v = new ContentValues(); String nombre = f.getName().replace(".mp4", "-" + System.currentTimeMillis() / 1000 + ".mp4");
        v.put(MediaStore.Video.Media.DISPLAY_NAME, nombre); v.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4"); v.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Like Music"); v.put(MediaStore.Video.Media.IS_PENDING, 1);
        Uri u = null;
        try {
            u = r.insert(MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v); if (u == null) return false;
            try (InputStream in = new FileInputStream(f); OutputStream o = r.openOutputStream(u)) { if (o == null) throw new IOException("sin salida"); byte[] b = new byte[65536]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); }
            v.clear(); v.put(MediaStore.Video.Media.IS_PENDING, 0); r.update(u, v, null, null); return true;
        } catch (IOException | RuntimeException e) { if (u != null) r.delete(u, null, null); return false; }
    }

    /** Una canción hecha aquí queda en Music/Like Music, donde la encuentran todas las apps. */
    /** Una canción que llegó por el wifi. Queda en la carpeta de música del equipo, con su nombre, y no se repite. */
    @SuppressWarnings("deprecation")
    static boolean guardarRecibida(Context c, File f, String nombre) {
        int p = nombre.lastIndexOf('.'); String mime = p < 0 ? null : android.webkit.MimeTypeMap.getSingleton().getMimeTypeFromExtension(nombre.substring(p + 1).toLowerCase(java.util.Locale.ROOT)); if (mime == null || !mime.startsWith("audio/")) mime = "audio/mpeg";
        if (Build.VERSION.SDK_INT < 29) {
            File d = new File(c.getExternalFilesDir(Environment.DIRECTORY_MUSIC), nombre); if (d.length() == f.length() && f.length() > 0) return true;
            try (InputStream in = new FileInputStream(f); OutputStream o = new java.io.FileOutputStream(d)) { byte[] b = new byte[65536]; for (int k; (k = in.read(b)) > 0; ) o.write(b, 0, k); } catch (IOException e) { d.delete(); return false; }
            android.media.MediaScannerConnection.scanFile(c, new String[]{d.getPath()}, new String[]{mime}, null); return true;
        }
        ContentResolver r = c.getContentResolver(); Uri donde = MediaStore.Audio.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), u = null;
        try (android.database.Cursor k = r.query(donde, new String[]{MediaStore.Audio.Media._ID}, MediaStore.Audio.Media.DISPLAY_NAME + "=? AND " + MediaStore.Audio.Media.SIZE + "=?", new String[]{nombre, String.valueOf(f.length())}, null)) { if (k != null && k.moveToFirst()) return true; }
        ContentValues v = new ContentValues(); v.put(MediaStore.Audio.Media.DISPLAY_NAME, nombre); v.put(MediaStore.Audio.Media.MIME_TYPE, mime); v.put(MediaStore.Audio.Media.RELATIVE_PATH, Environment.DIRECTORY_MUSIC + "/Like Music"); v.put(MediaStore.Audio.Media.IS_PENDING, 1);
        try {
            u = r.insert(donde, v); if (u == null) return false;
            try (InputStream in = new FileInputStream(f); OutputStream o = r.openOutputStream(u)) { if (o == null) throw new IOException("sin salida"); byte[] b = new byte[65536]; for (int k; (k = in.read(b)) > 0; ) o.write(b, 0, k); }
            v.clear(); v.put(MediaStore.Audio.Media.IS_PENDING, 0); r.update(u, v, null, null); return true;
        } catch (IOException | RuntimeException e) { if (u != null) r.delete(u, null, null); return false; }
    }
    static boolean guardarMusica(Context c, File f, String titulo) {
        if (Build.VERSION.SDK_INT < 29) return false;
        ContentResolver r = c.getContentResolver(); ContentValues v = new ContentValues(); String n = f.getName(); int p = n.lastIndexOf('.'); String fin = p < 0 ? "" : n.substring(p);
        String mime = fin.equals(".m4a") ? "audio/mp4" : fin.equals(".wav") ? "audio/x-wav" : fin.equals(".ogg") ? "audio/ogg" : "audio/webm";
        v.put(MediaStore.Audio.Media.DISPLAY_NAME, (p < 0 ? n : n.substring(0, p)) + "-" + System.currentTimeMillis() / 1000 + fin); v.put(MediaStore.Audio.Media.MIME_TYPE, mime); v.put(MediaStore.Audio.Media.TITLE, titulo); v.put(MediaStore.Audio.Media.ALBUM, "Like Music"); v.put(MediaStore.Audio.Media.RELATIVE_PATH, Environment.DIRECTORY_MUSIC + "/Like Music"); v.put(MediaStore.Audio.Media.IS_PENDING, 1);
        Uri u = null;
        try {
            u = r.insert(MediaStore.Audio.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v); if (u == null) return false;
            try (InputStream in = new FileInputStream(f); OutputStream o = r.openOutputStream(u)) { if (o == null) throw new IOException("sin salida"); byte[] b = new byte[65536]; for (int k; (k = in.read(b)) > 0; ) o.write(b, 0, k); }
            v.clear(); v.put(MediaStore.Audio.Media.IS_PENDING, 0); r.update(u, v, null, null); return true;
        } catch (IOException | RuntimeException e) { if (u != null) r.delete(u, null, null); return false; }
    }
}
