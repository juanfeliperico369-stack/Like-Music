package com.likemusic.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import java.io.ByteArrayOutputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONException;
import org.json.JSONObject;

/** El archivo que la persona escoge para su copia: puede estar en su Drive, en otra nube o en el celular. Android guarda el permiso solo para ese archivo. */
final class Archivo {
    private static final int LEER_Y_ESCRIBIR = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private Archivo() { }

    private static SharedPreferences notas(Context c) { return c.getSharedPreferences("archivo", Context.MODE_PRIVATE); }
    private static void responder(String clave, String valor) {
        try { MainActivity.emitir("archivo", new JSONObject().put(clave, valor)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    static void pedir(Activity a, String orden, String dato, int codigo) {
        if (orden.equals("crear") || orden.equals("abrir")) {
            boolean nuevo = orden.equals("crear");
            Intent x = new Intent(nuevo ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(nuevo ? "application/json" : "*/*").addFlags(LEER_Y_ESCRIBIR | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
            if (nuevo) x.putExtra(Intent.EXTRA_TITLE, "like-music.json");
            a.runOnUiThread(() -> { try { a.startActivityForResult(x, codigo); } catch (ActivityNotFoundException e) { responder("error", "error"); } });
            return;
        }
        Context c = a.getApplicationContext();
        // Una nube puede tardar: nunca en el hilo de la página.
        new Thread(() -> {
            String s = notas(c).getString("uri", null); if (s == null) { responder("error", "permiso"); return; }
            Uri u = Uri.parse(s); ContentResolver r = c.getContentResolver();
            try {
                switch (orden) {
                    case "leer": responder("texto", leer(r, u)); break;
                    case "escribir": escribir(r, u, dato.getBytes(StandardCharsets.UTF_8)); responder("listo", "si"); break;
                    case "borrar": DocumentsContract.deleteDocument(r, u); responder("listo", "si"); break;
                    default: soltar(c, u); responder("listo", "si");
                }
            } catch (SecurityException | FileNotFoundException e) { responder("error", "permiso");
            } catch (IOException | RuntimeException e) { responder("error", "error"); }
        }).start();
    }
    static void volver(Context c, int resultado, Intent d) {
        Uri u = d == null ? null : d.getData(); if (resultado != Activity.RESULT_OK || u == null) { responder("error", "cancelada"); return; }
        String antes = notas(c).getString("uri", null);
        try { c.getContentResolver().takePersistableUriPermission(u, LEER_Y_ESCRIBIR); } catch (SecurityException e) { responder("error", "error"); return; }
        if (antes != null && !antes.equals(u.toString())) soltar(c, Uri.parse(antes));
        notas(c).edit().putString("uri", u.toString()).apply(); responder("nombre", nombre(c, u));
    }
    private static void soltar(Context c, Uri u) {
        notas(c).edit().clear().apply();
        try { c.getContentResolver().releasePersistableUriPermission(u, LEER_Y_ESCRIBIR); } catch (SecurityException e) { /* ya no lo tenía */ }
    }
    private static String nombre(Context c, Uri u) {
        try (Cursor k = c.getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) { if (k != null && k.moveToFirst() && k.getString(0) != null) return k.getString(0); } catch (RuntimeException e) { /* algunas nubes no lo dicen */ }
        return "like-music.json";
    }
    private static String leer(ContentResolver r, Uri u) throws IOException {
        try (InputStream in = r.openInputStream(u)) {
            if (in == null) throw new FileNotFoundException();
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); return o.toString("UTF-8");
        }
    }
    /** «wt» vacía el archivo antes de escribir. Algunas nubes solo conocen «w», y reemplazan todo igual. */
    private static void escribir(ContentResolver r, Uri u, byte[] b) throws IOException {
        OutputStream o; try { o = r.openOutputStream(u, "wt"); } catch (FileNotFoundException | RuntimeException e) { if (e instanceof SecurityException) throw e; o = r.openOutputStream(u, "w"); }
        if (o == null) throw new FileNotFoundException(); try (OutputStream x = o) { x.write(b); }
    }
}
