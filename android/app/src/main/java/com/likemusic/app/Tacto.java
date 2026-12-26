package com.likemusic.app;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

/** La vibración, con fuerza cuando el motor del celular la tiene. */
final class Tacto {
    private Tacto() { }
    @SuppressWarnings("deprecation")
    private static Vibrator motor(Context c) { return Build.VERSION.SDK_INT >= 31 ? ((VibratorManager) c.getSystemService(Context.VIBRATOR_MANAGER_SERVICE)).getDefaultVibrator() : (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE); }
    static boolean hay(Context c) { return motor(c).hasVibrator(); }
    @SuppressWarnings("deprecation")
    static void dar(Context c, int ms, int fuerza) {
        Vibrator v = motor(c); ms = Math.max(5, Math.min(200, ms)); fuerza = Math.max(1, Math.min(255, fuerza));
        if (Build.VERSION.SDK_INT < 26) { v.vibrate(ms); return; }
        // Sin control de fuerza, un golpe suave se hace más corto.
        v.vibrate(v.hasAmplitudeControl() ? VibrationEffect.createOneShot(ms, fuerza) : VibrationEffect.createOneShot(Math.max(8, ms * fuerza / 255), VibrationEffect.DEFAULT_AMPLITUDE));
    }
}
