package com.likemusic.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.media.audiofx.AudioEffect;
import android.os.Build;
import android.os.IBinder;

/** Mantiene el sonido de Like Music puesto sobre las otras apps aunque la pantalla esté cerrada. Se apaga desde su notificación. */
public final class ServicioSonido extends Service {
    private static final String CANAL = "sonido"; private static final int AVISO = 2; private static ServicioSonido vivo;
    private final BroadcastReceiver sesiones = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent x) {
            int s = x.getIntExtra(AudioEffect.EXTRA_AUDIO_SESSION, AudioEffect.ERROR); String p = x.getStringExtra(AudioEffect.EXTRA_PACKAGE_NAME); if (s <= 0) return;
            Sonido.de(c).sesionAjena(s, p == null ? "" : p, AudioEffect.ACTION_OPEN_AUDIO_EFFECT_CONTROL_SESSION.equals(x.getAction()));
        }
    };

    static void arrancar(Context c) { if (vivo != null) { pintar(); return; } Intent x = new Intent(c, ServicioSonido.class); try { if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(x); else c.startService(x); } catch (IllegalStateException e) { /* Android no deja arrancarlo desde el fondo: vuelve al abrir la app */ } }
    static void parar(Context c) { if (vivo != null) c.stopService(new Intent(c, ServicioSonido.class)); }
    static void pintar() { if (vivo != null) ((NotificationManager) vivo.getSystemService(NOTIFICATION_SERVICE)).notify(AVISO, vivo.notificacion()); }

    @Override public void onCreate() {
        super.onCreate(); vivo = this;
        if (Build.VERSION.SDK_INT >= 26) { NotificationChannel n = new NotificationChannel(CANAL, Idioma.texto(this, R.string.canal_sonido), NotificationManager.IMPORTANCE_MIN); n.setShowBadge(false); getSystemService(NotificationManager.class).createNotificationChannel(n); }
        IntentFilter f = new IntentFilter(AudioEffect.ACTION_OPEN_AUDIO_EFFECT_CONTROL_SESSION); f.addAction(AudioEffect.ACTION_CLOSE_AUDIO_EFFECT_CONTROL_SESSION);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(sesiones, f, RECEIVER_EXPORTED); else registerReceiver(sesiones, f);
    }
    @Override public int onStartCommand(Intent x, int b, int id) {
        if (Build.VERSION.SDK_INT >= 34) startForeground(AVISO, notificacion(), ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(AVISO, notificacion());
        Sonido s = Sonido.de(this); if (x != null && "apagar".equals(x.getAction())) { s.apagarTodas(); return START_NOT_STICKY; }
        if (!s.todas()) { stopSelf(); return START_NOT_STICKY; }
        s.crudo(false, null); return START_STICKY;
    }
    private Notification notificacion() {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL) : new Notification.Builder(this); String n = Sonido.de(this).nombreSalida();
        PendingIntent abre = PendingIntent.getActivity(this, 2, new Intent(this, MainActivity.class).putExtra("ir", "sonido").addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
        PendingIntent apaga = PendingIntent.getService(this, 2, new Intent(this, ServicioSonido.class).setAction("apagar"), PendingIntent.FLAG_IMMUTABLE);
        return b.setSmallIcon(R.drawable.aviso).setContentTitle(Idioma.texto(this, R.string.sonido_puesto)).setContentText(n).setContentIntent(abre).setOngoing(true).setShowWhen(false).addAction(new Notification.Action.Builder(null, Idioma.texto(this, R.string.sonido_apagar), apaga).build()).build();
    }
    @Override public void onDestroy() { unregisterReceiver(sesiones); if (vivo == this) vivo = null; super.onDestroy(); }
    @Override public IBinder onBind(Intent x) { return null; }

    /** Después de reiniciar el celular, el sonido vuelve como estaba. */
    public static final class Encendido extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent x) { if (Intent.ACTION_BOOT_COMPLETED.equals(x.getAction()) && Sonido.de(c).todas()) arrancar(c); }
    }
}
