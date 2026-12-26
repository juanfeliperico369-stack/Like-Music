package com.likemusic.app;

import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Las apps de música, video y radio que ya están en el celular, para abrirlas de una con la cuenta de la persona. */
final class Apps {
    private static final Pattern CONOCIDAS = Pattern.compile("spotify|youtube|deezer|apple\\.android\\.music|aspiro\\.tidal|soundcloud|amazon\\.mp3|pandora|qobuz|bandcamp|audiomack|resso|napster|anghami|gaana|jiosaavn|musically|zhiliaoapp|shazam|claro|tunein|vlc|poweramp", Pattern.CASE_INSENSITIVE);
    private static final Pattern FM = Pattern.compile("\\.fm$|fmradio|fmplayer|\\.fm\\.|miui\\.fm|FMRadio");
    private static final Pattern NO = Pattern.compile("com\\.google\\.android\\.(gms|googlequicksearchbox|projection|apps\\.maps|apps\\.podcasts)|audible|waze|bluetooth|android\\.auto", Pattern.CASE_INSENSITIVE);
    private Apps() { }

    @SuppressWarnings("deprecation")
    static void avisar(Context c) {
        new Thread(() -> {
            PackageManager m = c.getPackageManager(); Map<String, String> r = new LinkedHashMap<>(); String fm = "";
            Map<String, Boolean> musica = new LinkedHashMap<>(); for (ResolveInfo i : m.queryIntentServices(new Intent("android.media.browse.MediaBrowserService"), 0)) musica.put(i.serviceInfo.packageName, true);
            for (ResolveInfo i : m.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)) {
                ApplicationInfo a = i.activityInfo.applicationInfo; String p = a.packageName; if (p.equals(c.getPackageName()) || r.containsKey(p) || NO.matcher(p).find()) continue;
                if (FM.matcher(p).find()) { fm = p; continue; }
                if (musica.containsKey(p) || CONOCIDAS.matcher(p).find() || (Build.VERSION.SDK_INT >= 26 && a.category == ApplicationInfo.CATEGORY_AUDIO)) r.put(p, a.loadLabel(m).toString());
            }
            try { JSONArray l = new JSONArray(); for (Map.Entry<String, String> e : r.entrySet()) l.put(new JSONObject().put("app", e.getKey()).put("n", e.getValue())); MainActivity.emitir("apps", new JSONObject().put("apps", l).put("fm", fm)); } catch (JSONException e) { throw new IllegalStateException(e); }
        }).start();
    }
    static byte[] icono(Context c, String p) {
        try { Drawable d = c.getPackageManager().getApplicationIcon(p); Bitmap b = Bitmap.createBitmap(144, 144, Bitmap.Config.ARGB_8888); d.setBounds(0, 0, 144, 144); d.draw(new Canvas(b)); return png(b); } catch (PackageManager.NameNotFoundException e) { return null; }
    }
    static byte[] png(Bitmap b) { ByteArrayOutputStream o = new ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.PNG, 100, o); return o.toByteArray(); }
}
