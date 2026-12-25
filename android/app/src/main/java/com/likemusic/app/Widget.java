package com.likemusic.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/** En la pantalla de inicio: qué suena y los tres mandos. */
public final class Widget extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        if (ServicioMusica.pintarWidget()) return;
        JSONObject g = ServicioMusica.guardado(c); JSONArray l = g == null ? null : g.optJSONArray("cola");
        pintar(c, l == null ? null : l.optJSONObject(g.optInt("i", -1)), false, null);
    }

    static void pintar(Context c, JSONObject p, boolean suena, Bitmap arte) {
        AppWidgetManager m = AppWidgetManager.getInstance(c); if (m == null) return;
        ComponentName yo = new ComponentName(c, Widget.class); if (m.getAppWidgetIds(yo).length == 0) return;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        v.setTextViewText(R.id.w_titulo, p == null ? Idioma.texto(c, R.string.app) : p.optString("ti"));
        v.setTextViewText(R.id.w_artista, p == null ? Idioma.texto(c, R.string.w_vacio) : p.optString("ar"));
        if (arte == null) v.setImageViewResource(R.id.w_arte, R.mipmap.icono); else v.setImageViewBitmap(R.id.w_arte, Bitmap.createScaledBitmap(arte, 160, 160, true)); // chica: el sistema limita lo que se le manda
        v.setImageViewResource(R.id.w_play, suena ? R.drawable.ic_pausa : R.drawable.ic_play); v.setContentDescription(R.id.w_play, Idioma.texto(c, suena ? R.string.w_pausar : R.string.w_play));
        int mandos = p == null ? View.GONE : View.VISIBLE; v.setViewVisibility(R.id.w_ant, mandos); v.setViewVisibility(R.id.w_play, mandos); v.setViewVisibility(R.id.w_sig, mandos);
        v.setOnClickPendingIntent(R.id.w_todo, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE));
        v.setOnClickPendingIntent(R.id.w_ant, orden(c, "anterior")); v.setOnClickPendingIntent(R.id.w_play, orden(c, "alternar")); v.setOnClickPendingIntent(R.id.w_sig, orden(c, "siguiente"));
        m.updateAppWidget(yo, v);
    }
    private static PendingIntent orden(Context c, String a) {
        Intent x = new Intent(c, ServicioMusica.class).setAction(a);
        return Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 0, x, PendingIntent.FLAG_IMMUTABLE) : PendingIntent.getService(c, 0, x, PendingIntent.FLAG_IMMUTABLE);
    }
}
