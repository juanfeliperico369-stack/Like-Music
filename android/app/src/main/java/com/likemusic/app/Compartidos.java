package com.likemusic.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Entrega a otras apps solo los archivos que la persona decidió compartir (tarjetas, videos, canciones y copias). */
public final class Compartidos extends ContentProvider {
    static File carpeta(Context c) { File d = new File(c.getCacheDir(), "compartir"); d.mkdirs(); return d; }
    static Uri uri(Context c, File f) { return new Uri.Builder().scheme("content").authority(c.getPackageName() + ".compartidos").appendPath(f.getName()).build(); }

    private File archivo(Uri u) { return new File(carpeta(getContext()), new File(String.valueOf(u.getLastPathSegment())).getName()); }

    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException { return ParcelFileDescriptor.open(archivo(u), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public String getType(Uri u) { String n = archivo(u).getName(); return n.endsWith(".png") ? "image/png" : n.endsWith(".mp4") ? "video/mp4" : n.endsWith(".m4a") ? "audio/mp4" : n.endsWith(".wav") ? "audio/wav" : n.endsWith(".webm") ? "audio/webm" : n.endsWith(".ogg") ? "audio/ogg" : "application/json"; }

    @Override public Cursor query(Uri u, String[] col, String s, String[] a, String o) {
        File f = archivo(u);
        String[] c = col != null ? col : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        Object[] v = new Object[c.length];
        for (int i = 0; i < c.length; i++) v[i] = OpenableColumns.DISPLAY_NAME.equals(c[i]) ? f.getName() : OpenableColumns.SIZE.equals(c[i]) ? (Object) f.length() : null;
        MatrixCursor m = new MatrixCursor(c); m.addRow(v); return m;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
