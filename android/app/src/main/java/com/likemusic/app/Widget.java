package com.likemusic.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** En la pantalla de inicio: qué suena, aquí o en otra app, y los tres mandos. Si se estira hacia abajo, crece la carátula. */
public final class Widget extends AppWidgetProvider {
    /** Lo de aquí y lo de la otra app. Se muestra lo que esté sonando; en silencio, lo último que sonó. */
    private static JSONObject mia; private static boolean miaSuena, ajena; private static Bitmap miaArte;
    private static String app = "", nombre = "", ti = "", ar = ""; private static boolean suenaAlla; private static Bitmap arteAlla;

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        if (ServicioMusica.pintarWidget()) return;
        JSONObject g = ServicioMusica.guardado(c); JSONArray l = g == null ? null : g.optJSONArray("cola");
        pintar(c, l == null ? null : l.optJSONObject(g.optInt("i", -1)), false, null);
    }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { dibujar(c); }
    @Override public void onReceive(Context c, Intent x) {
        String a = String.valueOf(x.getAction()); if (!a.startsWith("ext-")) { super.onReceive(c, x); return; }
        try { EscuchaExterna.mandar(new JSONObject().put("o", a).put("app", app)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    static void pintar(Context c, JSONObject p, boolean suena, Bitmap arte) { mia = p; miaSuena = suena; miaArte = arte; if (suena) ajena = false; dibujar(c); }
    static void externa(Context c, String paquete, String n, String t, String a, boolean suena, Bitmap arte) {
        if (paquete.equals(app) && t.equals(ti) && a.equals(ar) && suena == suenaAlla && (arte == null) == (arteAlla == null)) return;
        app = paquete; nombre = n; ti = t; ar = a; suenaAlla = suena; arteAlla = arte; if (suena && !miaSuena) ajena = true; dibujar(c);
    }

    private static void dibujar(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c); if (m == null) return;
        for (int id : m.getAppWidgetIds(new ComponentName(c, Widget.class))) m.updateAppWidget(id, vista(c, m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) >= 110));
    }
    private static RemoteViews vista(Context c, boolean alto) {
        boolean alla = !miaSuena && !ti.isEmpty() && (suenaAlla || ajena), nada = !alla && mia == null, suena = alla ? suenaAlla : miaSuena; Bitmap arte = alla ? arteAlla : miaArte;
        RemoteViews v = new RemoteViews(c.getPackageName(), alto ? R.layout.widget_alto : R.layout.widget);
        v.setTextViewText(R.id.w_titulo, nada ? Idioma.texto(c, R.string.app) : alla ? ti : mia.optString("ti")); v.setTextViewText(R.id.w_artista, nada ? Idioma.texto(c, R.string.w_vacio) : alla ? ar : mia.optString("ar"));
        v.setTextViewText(R.id.w_donde, alla ? nombre : ""); v.setViewVisibility(R.id.w_donde, alla ? View.VISIBLE : View.GONE);
        int lado = alto ? 360 : 160; if (arte == null) v.setImageViewResource(R.id.w_arte, R.mipmap.icono); else v.setImageViewBitmap(R.id.w_arte, Bitmap.createScaledBitmap(arte, lado, Math.max(1, lado * arte.getHeight() / Math.max(1, arte.getWidth())), true)); // chica: el sistema limita lo que se le manda
        v.setImageViewResource(R.id.w_play, suena ? R.drawable.ic_pausa : R.drawable.ic_play); v.setContentDescription(R.id.w_play, Idioma.texto(c, suena ? R.string.w_pausar : R.string.w_play));
        int mandos = nada ? View.GONE : View.VISIBLE; v.setViewVisibility(R.id.w_ant, mandos); v.setViewVisibility(R.id.w_play, mandos); v.setViewVisibility(R.id.w_sig, mandos);
        v.setOnClickPendingIntent(R.id.w_todo, PendingIntent.getActivity(c, alla ? 6 : 5, alla ? new Intent(c, MainActivity.class).putExtra("ir", "mando").addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP) : new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE));
        v.setOnClickPendingIntent(R.id.w_ant, orden(c, "anterior", alla)); v.setOnClickPendingIntent(R.id.w_play, orden(c, "alternar", alla)); v.setOnClickPendingIntent(R.id.w_sig, orden(c, "siguiente", alla));
        return v;
    }
    private static PendingIntent orden(Context c, String a, boolean alla) {
        if (alla) return PendingIntent.getBroadcast(c, 0, new Intent(c, Widget.class).setAction("ext-" + a), PendingIntent.FLAG_IMMUTABLE);
        Intent x = new Intent(c, ServicioMusica.class).setAction(a);
        return Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 0, x, PendingIntent.FLAG_IMMUTABLE) : PendingIntent.getService(c, 0, x, PendingIntent.FLAG_IMMUTABLE);
    }
}
