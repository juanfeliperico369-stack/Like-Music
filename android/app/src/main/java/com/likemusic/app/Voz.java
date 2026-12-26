package com.likemusic.app;

import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.ArrayList;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/** Oye una orden y contesta en voz alta con lo que ya trae el celular. Prefiere entender sin internet. No guarda sonido. Todo corre en el hilo principal. */
final class Voz {
    private static SpeechRecognizer oido; private static TextToSpeech boca; private static boolean puedeHablar; private static String[] pendiente; private static float vel = 1, tono = 1;
    private Voz() { }

    private static void contar(String e, String k, Object v) { try { JSONObject o = new JSONObject().put("e", e); if (k != null) o.put(k, v); MainActivity.emitir("voz", o); } catch (JSONException x) { throw new IllegalStateException(x); } }

    static void oir(Context c, String lengua) { oir(c, lengua, Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(c)); }
    private static void oir(Context c, String lengua, boolean adentro) {
        noOir(); if (!adentro && !SpeechRecognizer.isRecognitionAvailable(c)) { contar("mal", "m", "falla"); return; }
        SpeechRecognizer yo = oido = adentro && Build.VERSION.SDK_INT >= 31 ? SpeechRecognizer.createOnDeviceSpeechRecognizer(c) : SpeechRecognizer.createSpeechRecognizer(c); contar("oyendo", "local", adentro);
        yo.setRecognitionListener(new RecognitionListener() {
            private String mejor(Bundle b) { ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); return l == null || l.isEmpty() ? "" : l.get(0); }
            @Override public void onPartialResults(Bundle b) { String t = mejor(b); if (oido == yo && !t.isEmpty()) contar("parcial", "t", t); }
            @Override public void onResults(Bundle b) { if (oido != yo) return; noOir(); String t = mejor(b); if (t.isEmpty()) contar("mal", "m", "nada"); else contar("texto", "t", t); }
            @Override public void onError(int e) {
                if (oido != yo) return; noOir();
                // El reconocedor de adentro puede no tener el idioma descargado: se prueba con el de siempre.
                if (adentro && e != SpeechRecognizer.ERROR_NO_MATCH && e != SpeechRecognizer.ERROR_SPEECH_TIMEOUT && e != SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) { oir(c, lengua, false); return; }
                contar("mal", "m", e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT ? "nada" : e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? "red" : e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "permiso" : e == 12 || e == 13 ? "idioma" : "falla");
            }
            @Override public void onReadyForSpeech(Bundle b) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float v) { }
            @Override public void onBufferReceived(byte[] b) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int t, Bundle b) { }
        });
        yo.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, lengua)
            .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true).putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true).putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, c.getPackageName()));
    }
    private static void noOir() { SpeechRecognizer o = oido; oido = null; if (o != null) o.destroy(); }

    static void decir(Context c, String t, String lengua, float v, float p) { vel = Math.max(0.5f, Math.min(2, v)); tono = Math.max(0.5f, Math.min(2, p)); decir(c, t, lengua); }
    private static void decir(Context c, String t, String lengua) {
        if (boca == null) { pendiente = new String[]{t, lengua}; Context a = c.getApplicationContext(); boca = new TextToSpeech(a, r -> { puedeHablar = r == TextToSpeech.SUCCESS; String[] p = pendiente; pendiente = null; if (!puedeHablar) { boca = null; acabo(); } else if (p != null) decir(a, p[0], p[1]); }); return; }
        if (!puedeHablar) { pendiente = new String[]{t, lengua}; return; }
        boca.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_ACCESSIBILITY).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()); if (boca.setLanguage(Locale.forLanguageTag(lengua)) < 0) boca.setLanguage(new Locale(Locale.forLanguageTag(lengua).getLanguage()));
        boca.setSpeechRate(vel); boca.setPitch(tono);
        // Mientras habla, la música de cualquier app baja y después vuelve.
        AudioManager m = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); AudioFocusRequest f = Build.VERSION.SDK_INT < 26 ? null : new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).build(); if (f != null && Build.VERSION.SDK_INT >= 26) m.requestAudioFocus(f);
        boca.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            private void fin() { if (f != null && Build.VERSION.SDK_INT >= 26) m.abandonAudioFocusRequest(f); acabo(); }
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { fin(); }
            @SuppressWarnings("deprecation") @Override public void onError(String id) { fin(); }
            @Override public void onError(String id, int e) { fin(); }
            @Override public void onStop(String id, boolean x) { fin(); }
        });
        if (boca.speak(t, TextToSpeech.QUEUE_FLUSH, null, "lm") != TextToSpeech.SUCCESS) acabo();
    }
    /** Las voces propias suenan en la página: aquí solo se le pide a las otras apps que bajen mientras tanto. */
    private static AudioFocusRequest prestado;
    static void foco(Context c, boolean si) {
        if (Build.VERSION.SDK_INT < 26) return; AudioManager m = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); if (prestado != null) { m.abandonAudioFocusRequest(prestado); prestado = null; }
        if (si) { prestado = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).build(); m.requestAudioFocus(prestado); }
    }
    private static void acabo() { MainActivity.emitir("voz-fin", null); }
    static void callar() { noOir(); pendiente = null; if (boca != null && puedeHablar) boca.stop(); }
    static void soltar() { callar(); if (boca != null) { boca.shutdown(); boca = null; puedeHablar = false; } }
}
