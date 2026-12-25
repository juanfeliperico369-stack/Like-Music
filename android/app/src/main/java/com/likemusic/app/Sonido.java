package com.likemusic.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.media.Spatializer;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** El mando del sonido: sabe por qué aparato sale la música, le pone su perfil y reparte los efectos. Todo corre en el hilo principal. */
final class Sonido {
    private static Sonido unico;
    private final Context c; private final AudioManager audio; private final Handler ui = new Handler(Looper.getMainLooper());
    private JSONObject ajustes = new JSONObject(); private boolean crudo;
    private int propia; private Efectos mezcla; private boolean mezclaFalla; private final Map<Integer, Efectos> sueltas = new HashMap<>();
    /** Las apps que avisan qué sesión de sonido usan (Spotify, YouTube Music, Deezer…): sesión → paquete. */
    private final Map<Integer, String> ajenas = new HashMap<>();
    private String ultimaSalida = "";

    static Sonido de(Context c) { if (unico == null) unico = new Sonido(c.getApplicationContext()); return unico; }

    private Sonido(Context c) {
        this.c = c; audio = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        try { ajustes = new JSONObject(datos().getString("sonido", "{}")); } catch (JSONException e) { /* ajustes dañados: suena normal */ }
        audio.registerAudioDeviceCallback(new AudioDeviceCallback() {
            @Override public void onAudioDevicesAdded(AudioDeviceInfo[] l) { ui.postDelayed(Sonido.this::cambioSalida, 600); }
            @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] l) { ui.postDelayed(Sonido.this::cambioSalida, 300); }
        }, ui);
        android.content.BroadcastReceiver v = new android.content.BroadcastReceiver() { @Override public void onReceive(Context c, Intent x) { avisar(); } }; android.content.IntentFilter f = new android.content.IntentFilter("android.media.VOLUME_CHANGED_ACTION");
        if (Build.VERSION.SDK_INT >= 33) c.registerReceiver(v, f, Context.RECEIVER_NOT_EXPORTED); else c.registerReceiver(v, f);
    }
    private SharedPreferences datos() { return c.getSharedPreferences("ajustes", Context.MODE_PRIVATE); }
    private void cambioSalida() { String s = salida() == null ? "" : id(salida()); if (!s.equals(ultimaSalida)) { ultimaSalida = s; repartir(); ServicioSonido.pintar(); } avisar(); }

    // ---- Órdenes ----
    void poner(JSONObject o) { ajustes = o; datos().edit().putString("sonido", o.toString()).apply(); mezclaFalla = false; if (todas()) ServicioSonido.arrancar(c); else ServicioSonido.parar(c); repartir(); avisar(); }
    void crudo(boolean si) { crudo = si; repartir(); }
    void apagarTodas() { try { poner(ajustes.put("todas", false)); } catch (JSONException e) { throw new IllegalStateException(e); } MainActivity.emitir("sonido-apagado", null); }
    boolean todas() { return ajustes.optBoolean("si") && ajustes.optBoolean("todas"); }
    boolean parejo() { return ajustes.optBoolean("parejo"); }
    void sesionPropia(int s) { propia = s; repartir(); }
    void sesionAjena(int s, String paquete, boolean abre) { if (abre) ajenas.put(s, paquete); else ajenas.remove(s); repartir(); avisar(); }

    JSONObject perfil() { JSONObject p = ajustes.optJSONObject("perfiles"); AudioDeviceInfo d = salida(); JSONObject x = p == null || d == null ? null : p.optJSONObject(id(d)); if (x == null) x = ajustes.optJSONObject("general"); return x == null ? new JSONObject() : x; }

    /** Con «todas las apps» manda un solo efecto sobre la mezcla. Si el celular no lo deja, uno por cada app que avisa su sesión. */
    private void repartir() {
        boolean si = ajustes.optBoolean("si") && !crudo; JSONObject p = perfil(); boolean porMezcla = si && todas() && ajustes.optInt("metodo") == 0 && !mezclaFalla;
        if (porMezcla) { if (mezcla == null) try { mezcla = new Efectos(0, this::avisar); } catch (RuntimeException e) { mezclaFalla = true; porMezcla = false; } }
        else if (mezcla != null) { mezcla.soltar(); mezcla = null; }
        if (mezcla != null) mezcla.aplicar(p);
        Map<Integer, Boolean> van = new HashMap<>(); if (si && !porMezcla) { if (propia != 0) van.put(propia, true); if (todas()) for (int s : ajenas.keySet()) van.put(s, true); }
        for (Iterator<Map.Entry<Integer, Efectos>> i = sueltas.entrySet().iterator(); i.hasNext(); ) { Map.Entry<Integer, Efectos> e = i.next(); if (!van.containsKey(e.getKey())) { e.getValue().soltar(); i.remove(); } }
        for (int s : van.keySet()) { if (!sueltas.containsKey(s)) try { sueltas.put(s, new Efectos(s, this::avisar)); } catch (RuntimeException e) { continue; } sueltas.get(s).aplicar(p); }
    }

    // ---- Por dónde sale ----
    /** El aparato por donde suena la música ahora mismo. */
    @SuppressWarnings("deprecation")
    private AudioDeviceInfo salida() {
        if (Build.VERSION.SDK_INT >= 33) { List<AudioDeviceInfo> l = audio.getAudioDevicesForAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build()); if (!l.isEmpty()) return l.get(0); }
        AudioDeviceInfo r = null; int mejor = -1; for (AudioDeviceInfo d : audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) { int n = puesto(d.getType()); if (n > mejor) { mejor = n; r = d; } } return r;
    }
    private static int puesto(int t) { switch (tipo(t)) { case "bluetooth": return 6; case "auditivo": return 5; case "usb": return 4; case "cable": return 3; case "linea": case "tv": case "carro": return 2; case "parlante": return 1; default: return -1; } }
    private static String tipo(int t) {
        switch (t) {
            case AudioDeviceInfo.TYPE_BUILTIN_SPEAKER: case 24: return "parlante"; // 24: el parlante en modo seguro
            case AudioDeviceInfo.TYPE_WIRED_HEADPHONES: case AudioDeviceInfo.TYPE_WIRED_HEADSET: return "cable";
            case AudioDeviceInfo.TYPE_BLUETOOTH_A2DP: case 26: case 27: case 30: return "bluetooth"; // 26, 27 y 30: Bluetooth de bajo consumo
            case AudioDeviceInfo.TYPE_USB_DEVICE: case AudioDeviceInfo.TYPE_USB_ACCESSORY: case 22: return "usb";
            case AudioDeviceInfo.TYPE_HDMI: case AudioDeviceInfo.TYPE_HDMI_ARC: case 29: return "tv";
            case AudioDeviceInfo.TYPE_LINE_ANALOG: case AudioDeviceInfo.TYPE_LINE_DIGITAL: case AudioDeviceInfo.TYPE_AUX_LINE: case AudioDeviceInfo.TYPE_DOCK: case AudioDeviceInfo.TYPE_IP: return "linea";
            case AudioDeviceInfo.TYPE_BUS: return "carro"; case 23: return "auditivo"; default: return "";
        }
    }
    private static String id(AudioDeviceInfo d) { String t = tipo(d.getType()); return t.equals("parlante") || t.equals("cable") ? t : t + ":" + d.getProductName(); }
    String nombreSalida() { AudioDeviceInfo d = salida(); return d == null || tipo(d.getType()).equals("parlante") || tipo(d.getType()).equals("cable") ? "" : String.valueOf(d.getProductName()); }

    private static JSONArray lista(int[] l) { JSONArray r = new JSONArray(); for (int x : l) r.put(x); return r; }
    /** Lo que el celular sabe abrir, por nombre técnico. */
    private JSONArray abre() {
        TreeSet<String> r = new TreeSet<>(); for (MediaCodecInfo k : new MediaCodecList(MediaCodecList.REGULAR_CODECS).getCodecInfos()) if (!k.isEncoder()) for (String t : k.getSupportedTypes()) if (t.startsWith("audio/")) r.add(t.substring(6).toLowerCase(java.util.Locale.ROOT)); return new JSONArray(r);
    }
    private JSONArray codecs;
    void avisar() {
        try {
            JSONObject o = new JSONObject().put("vol", audio.getStreamVolume(AudioManager.STREAM_MUSIC)).put("max", audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)); AudioDeviceInfo d = salida();
            if (d != null) {
                o.put("id", id(d)).put("tipo", tipo(d.getType())).put("n", String.valueOf(d.getProductName())).put("hz", lista(d.getSampleRates())).put("canales", lista(d.getChannelCounts()));
                int bits = 16; boolean dolby = false; for (int e : d.getEncodings()) { if (e == AudioFormat.ENCODING_PCM_FLOAT || e == 22) bits = 32; else if (e == 21) bits = Math.max(bits, 24); else if (e == AudioFormat.ENCODING_AC3 || e == AudioFormat.ENCODING_E_AC3 || e == 18 || e == 17) dolby = true; } o.put("bits", bits).put("dolby", dolby);
            }
            String n = audio.getProperty(AudioManager.PROPERTY_OUTPUT_SAMPLE_RATE); o.put("nativa", n == null ? 0 : Integer.parseInt(n));
            if (Build.VERSION.SDK_INT >= 32) { Spatializer e = audio.getSpatializer(); o.put("espacial", e.getImmersiveAudioLevel() != Spatializer.SPATIALIZER_IMMERSIVE_LEVEL_NONE ? (e.isAvailable() && e.isEnabled() ? 2 : 1) : 0); }
            if (codecs == null) codecs = abre(); o.put("abre", codecs);
            int puestos = 0; for (Efectos e : sueltas.values()) if (e.puesto()) puestos++; JSONArray apps = new JSONArray(); for (Map.Entry<Integer, String> e : ajenas.entrySet()) if (sueltas.containsKey(e.getKey())) apps.put(e.getValue());
            o.put("motor", Build.VERSION.SDK_INT >= 28 ? "fino" : "sencillo").put("mezcla", mezcla != null && mezcla.puesto()).put("mezclaFalla", mezclaFalla || (mezcla != null && !mezcla.puesto())).put("puestos", puestos).put("apps", apps);
            MainActivity.emitir("salida", o);
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    void volumen(int v) { try { audio.setStreamVolume(AudioManager.STREAM_MUSIC, Math.max(0, Math.min(audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC), v)), 0); } catch (SecurityException e) { /* en «No molestar» Android no deja */ } avisar(); }
    static Intent panel() { return Build.VERSION.SDK_INT >= 29 ? new Intent(android.provider.Settings.Panel.ACTION_VOLUME) : new Intent(android.provider.Settings.ACTION_SOUND_SETTINGS); }
}
