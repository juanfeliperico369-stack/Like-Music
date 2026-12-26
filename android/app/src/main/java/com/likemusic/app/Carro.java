package com.likemusic.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.media.MediaDescription;
import android.media.browse.MediaBrowser;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Process;
import android.service.media.MediaBrowserService;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** La música en el tablero del carro (Android Auto). La página deja escrita la lista completa, con la cola de cada cosa: así funciona aunque la app esté cerrada. */
public final class Carro extends MediaBrowserService {
    private static final String RAIZ = "raiz";
    /** Quién puede mirar la lista, además del sistema: Android Auto, el asistente de Google y el simulador de pruebas. */
    private static final Set<String> CONOCIDOS = new HashSet<>(Arrays.asList("com.google.android.projection.gearhead", "com.google.android.googlequicksearchbox", "com.google.android.carassistant", "com.google.android.apps.bard", "com.google.android.wearable.app", "com.android.bluetooth"));
    private static Carro vivo;
    private boolean atado;
    private final ServiceConnection union = new ServiceConnection() {
        @Override public void onServiceConnected(ComponentName c, IBinder b) { if (getSessionToken() == null && ServicioMusica.ficha() != null) setSessionToken(ServicioMusica.ficha()); }
        @Override public void onServiceDisconnected(ComponentName c) { }
    };

    @Override public void onCreate() { super.onCreate(); vivo = this; atado = bindService(new Intent(this, ServicioMusica.class).setAction("carro"), union, BIND_AUTO_CREATE); }
    @Override public void onDestroy() { vivo = null; if (atado) unbindService(union); super.onDestroy(); }

    private boolean deConfianza(String paquete, int uid) {
        if (uid == Process.SYSTEM_UID || uid == Process.myUid()) return true; String[] suyos = getPackageManager().getPackagesForUid(uid); if (suyos == null || !Arrays.asList(suyos).contains(paquete) || !CONOCIDOS.contains(paquete)) return false;
        // El nombre lo puede copiar otra app: además tiene que haber venido con el celular o de la tienda.
        try { ApplicationInfo a = getPackageManager().getApplicationInfo(paquete, 0); return (a.flags & (ApplicationInfo.FLAG_SYSTEM | ApplicationInfo.FLAG_UPDATED_SYSTEM_APP)) != 0 || "com.android.vending".equals(getPackageManager().getInstallerPackageName(paquete)); } catch (PackageManager.NameNotFoundException e) { return false; }
    }
    @Override public BrowserRoot onGetRoot(String paquete, int uid, Bundle pistas) { return deConfianza(paquete, uid) ? new BrowserRoot(RAIZ, null) : null; }

    @Override public void onLoadChildren(String id, Result<List<MediaBrowser.MediaItem>> r) {
        List<MediaBrowser.MediaItem> l = new ArrayList<>(); JSONArray g = grupos(this);
        for (int i = 0; i < g.length(); i++) {
            JSONObject x = g.optJSONObject(i); if (x == null) continue;
            if (id.equals(RAIZ)) l.add(new MediaBrowser.MediaItem(new MediaDescription.Builder().setMediaId(x.optString("id")).setTitle(x.optString("n")).build(), MediaBrowser.MediaItem.FLAG_BROWSABLE));
            else if (id.equals(x.optString("id"))) { JSONArray y = x.optJSONArray("l"); for (int j = 0; y != null && j < y.length(); j++) { JSONObject z = y.optJSONObject(j); if (z != null) l.add(new MediaBrowser.MediaItem(new MediaDescription.Builder().setMediaId(z.optString("id")).setTitle(z.optString("t")).setSubtitle(z.optString("s")).build(), MediaBrowser.MediaItem.FLAG_PLAYABLE)); } }
        }
        r.sendResult(l);
    }

    // ---- La lista ----
    private static JSONArray memoria;
    private static File archivo(Context c) { return new File(c.getFilesDir(), "carro.json"); }
    static void guardar(Context c, JSONObject o) {
        memoria = o.optJSONArray("grupos"); byte[] b = String.valueOf(memoria).getBytes(StandardCharsets.UTF_8);
        try (FileOutputStream f = new FileOutputStream(archivo(c))) { f.write(b); } catch (IOException e) { /* sin espacio: queda la de esta vez */ }
        if (vivo != null) vivo.notifyChildrenChanged(RAIZ);
    }
    private static JSONArray grupos(Context c) {
        if (memoria != null) return memoria;
        try (FileInputStream in = new FileInputStream(archivo(c)); ByteArrayOutputStream o = new ByteArrayOutputStream()) { byte[] b = new byte[16384]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); return memoria = new JSONArray(o.toString("UTF-8")); } catch (IOException | JSONException e) { return new JSONArray(); }
    }
    private static JSONObject orden(JSONArray cola, int i) { try { return new JSONObject().put("o", "cola").put("cola", cola).put("i", i).put("repetir", "todo").put("carro", true); } catch (JSONException e) { throw new IllegalStateException(e); } }
    /** La orden para que suene algo de la lista, o null si ya no está. */
    static JSONObject cola(Context c, String id) {
        JSONArray g = grupos(c); for (int i = 0; i < g.length(); i++) { JSONObject x = g.optJSONObject(i); JSONArray l = x == null ? null : x.optJSONArray("l"); for (int j = 0; l != null && j < l.length(); j++) { JSONObject y = l.optJSONObject(j); if (y == null || !id.equals(y.optString("id"))) continue; return y.optJSONArray("cola") != null ? orden(y.optJSONArray("cola"), 0) : x.optJSONArray("cola") != null ? orden(x.optJSONArray("cola"), j) : null; } } return null;
    }
    private static String llano(String s) { return Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]+", " ").trim(); }
    /** «Pon … en Like Music»: gana lo que más palabras comparta. Sin nada pedido o sin parecido, suena lo primero de la lista. */
    static JSONObject buscar(Context c, String pide) {
        String[] ws = llano(pide).split(" "); JSONArray g = grupos(c); String primero = null, mejor = null; int nota = 0;
        for (int i = 0; i < g.length(); i++) { JSONArray l = g.optJSONObject(i) == null ? null : g.optJSONObject(i).optJSONArray("l"); for (int j = 0; l != null && j < l.length(); j++) { JSONObject y = l.optJSONObject(j); if (y == null) continue; if (primero == null) primero = y.optString("id"); String t = " " + llano(y.optString("t") + " " + y.optString("s")) + " "; int n = 0; for (String w : ws) if (!w.isEmpty() && t.contains(" " + w + " ")) n += w.length(); if (n > nota) { nota = n; mejor = y.optString("id"); } } }
        String id = mejor != null ? mejor : primero; return id == null ? null : cola(c, id);
    }
}
