package com.likemusic.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Despertar con música o con una emisora. Las alarmas viven aquí para sonar aunque la app esté cerrada o el celular se haya reiniciado. */
public final class Despertador extends BroadcastReceiver {
    private static final String CANAL = "despertar"; static final int AVISO = 3, LUEGO_MIN = 10;

    private static SharedPreferences datos(Context c) { return c.getSharedPreferences("despertar", Context.MODE_PRIVATE); }
    private static JSONArray alarmas(Context c) { try { return new JSONArray(datos(c).getString("l", "[]")); } catch (JSONException e) { return new JSONArray(); } }
    static void poner(Context c, JSONArray l) { datos(c).edit().putString("l", l.toString()).apply(); programar(c); avisar(c); }

    /** ¿Android deja que suene al minuto exacto? Desde Android 12 lo decide la persona en los ajustes. */
    static boolean exacta(Context c) { return Build.VERSION.SDK_INT < 31 || c.getSystemService(AlarmManager.class).canScheduleExactAlarms(); }

    /** El próximo momento de una alarma. dias: siete letras 0 o 1 desde el lunes; sin días, la próxima vez que sea esa hora. */
    static long proxima(int h, int m, String dias, long ahora) {
        Calendar k = Calendar.getInstance(); k.setTimeInMillis(ahora); k.set(Calendar.HOUR_OF_DAY, h); k.set(Calendar.MINUTE, m); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
        for (int i = 0; i < 8; i++) { int d = (k.get(Calendar.DAY_OF_WEEK) + 5) % 7; if (k.getTimeInMillis() > ahora && (dias.indexOf('1') < 0 || dias.length() == 7 && dias.charAt(d) == '1')) return k.getTimeInMillis(); k.add(Calendar.DAY_OF_YEAR, 1); k.set(Calendar.HOUR_OF_DAY, h); k.set(Calendar.MINUTE, m); }
        return 0;
    }
    static void programar(Context c) {
        JSONArray l = alarmas(c); long ahora = System.currentTimeMillis(), cuando = datos(c).getLong("luego", 0); String cual = datos(c).getString("luegoId", ""); if (cuando <= ahora) cuando = 0;
        for (int i = 0; i < l.length(); i++) { JSONObject a = l.optJSONObject(i); if (a == null || !a.optBoolean("si")) continue; long t = proxima(a.optInt("h"), a.optInt("m"), a.optString("d"), ahora); if (t > 0 && (cuando == 0 || t < cuando)) { cuando = t; cual = a.optString("id"); } }
        datos(c).edit().putLong("t", cuando).putString("cual", cual).apply(); AlarmManager m = c.getSystemService(AlarmManager.class); PendingIntent p = aviso(c, "sonar"); m.cancel(p); if (cuando == 0) return;
        PendingIntent ve = PendingIntent.getActivity(c, 4, abrir(c), PendingIntent.FLAG_IMMUTABLE);
        try { if (exacta(c)) { m.setAlarmClock(new AlarmManager.AlarmClockInfo(cuando, ve), p); return; } } catch (SecurityException e) { /* el permiso se quitó justo ahora */ }
        m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cuando, p);
    }
    private static Intent abrir(Context c) { return new Intent(c, MainActivity.class).putExtra("ir", "despertar").addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP); }
    private static PendingIntent aviso(Context c, String a) { return PendingIntent.getBroadcast(c, 0, new Intent(c, Despertador.class).setAction(a), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }

    static void avisar(Context c) {
        try {
            JSONObject si = new JSONObject(); JSONArray l = alarmas(c); for (int i = 0; i < l.length(); i++) { JSONObject a = l.optJSONObject(i); if (a != null) si.put(a.optString("id"), a.optBoolean("si")); }
            MainActivity.emitir("despertar", new JSONObject().put("t", datos(c).getLong("t", 0)).put("exacta", exacta(c)).put("si", si));
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    @Override public void onReceive(Context c, Intent x) {
        String a = String.valueOf(x.getAction());
        if (a.equals("apagar") || a.equals("luego")) {
            ServicioMusica.apagarDespertador(); quitar(c); String id = datos(c).getString("sono", "");
            if (a.equals("luego")) datos(c).edit().putLong("luego", System.currentTimeMillis() + LUEGO_MIN * 60000L).putString("luegoId", id).apply(); programar(c); avisar(c); return;
        }
        if (!a.equals("sonar")) { programar(c); return; } // el celular se reinició, cambió la hora o el permiso
        String cual = datos(c).getString("cual", ""); JSONArray l = alarmas(c); JSONObject suena = null; datos(c).edit().remove("luego").putString("sono", cual).apply();
        for (int i = 0; i < l.length(); i++) { JSONObject o = l.optJSONObject(i); if (o != null && o.optString("id").equals(cual)) suena = o; }
        if (suena != null) try {
            if (suena.optString("d").indexOf('1') < 0) { suena.put("si", false); datos(c).edit().putString("l", l.toString()).apply(); }
            anunciar(c, suena, !ServicioMusica.despertar(c, suena));
        } catch (JSONException e) { throw new IllegalStateException(e); }
        programar(c); avisar(c);
    }

    static void quitar(Context c) { ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(AVISO); }
    /** El aviso con «Apagar» y «10 minutos más». Si la música no pudo arrancar, el mismo aviso timbra con el tono del celular. */
    @SuppressWarnings("deprecation")
    private static void anunciar(Context c, JSONObject a, boolean timbra) {
        NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); String canal = timbra ? CANAL + "-tono" : CANAL; Uri tono = Settings.System.DEFAULT_ALARM_ALERT_URI; AudioAttributes como = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build();
        if (Build.VERSION.SDK_INT >= 26) { NotificationChannel n = new NotificationChannel(canal, Idioma.texto(c, R.string.canal_despertar), NotificationManager.IMPORTANCE_HIGH); n.setSound(timbra ? tono : null, timbra ? como : null); n.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); m.createNotificationChannel(n); }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, canal) : new Notification.Builder(c).setPriority(Notification.PRIORITY_MAX).setSound(timbra ? tono : null, como);
        Notification n = b.setSmallIcon(R.drawable.aviso).setContentTitle(Idioma.texto(c, R.string.buenos_dias)).setContentText(a.optString("n")).setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(true).setContentIntent(PendingIntent.getActivity(c, 4, abrir(c), PendingIntent.FLAG_IMMUTABLE))
            .addAction(new Notification.Action.Builder(null, Idioma.texto(c, R.string.despertar_luego, LUEGO_MIN), aviso(c, "luego")).build()).addAction(new Notification.Action.Builder(null, Idioma.texto(c, R.string.despertar_apagar), aviso(c, "apagar")).build()).build();
        if (timbra) n.flags |= Notification.FLAG_INSISTENT; m.notify(AVISO, n);
    }
}
