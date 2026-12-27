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
    private JSONObject ajustes = new JSONObject(); private boolean crudo; private JSONObject asi;
    private int propia; private Efectos mezcla; private boolean mezclaFalla; private final Map<Integer, Efectos> sueltas = new HashMap<>();
    /** Las apps que avisan qué sesión de sonido usan (Spotify, YouTube Music, Deezer…): sesión → paquete. */
    private final Map<Integer, String> ajenas = new HashMap<>();
    private String ultimaSalida = "";

    static Sonido de(Context c) { if (unico == null) unico = new Sonido(c.getApplicationContext()); return unico; }

    private Sonido(Context c) {
        this.c = c; audio = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        try { ajustes = new JSONObject(datos().getString("sonido", "{}")); } catch (JSONException e) { /* ajustes dañados: suena normal */ }
        try { familias = new JSONObject(datos().getString("familias", "{}")); } catch (JSONException e) { /* sin géneros: solo cuenta lo medido */ }
        audio.registerAudioDeviceCallback(new AudioDeviceCallback() {
            @Override public void onAudioDevicesAdded(AudioDeviceInfo[] l) { ui.postDelayed(Sonido.this::cambioSalida, 600); }
            @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] l) { ui.postDelayed(Sonido.this::cambioSalida, 300); }
        }, ui);
        android.content.BroadcastReceiver v = new android.content.BroadcastReceiver() { @Override public void onReceive(Context c, Intent x) { double k = volumenAhora(); if (suave() && Math.abs(k - volAntes) > .01) repartir(); avisar(); } }; android.content.IntentFilter f = new android.content.IntentFilter("android.media.VOLUME_CHANGED_ACTION");
        if (Build.VERSION.SDK_INT >= 33) c.registerReceiver(v, f, Context.RECEIVER_NOT_EXPORTED); else c.registerReceiver(v, f);
    }
    private SharedPreferences datos() { return c.getSharedPreferences("ajustes", Context.MODE_PRIVATE); }
    private void cambioSalida() { String s = salida() == null ? "" : id(salida()); if (!s.equals(ultimaSalida)) { ultimaSalida = s; repartir(); afinar(); ServicioSonido.pintar(); ServicioMusica.revisarFino(); } avisar(); }

    // ---- Órdenes ----
    void poner(JSONObject o) { ajustes = o; datos().edit().putString("sonido", o.toString()).apply(); mezclaFalla = false; if (todas()) ServicioSonido.arrancar(c); else ServicioSonido.parar(c); repartir(); afinar(); avisar(); }
    /** Acercar o alejar la voz de lo que suena en otras apps. No se guarda: al cerrar la app todo vuelve a su sitio. */
    private double fuera;
    void vozAjena(double v) { fuera = Math.max(-10, Math.min(10, v)); if (fuera != 0) mezclaFalla = false; repartir(); avisar(); }
    /** Suena solo con este perfil (o sin ninguno) hasta que se llame con falso: para comparar y para escoger. */
    void crudo(boolean si, JSONObject p) { crudo = si; asi = si ? p : null; repartir(); }
    void apagarTodas() { try { poner(ajustes.put("todas", false)); } catch (JSONException e) { throw new IllegalStateException(e); } MainActivity.emitir("sonido-apagado", null); }
    boolean todas() { return ajustes.optBoolean("si") && ajustes.optBoolean("todas"); }
    boolean parejo() { return ajustes.optBoolean("parejo"); }
    void sesionPropia(int s) { propia = s; repartir(); }
    void sesionAjena(int s, String paquete, boolean abre) { if (abre) ajenas.put(s, paquete); else ajenas.remove(s); repartir(); avisar(); }

    private JSONObject perfilPuesto() { JSONObject p = ajustes.optJSONObject("perfiles"); AudioDeviceInfo d = salida(); JSONObject x = p == null || d == null ? null : p.optJSONObject(id(d)), f = ajustes.optJSONObject("fabrica"); if (x == null && f != null && d != null) x = f.optJSONObject(clase(d)); if (x == null) x = ajustes.optJSONObject("general"); return x == null ? new JSONObject() : x; }

    /** Qué clase de aparato es, con la tabla de nombres que manda la página. */
    private String clase(AudioDeviceInfo d) {
        if (d == null) return "audifonos"; JSONObject v = ajustes.optJSONObject("vistos"), x = v == null ? null : v.optJSONObject(id(d)); if (x != null && !x.optString("clase").isEmpty()) return x.optString("clase");
        String t = tipo(d.getType()); switch (t) { case "parlante": return "celular"; case "cable": return "audifonos"; case "carro": case "tv": case "auditivo": return t; case "linea": return "equipo"; default: }
        JSONArray l = ajustes.optJSONArray("clases"); String n = String.valueOf(d.getProductName());
        for (int i = 0; l != null && i < l.length(); i++) { JSONArray k = l.optJSONArray(i); try { if (k != null && java.util.regex.Pattern.compile(k.optString(1), java.util.regex.Pattern.CASE_INSENSITIVE).matcher(n).find()) return k.optString(0); } catch (java.util.regex.PatternSyntaxException e) { /* una fila dañada no cuenta */ } }
        return "audifonos";
    }
    /** Lo que pide el reproductor propio para los archivos: bajos por armónicos y espacio de cuarto. Ver Fino.java. */
    int fino() { if (!ajustes.optBoolean("si") || auditivo()) return 0; JSONObject p = perfilPuesto(); return (p.optInt("hondo") > 0 ? Fino.HONDO : 0) | (p.optInt("cuarto") > 0 ? Fino.CUARTO : 0); }

    // ---- El ecualizador que escucha: lo que se le retoca a cada canción, encima del ajuste del aparato ----
    /** Lo que suena: quién lo canta, su retrato si ya se midió y lo que la página sabe de ella. */
    static final class Suena {
        final String llave, ar, familia; final boolean propia, viejo, vivo; double[] b, medida;
        Suena(String llave, String ar, String familia, boolean propia, boolean viejo, boolean vivo) { this.llave = llave; this.ar = ar; this.familia = familia; this.propia = propia; this.viejo = viejo; this.vivo = vivo; }
    }
    private JSONObject familias = new JSONObject(); private Suena mia, otra; private String midiendo = ""; private double volAntes = 1;
    private final double[] puesto = new double[16]; private double[] meta = new double[16]; private int pasos; private double nocheAntes = -1;
    private final Runnable andar = new Runnable() { @Override public void run() { for (int i = 0; i < 16; i++) puesto[i] += (meta[i] - puesto[i]) / pasos; repartir(); if (--pasos > 0) ui.postDelayed(this, 160); } };

    void familias(JSONObject o) { familias = o; datos().edit().putString("familias", o.toString()).apply(); afinar(); }
    void suenaPropia(Suena s) { if (s == null && mia == null) return; mia = s; afinar(); }
    void suenaAjena(Suena s) { if (s == null ? otra == null : otra != null && otra.llave.equals(s.llave)) return; otra = s; if (s != null) s.b = leerAjena(s.llave); afinar(); }
    private Suena actual() { return mia != null ? mia : otra; }
    private boolean escucha() { return ajustes.optBoolean("si") && ajustes.optBoolean("din", true) && !auditivo(); }
    private boolean auditivo() { AudioDeviceInfo d = salida(); if (d == null) return false; if (tipo(d.getType()).equals("auditivo")) return true; JSONObject v = ajustes.optJSONObject("vistos"), x = v == null ? null : v.optJSONObject(id(d)); return x != null && x.optString("clase").equals("auditivo"); }
    private boolean suave() { return ajustes.optBoolean("si") && ajustes.optBoolean("suave", true) && !auditivo(); }
    private double volumenAhora() { return (double) audio.getStreamVolume(AudioManager.STREAM_MUSIC) / Math.max(1, audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)); }

    /** Primero lo que la persona corrigió, después el género de la canción y al final el de su artista. */
    private String familiaDe(Suena s) {
        String k = Retrato.clave(s.ar); JSONObject a = familias.optJSONObject("mias"), b = familias.optJSONObject("artistas"); String f = a == null ? "" : a.optString(k); if (f.isEmpty()) f = s.familia; if (f.isEmpty() && b != null) f = b.optString(k); return f;
    }
    private static double[] numeros(JSONArray l, int n) { double[] r = new double[n]; if (l != null) for (int i = 0; i < n; i++) r[i] = l.optDouble(i, 0); return r; }
    void afinar() {
        Suena s = actual(); double[] m = new double[16]; String f = s == null ? "" : familiaDe(s);
        if (s != null && escucha() && (s.propia || todas())) {
            JSONObject t = familias.optJSONObject("fam"), x = t == null ? null : t.optJSONObject(f.isEmpty() ? "otra" : f);
            // De una app ajena sin género y sin retrato no se sabe nada: no se toca.
            if (s.b != null || !f.isEmpty()) m = java.util.Arrays.copyOf(Retrato.correccion(s.b, numeros(x == null ? null : x.optJSONArray("t"), 10), numeros(x == null ? null : x.optJSONArray("x"), 5), ajustes.optDouble("cuanto", 5), s.viejo, s.vivo), 16);
            JSONObject q = ajustes.optJSONObject("gusto"); JSONArray g = q == null || f.isEmpty() ? null : q.optJSONArray(f); if (g != null) for (int i = 0; i < 10; i++) m[i] = Math.max(-10, Math.min(10, m[i] + g.optDouble(i, 0)));
        }
        if (s != null && s.propia && s.medida != null && parejo() && ajustes.optBoolean("si") && !auditivo()) m[15] = Retrato.alza(s.medida[1], s.medida[2]);
        if (!java.util.Arrays.equals(m, meta)) { meta = m; pasos = 8; ui.removeCallbacks(andar); ui.post(andar); } else if (Math.abs(noche() - nocheAntes) > .05) repartir();
        escucharAjena(s); contarRetrato(s, f);
    }
    /** Con el permiso de micrófono ya dado, el sistema deja mirar los niveles de otra app: alcanza para su retrato, que queda guardado. */
    private void escucharAjena(Suena s) {
        boolean pide = s != null && !s.propia && s.b == null && escucha() && todas() && c.checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED; String cual = pide ? s.llave : "";
        if (cual.equals(midiendo)) return; midiendo = cual; if (!pide) { Vista.retratar(null); return; }
        Vista.retratar(b -> { midiendo = ""; if (actual() != s) return; JSONObject p = perfil(); for (int i = 0; i < 10; i++) b[i] -= Efectos.curva(p, Retrato.HZ[i]); s.b = b; guardarAjena(s.llave, b); afinar(); });
    }
    private SharedPreferences ajenos() { return c.getSharedPreferences("retrato-ajeno", Context.MODE_PRIVATE); }
    private double[] leerAjena(String k) { String t = ajenos().getString(k, null); double[] x = Volumen.leer(t == null ? null : "0;;;" + t); return x == null ? null : java.util.Arrays.copyOfRange(x, 3, 13); }
    private void guardarAjena(String k, double[] b) { SharedPreferences p = ajenos(); if (p.getAll().size() > 1500) p.edit().clear().apply(); p.edit().putString(k, Volumen.escribir(b)).apply(); }
    private static JSONArray enLista(double[] l, int de, int a) { JSONArray r = new JSONArray(); for (int i = de; i < a; i++) r.put(Double.isNaN(l[i]) ? JSONObject.NULL : (Object) (Math.round(l[i] * 10) / 10.0)); return r; }
    private void contarRetrato(Suena s, String f) {
        try {
            JSONObject o = new JSONObject(); if (s != null) { o.put("llave", s.llave).put("ar", s.ar).put("propia", s.propia).put("fam", f).put("midiendo", !midiendo.isEmpty()).put("c", enLista(meta, 0, 15)); if (s.b != null) o.put("b", enLista(s.b, 0, 10)); if (s.medida != null && !Double.isNaN(s.medida[1])) o.put("v", s.medida[1]).put("d", s.medida[2]).put("baja", Volumen.baja(s.medida)); }
            MainActivity.emitir("retrato", o);
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    /** Cuánto de noche es, de 0 a 1. */
    private double noche() { return ajustes.optBoolean("noche") ? Retrato.cuantaNoche(hora()) : 0; }
    private static double hora() { java.util.Calendar h = java.util.Calendar.getInstance(); return h.get(java.util.Calendar.HOUR_OF_DAY) + h.get(java.util.Calendar.MINUTE) / 60.0; }
    /** El ajuste del aparato, más la hora, más lo de la canción, más lo que el oído pierde a bajo volumen. */
    JSONObject perfil() {
        JSONObject p = perfilPuesto(); volAntes = volumenAhora(); nocheAntes = noche(); double[] v = suave() ? Retrato.compensar(volAntes) : new double[10], z = nocheAntes > 0 ? Retrato.deNoche(hora(), clase(salida())) : new double[11]; for (int i = 0; i < 10; i++) v[i] += z[i]; boolean algo = false; for (double x : puesto) algo |= x != 0; for (double x : v) algo |= x != 0; if (!algo && z[10] == 0) return p;
        try {
            JSONObject r = new JSONObject(p.toString()); double[] g = numeros(p.optJSONArray("g"), 10); JSONArray l = new JSONArray(); for (int i = 0; i < 10; i++) l.put(Math.max(-14, Math.min(14, g[i] + puesto[i] + v[i]))); r.put("g", l);
            for (int i = 0; i < 5; i++) r.put(Retrato.EXTRAS[i], Math.min(i == 1 ? 6 : 10, p.optDouble(Retrato.EXTRAS[i], 0) + puesto[10 + i] + (i == 4 ? z[10] : 0))); return r.put("alza", puesto[15]);
        } catch (JSONException e) { return p; }
    }

    /** Con «todas las apps» manda un solo efecto sobre la mezcla. Si el celular no lo deja, uno por cada app que avisa su sesión. */
    private void repartir() {
        boolean con = ajustes.optBoolean("si"), si = (con || fuera != 0) && !(crudo && asi == null), afuera = todas() || fuera != 0; JSONObject p = asi != null ? asi : con ? perfil() : new JSONObject(); boolean porMezcla = si && afuera && (ajustes.optInt("metodo") == 0 || !con) && !mezclaFalla;
        if (fuera != 0) try { p = new JSONObject(p.toString()).put("fuera", fuera); } catch (JSONException e) { throw new IllegalStateException(e); }
        if (porMezcla) { if (mezcla == null) try { mezcla = new Efectos(0, this::avisar); } catch (RuntimeException e) { mezclaFalla = true; porMezcla = false; } }
        else if (mezcla != null) { mezcla.soltar(); mezcla = null; }
        if (mezcla != null) mezcla.aplicar(p);
        Map<Integer, Boolean> van = new HashMap<>(); if (si && !porMezcla) { if (propia != 0 && con) van.put(propia, true); if (afuera) for (int s : ajenas.keySet()) van.put(s, true); }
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
    void contarTodo() { afinar(); avisar(); }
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
