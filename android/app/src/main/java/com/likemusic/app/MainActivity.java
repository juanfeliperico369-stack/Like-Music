package com.likemusic.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.SearchManager;
import android.app.UiModeManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.accessibility.AccessibilityManager;
import android.view.WindowManager;
import android.view.Window;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** La pantalla: muestra la web empacada en la app y le presta lo que un navegador no puede hacer. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int PIDE_AUDIO = 1, PIDE_ARCHIVO = 2, PIDE_CUENTA = 3, PIDE_COPIA = 4, PIDE_MICROFONO = 5, PIDE_VISTA = 6, PIDE_RETRATO = 8, PIDE_VOZ = 9;
    private static WeakReference<MainActivity> visible = new WeakReference<>(null);

    /** Solo la página propia conoce esta clave: un marco ajeno (YouTube) no puede usar el puente. */
    private final String clave = UUID.randomUUID().toString();
    private WebView web; private static long caida = -60000;
    private FrameLayout marco;
    private boolean lista, tele;
    /** Dentro de una escena: sin barras del sistema y con la pantalla encendida. */
    private boolean inmersa; private int luzBarras, muesca;
    private ValueCallback<Uri[]> eleccion;
    private PermissionRequest microfono;
    /** Lo que otra app compartió antes de que la página estuviera lista. */
    private JSONObject compartido; private String destino;

    static void emitir(String que, JSONObject datos) {
        MainActivity a = visible.get(); if (a == null) return;
        try { String j = (datos == null ? new JSONObject() : datos).put("k", que).toString(); a.runOnUiThread(() -> { if (a.lista && a.web != null) a.web.evaluateJavascript("window.LMEvento&&LMEvento(" + j + ")", null); }); } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); visible = new WeakReference<>(this); tele = getPackageManager().hasSystemFeature(PackageManager.FEATURE_LEANBACK) || ((UiModeManager) getSystemService(UI_MODE_SERVICE)).getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION;
        File[] viejos = recibidos().listFiles(); if (viejos != null) for (File f : viejos) f.delete();
        marco = new FrameLayout(this); marco.setBackgroundColor(getPreferences(MODE_PRIVATE).getInt("fondo", Color.parseColor("#0B1526"))); web = new WebView(this); web.setBackgroundColor(Color.TRANSPARENT); marco.addView(web); setContentView(marco);
        marco.setOnApplyWindowInsetsListener((v, x) -> {
            if (Build.VERSION.SDK_INT >= 30) { Insets s = x.getInsets(inmersa ? WindowInsets.Type.ime() : WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); muesca(x.getInsets(WindowInsets.Type.displayCutout()).top); v.setPadding(s.left, s.top, s.right, s.bottom); return WindowInsets.CONSUMED; }
            if (Build.VERSION.SDK_INT >= 28) muesca(x.getDisplayCutout() == null ? 0 : x.getDisplayCutout().getSafeInsetTop());
            v.setPadding(x.getSystemWindowInsetLeft(), x.getSystemWindowInsetTop(), x.getSystemWindowInsetRight(), x.getSystemWindowInsetBottom()); return x.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(Math.round(getResources().getConfiguration().fontScale * 100));
        web.addJavascriptInterface(new Puente(), "LMNativo");
        web.setWebViewClient(new Cliente()); web.setWebChromeClient(new Cromo());
        web.loadUrl("https://" + HOST + "/index.html");
        if (b == null) recibir(getIntent());
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
    }

    @SuppressWarnings("deprecation")
    private void barras() {
        Window w = getWindow(); if (inmersa) w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams p = w.getAttributes(); p.layoutInDisplayCutoutMode = inmersa ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT; w.setAttributes(p); }
        w.getDecorView().setSystemUiVisibility(inmersa ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION : luzBarras);
    }
    /** Le dice a la página cuánto ocupa la cámara, para que los botones de una escena no queden debajo. */
    private void muesca(int px) {
        int m = inmersa ? Math.round(px / getResources().getDisplayMetrics().density) : 0; if (m == muesca) return; muesca = m;
        try { emitir("muesca", new JSONObject().put("px", m)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    @Override protected void onNewIntent(Intent x) { super.onNewIntent(x); setIntent(x); recibir(x); }
    /** «Compartir» desde Shazam, Spotify, YouTube o una nota: solo texto. La página muestra lo que entendió antes de guardar. */
    private void recibir(Intent x) {
        // Like Book abre aquí la música para leer. De afuera solo se acepta esa pantalla.
        if (x != null && Intent.ACTION_VIEW.equals(x.getAction()) && x.getData() != null && "likemusic".equals(x.getData().getScheme()) && (x.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) { String a = x.getDataString().substring("likemusic://".length()); if (a.matches("leer(/[\\w-]{1,80}){1,2}|cantar/[\\w-]{1,60000}")) { destino = a; entregarCompartido(); } return; }
        if (x != null && x.getStringExtra("ir") != null) { destino = x.getStringExtra("ir"); entregarCompartido(); }
        if (x != null && MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH.equals(x.getAction()) && (x.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) { JSONObject o = Carro.buscar(this, x.getStringExtra(SearchManager.QUERY)); if (o != null) ServicioMusica.mandar(this, o); return; }
        if (x == null || !Intent.ACTION_SEND.equals(x.getAction()) || (x.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        CharSequence t = x.getCharSequenceExtra(Intent.EXTRA_TEXT); String a = x.getStringExtra(Intent.EXTRA_SUBJECT); if (t == null) return;
        try { compartido = new JSONObject().put("texto", t.length() > 20000 ? t.toString().substring(0, 20000) : t.toString()).put("asunto", a == null ? "" : a); } catch (JSONException e) { throw new IllegalStateException(e); }
        entregarCompartido();
    }
    private void entregarCompartido() {
        if (lista && destino != null) { try { emitir("ir", new JSONObject().put("a", destino)); } catch (JSONException e) { throw new IllegalStateException(e); } destino = null; }
        if (lista && compartido != null) { JSONObject c = compartido; compartido = null; emitir("compartido", c); }
    }

    @Override protected void onResume() { super.onResume(); visible = new WeakReference<>(this); web.onResume(); if (lista) contarTodo(); }
    /** Con poca batería o el ahorro del celular prendido, las escenas se suavizan. Solo se mira con la app abierta. */
    private final android.content.BroadcastReceiver energia = new android.content.BroadcastReceiver() { @Override public void onReceive(Context c, Intent x) { avisarEnergia(); } };
    private boolean ahorra;
    private void avisarEnergia() {
        Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED)); int de = b == null ? 0 : b.getIntExtra(BatteryManager.EXTRA_SCALE, 0), va = b == null ? -1 : b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
        boolean carga = b != null && b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0, poca = de > 0 && va >= 0 && va * 5 <= de;
        boolean si = !carga && (poca || ((android.os.PowerManager) getSystemService(POWER_SERVICE)).isPowerSaveMode()); if (si == ahorra || !lista) return; ahorra = si;
        try { emitir("energia", new JSONObject().put("ahorra", si)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    @Override protected void onStart() {
        super.onStart(); IntentFilter f = new IntentFilter(android.os.PowerManager.ACTION_POWER_SAVE_MODE_CHANGED); for (String a : new String[]{Intent.ACTION_BATTERY_LOW, Intent.ACTION_BATTERY_OKAY, Intent.ACTION_POWER_CONNECTED, Intent.ACTION_POWER_DISCONNECTED}) f.addAction(a); registerReceiver(energia, f);
    }
    @Override protected void onPause() { Vista.poner(false); emitir("vista", null); super.onPause(); }
    @Override protected void onStop() { super.onStop(); unregisterReceiver(energia); cerrarPuerta(); }
    @Override protected void onDestroy() { cerrarPuerta(); mano.removeCallbacksAndMessages(null); if (visible.get() == this) { visible.clear(); Voz.soltar(); Sala.cerrar(); Sonido.de(this).vozAjena(0); } marco.removeView(web); web.destroy(); web = null; super.onDestroy(); }
    /** Desde Android 16 el botón atrás ya no pasa por onBackPressed: llega por el despachador (API 33 en adelante). */
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { if (completa != null) quitarCompleta(); else if (lista) emitir("atras", null); else super.onBackPressed(); }
    private void atras() { if (completa != null) quitarCompleta(); else if (lista) emitir("atras", null); else moveTaskToBack(true); }

    // ---- Lo que llega por el wifi de la casa ----
    private static final class Recibido { final File f; final String n; Recibido(File f, String n) { this.f = f; this.n = n; } }
    private final Handler mano = new Handler(Looper.getMainLooper()); private final List<Recibido> entradas = new ArrayList<>(); private Recibidor recibidor; private final Runnable cierre = this::cerrarPuerta, releer = this::leerBiblioteca;
    private File recibidos() { return new File(getCacheDir(), "recibidos"); }
    private void abrirPuerta() {
        cerrarPuerta(); new Thread(() -> {
            String u = ""; try (InputStream in = getAssets().open("recibir.html")) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); Recibidor r = new Recibidor(recibidos(), o.toString("UTF-8"), this::llego); runOnUiThread(() -> { cerrarPuerta(); recibidor = r; }); u = r.direccion(); } catch (IOException e) { /* sin wifi ni cable: la página lo explica */ }
            try { emitir("puerta", new JSONObject().put("u", u)); } catch (JSONException e) { throw new IllegalStateException(e); }
        }).start();
    }
    private void cerrarPuerta() { mano.removeCallbacks(cierre); if (recibidor != null) { recibidor.cerrar(); recibidor = null; } }
    /** Las canciones van a la carpeta de música; las letras, las copias y los historiales los abre la página. Corre en el hilo del recibidor. */
    private void llego(File f, String nombre) {
        if (nombre.matches("(?i).*\\.(mp3|m4a|aac|flac|ogg|oga|opus|wav)")) {
            boolean si = Cinta.guardarRecibida(this, f, nombre); f.delete(); if (!si) return; getPreferences(MODE_PRIVATE).edit().putBoolean("recibidas", true).apply();
            emitir("cancion", null); mano.removeCallbacks(releer); if (puedeLeer()) mano.postDelayed(releer, 1800); return;
        }
        int i; synchronized (entradas) { entradas.add(new Recibido(f, nombre)); i = entradas.size() - 1; } try { emitir("entrada", new JSONObject().put("id", i).put("n", nombre)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    /** Sin permiso de audio, Android 10 en adelante deja leer solo lo que guardó la propia app: lo que llegó por el wifi. */
    private boolean puedeLeer() { return tieneAudio() || Build.VERSION.SDK_INT >= 29 && getPreferences(MODE_PRIVATE).getBoolean("recibidas", false); }

    /** En la tele: OK llega a la página como Enter, y los botones de reproducir y saltar manejan lo que suena. */
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        if (!tele || completa != null) return super.dispatchKeyEvent(e); int k = e.getKeyCode();
        if (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_BUTTON_A) return super.dispatchKeyEvent(new KeyEvent(e.getDownTime(), e.getEventTime(), e.getAction(), KeyEvent.KEYCODE_ENTER, e.getRepeatCount()));
        String t = k == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE || k == KeyEvent.KEYCODE_HEADSETHOOK ? "cambia" : k == KeyEvent.KEYCODE_MEDIA_PLAY ? "suena" : k == KeyEvent.KEYCODE_MEDIA_PAUSE || k == KeyEvent.KEYCODE_MEDIA_STOP ? "calla" : k == KeyEvent.KEYCODE_MEDIA_NEXT || k == KeyEvent.KEYCODE_MEDIA_FAST_FORWARD ? "sigue" : k == KeyEvent.KEYCODE_MEDIA_PREVIOUS || k == KeyEvent.KEYCODE_MEDIA_REWIND ? "antes" : null;
        if (t == null || !lista) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) try { emitir("medio", new JSONObject().put("t", t)); } catch (JSONException x) { throw new IllegalStateException(x); } return true;
    }

    private void contarTodo() {
        try { emitir("permisos", new JSONObject().put("oido", EscuchaExterna.permitida(this)).put("audio", tieneAudio()).put("ahorro", !((android.os.PowerManager) getSystemService(POWER_SERVICE)).isIgnoringBatteryOptimizations(getPackageName())).put("marca", android.os.Build.MANUFACTURER).put("corte", ServicioMusica.corte(this)).put("microfono", checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED)); } catch (JSONException e) { throw new IllegalStateException(e); }
        AccessibilityManager am = (AccessibilityManager) getSystemService(ACCESSIBILITY_SERVICE);
        try { emitir("acceso", new JSONObject().put("lector", am.isEnabled() && am.isTouchExplorationEnabled()).put("vibra", Tacto.hay(this))); } catch (JSONException e) { throw new IllegalStateException(e); }
        ServicioMusica.avisarPantalla(this); EscuchaExterna.avisarPantalla(); Sonido.de(this).contarTodo(); Apps.avisar(this); Despertador.avisar(this); avisarEnergia(); emitir("registro", null);
    }

    // ---- La página ----
    private final class Cliente extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl(); if (!HOST.equals(u.getHost())) return null;
            String p = String.valueOf(u.getPath());
            if (p.startsWith("/arte/")) return arte(p.substring(6));
            if (p.startsWith("/sonido/")) return sonido(p.substring(8));
            if (p.startsWith("/entrada/")) { Recibido e = null; try { int i = Integer.parseInt(p.substring(9)); synchronized (entradas) { if (i >= 0 && i < entradas.size()) e = entradas.get(i); } if (e != null) return new WebResourceResponse("application/octet-stream", null, new java.io.FileInputStream(e.f)); } catch (NumberFormatException | IOException x) { /* ya no está */ } return nada(); }
            if (p.equals("/radio-oido")) { byte[] b = Sintonia.oido(); return b == null ? nada() : new WebResourceResponse("application/octet-stream", null, 200, "OK", Collections.singletonMap("Cache-Control", "no-store"), new ByteArrayInputStream(b)); }
            if (p.startsWith("/icono/")) return imagen(Apps.icono(MainActivity.this, p.substring(7)), "image/png", "max-age=86400");
            if (p.startsWith("/arte-ext/")) { Bitmap b = EscuchaExterna.arte(p.substring(10)); if (b == null) return nada(); ByteArrayOutputStream o = new ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.JPEG, 85, o); return imagen(o.toByteArray(), "image/jpeg", "no-store"); }
            if (!p.equals("/index.html") && !p.equals("/")) return nada();
            try (InputStream in = getAssets().open("index.html")) {
                ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
                String puente = "<script>(()=>{const n=window.LMNativo,k='" + clave + "';window.LM_TV=" + tele + ";window.LMAndroid=Object.fromEntries(['listo','orden','escuchas','confirmar','abrirEn','pedir','compartir','compartirTexto','tema','cuenta','archivo','idioma','pedazo','aac','compartirArchivo','guardarVideo','guardarMusica'].map(m=>[m,(...a)=>n[m](k,...a)]))})()</script>";
                String h = o.toString("UTF-8").replaceFirst("<head>", "<head>" + java.util.regex.Matcher.quoteReplacement(puente));
                return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(h.getBytes(StandardCharsets.UTF_8)));
            } catch (IOException e) { throw new IllegalStateException(e); }
        }
        private WebResourceResponse nada() { return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", Collections.emptyMap(), new ByteArrayInputStream(new byte[0])); }
        private WebResourceResponse imagen(byte[] b, String tipo, String guarda) { return b == null ? nada() : new WebResourceResponse(tipo, null, 200, "OK", Collections.singletonMap("Cache-Control", guarda), new ByteArrayInputStream(b)); }
        /** El archivo de una canción, para que la página mida su pulso o compare dos versiones. No sale del celular. */
        private WebResourceResponse sonido(String id) {
            try {
                InputStream in = getContentResolver().openInputStream(ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, Long.parseLong(id)));
                return in == null ? nada() : new WebResourceResponse("application/octet-stream", null, in);
            } catch (IOException | NumberFormatException | SecurityException e) { return nada(); }
        }
        private WebResourceResponse arte(String id) {
            int t = 500; int q = id.indexOf('/'); Bitmap b; try { if (q > 0) { t = Math.max(96, Math.min(1200, Integer.parseInt(id.substring(q + 1)))); id = id.substring(0, q); } b = Arte.leer(MainActivity.this, Long.parseLong(id), t); } catch (NumberFormatException e) { return nada(); }
            if (b == null) return nada();
            ByteArrayOutputStream o = new ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.JPEG, t > 600 ? 92 : 85, o);
            return imagen(o.toByteArray(), "image/jpeg", "max-age=86400");
        }
        /** Android a veces cierra la página para recuperar memoria: se vuelve a abrir sola y la música, que va aparte, no se corta. */
        @android.annotation.TargetApi(26) @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
            if (v != web) return true; lista = false; long ya = android.os.SystemClock.elapsedRealtime(); boolean seguida = ya - caida < 12000; caida = ya; if (seguida) finish(); else recreate(); return true;
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (HOST.equals(r.getUrl().getHost()) || !r.isForMainFrame()) return false;
            abrir(new Intent(Intent.ACTION_VIEW, r.getUrl())); return true;
        }
    }
    /** Un video a pantalla completa: se pone encima de la página y se quita con el botón atrás. */
    private View completa; private WebChromeClient.CustomViewCallback cierraCompleta;
    private void quitarCompleta() { if (completa == null) return; marco.removeView(completa); completa = null; web.setVisibility(View.VISIBLE); inmersa = false; barras(); marco.requestApplyInsets(); setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED); WebChromeClient.CustomViewCallback q = cierraCompleta; cierraCompleta = null; if (q != null) q.onCustomViewHidden(); }
    private final class Cromo extends WebChromeClient {
        @Override public void onShowCustomView(View v, CustomViewCallback q) { if (completa != null) { q.onCustomViewHidden(); return; } completa = v; cierraCompleta = q; web.setVisibility(View.INVISIBLE); marco.addView(v); inmersa = true; barras(); marco.requestApplyInsets(); setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR); }
        @Override public void onHideCustomView() { quitarCompleta(); }
        /** Solo la página propia y solo el micrófono, para «¿Qué suena?». Android pregunta la primera vez. */
        @Override public void onPermissionRequest(PermissionRequest r) {
            String[] q = r.getResources(); if (!HOST.equals(r.getOrigin().getHost()) || q.length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(q[0])) { r.deny(); return; }
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { r.grant(q); return; }
            if (microfono != null) microfono.deny(); microfono = r; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PIDE_MICROFONO);
        }
        @Override public void onPermissionRequestCanceled(PermissionRequest r) { if (microfono == r) microfono = null; }
        @SuppressWarnings("deprecation")
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
            if (eleccion != null) eleccion.onReceiveValue(null); eleccion = c;
            Intent x = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try { startActivityForResult(x, PIDE_ARCHIVO); return true; } catch (ActivityNotFoundException e) { eleccion = null; return false; }
        }
    }
    @SuppressWarnings("deprecation")
    @Override protected void onActivityResult(int q, int r, Intent d) {
        if (q == PIDE_CUENTA) { Cuenta.volver(this, r, d); return; }
        if (q == PIDE_COPIA) { Archivo.volver(this, r, d); return; }
        if (q != PIDE_ARCHIVO || eleccion == null) return;
        List<Uri> l = new ArrayList<>();
        if (r == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) for (int j = 0; j < c.getItemCount(); j++) l.add(c.getItemAt(j).getUri()); else if (d.getData() != null) l.add(d.getData()); }
        eleccion.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0])); eleccion = null;
    }
    private boolean abrir(Intent x) { try { startActivity(x.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (ActivityNotFoundException | SecurityException e) { return false; } }

    // ---- Música del celular ----
    private String permisoAudio() { return Build.VERSION.SDK_INT >= 33 ? Manifest.permission.READ_MEDIA_AUDIO : Manifest.permission.READ_EXTERNAL_STORAGE; }
    private boolean tieneAudio() { return checkSelfPermission(permisoAudio()) == PackageManager.PERMISSION_GRANTED; }
    private void ajustesApp() { abrir(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null))); }

    @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) {
        if (q == PIDE_MICROFONO) {
            PermissionRequest m = microfono; microfono = null; if (m == null) return;
            if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) m.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else m.deny();
            return;
        }
        if (q == PIDE_RETRATO) { Sonido.de(this).afinar(); contarTodo(); return; }
        if (q == PIDE_VISTA) { if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) mirar(true); return; }
        if (q == PIDE_VOZ) { if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) Voz.oir(this, lengua); else try { emitir("voz", new JSONObject().put("e", "mal").put("m", "permiso")); } catch (JSONException e) { throw new IllegalStateException(e); } return; }
        if (q != PIDE_AUDIO) return;
        if (tieneAudio()) leerBiblioteca(); else if (!shouldShowRequestPermissionRationale(permisoAudio())) ajustesApp();
    }
    /** El idioma en que se le habla a la app mientras Android pide el permiso del micrófono. */
    private String lengua = "es";
    private void oir(String l) { lengua = l; if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) Voz.oir(this, l); else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PIDE_VOZ); }
    private void mirar(boolean si) { if (si && !Vista.propia() && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PIDE_VISTA); return; } Vista.poner(si); }
    private void leerBiblioteca() {
        new Thread(() -> {
            JSONArray l = new JSONArray(); String[] c = {MediaStore.Audio.Media._ID, MediaStore.Audio.Media.TITLE, MediaStore.Audio.Media.ARTIST, MediaStore.Audio.Media.ALBUM, MediaStore.Audio.Media.DURATION, MediaStore.Audio.Media.YEAR, MediaStore.Audio.Media.DISPLAY_NAME, Build.VERSION.SDK_INT >= 30 ? MediaStore.Audio.Media.GENRE : MediaStore.Audio.Media.DISPLAY_NAME};
            // Música, y también audios largos que Android no marcó como música; nunca tonos ni alarmas.
            String w = "is_music!=0 OR (duration>=90000 AND is_ringtone=0 AND is_alarm=0 AND is_notification=0)";
            try (Cursor k = getContentResolver().query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, c, w, null, MediaStore.Audio.Media.TITLE)) {
                while (k != null && k.moveToNext()) l.put(new JSONObject().put("id", k.getLong(0)).put("ti", Registro.texto(k.getString(1))).put("ar", conocido(k.getString(2))).put("al", conocido(k.getString(3))).put("dur", k.getLong(4)).put("a", k.getInt(5)).put("fn", Registro.texto(k.getString(6))).put("ge", Build.VERSION.SDK_INT >= 30 ? Registro.texto(k.getString(7)) : ""));
                emitir("biblioteca", new JSONObject().put("pistas", l));
            } catch (JSONException e) { throw new IllegalStateException(e); }
        }).start();
    }
    private static String conocido(String s) { return s == null || s.equals(MediaStore.UNKNOWN_STRING) ? "" : s; }

    /** Lo que la página puede pedir. Corre en un hilo aparte: lo visual pasa por runOnUiThread. */
    private final class Puente {
        private void revisar(String k) { if (!clave.equals(k)) throw new SecurityException("puente"); }

        @JavascriptInterface public void listo(String k) { revisar(k); runOnUiThread(() -> { lista = true; contarTodo(); if (puedeLeer()) leerBiblioteca(); entregarCompartido(); }); }
        @JavascriptInterface public String escuchas(String k, int n) { revisar(k); return Registro.de(MainActivity.this).leer(n); }
        @JavascriptInterface public void confirmar(String k, double id) { revisar(k); Registro.de(MainActivity.this).confirmar((long) id); }

        @JavascriptInterface public void orden(String k, String j) throws JSONException {
            revisar(k); JSONObject o = new JSONObject(j); String q = o.optString("o");
            runOnUiThread(() -> {
                Sonido s = Sonido.de(MainActivity.this);
                switch (q) {
                    case "recibir": mano.removeCallbacks(cierre); if (o.optBoolean("si")) abrirPuerta(); else mano.postDelayed(cierre, 60000); return; // lo que venía en camino alcanza a llegar
                    case "teclado": ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).showSoftInput(web, 0); return;
                    case "salir": moveTaskToBack(true); return;
                    case "hermana": { String a = o.optString("a"); if (!a.matches("[\\w/-]{0,200}")) return; if (!abrir(new Intent(Intent.ACTION_VIEW, Uri.parse("likebook://" + a)).setPackage("com.onezero.libros"))) abrir(new Intent(Intent.ACTION_VIEW, Uri.parse("https://juanfeliperico369-stack.github.io/Libros/" + (a.isEmpty() ? "" : "#/" + a)))); return; }
                    case "carro": Carro.guardar(MainActivity.this, o); return;
                    case "sonido": s.poner(o); ServicioMusica.mandar(MainActivity.this, o); return;
                    case "familias": s.familias(o); return;
                    case "retrato": s.afinar(); return;
                    case "despertadores": Despertador.poner(MainActivity.this, o.optJSONArray("l") == null ? new JSONArray() : o.optJSONArray("l")); return;
                    case "despierta": if (o.optBoolean("si")) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); return;
                    case "crudo": s.crudo(o.optBoolean("si"), o.optJSONObject("p")); return;
                    case "volumen": s.volumen(o.optInt("v")); return;
                    case "inmersa": inmersa = o.optBoolean("si"); barras(); marco.requestApplyInsets(); return;
                    case "vibra": Tacto.dar(MainActivity.this, o.optInt("ms"), o.optInt("f")); return;
                    case "oir": oir(o.optString("l")); return;
                    case "di": Voz.decir(MainActivity.this, o.optString("t"), o.optString("l"), (float) o.optDouble("vel", 1), (float) o.optDouble("tono", 1)); return;
                    case "no-voz": Voz.callar(); return;
                    case "voz-foco": Voz.foco(MainActivity.this, o.optBoolean("si")); return;
                    case "vista": mirar(o.optBoolean("si")); return;
                    case "voz-fuera": Sonido.de(MainActivity.this).vozAjena(o.optDouble("v", 0)); return;
                    default: if (q.startsWith("jam-")) Sala.orden(MainActivity.this, o); else if (q.startsWith("ext-")) EscuchaExterna.mandar(o); else ServicioMusica.mandar(MainActivity.this, o);
                }
            });
        }
        @JavascriptInterface public void pedir(String k, String q) {
            revisar(k); runOnUiThread(() -> {
                switch (q) {
                    case "audio":
                        if (tieneAudio()) { leerBiblioteca(); break; }
                        requestPermissions(Build.VERSION.SDK_INT >= 33 ? new String[]{permisoAudio(), Manifest.permission.POST_NOTIFICATIONS} : new String[]{permisoAudio()}, PIDE_AUDIO); break;
                    case "oido": abrir(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)); break;
                    case "alarma": if (Build.VERSION.SDK_INT < 31 || !abrir(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.fromParts("package", getPackageName(), null)))) ajustesApp(); break;
                    case "avisos": if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7); break;
                    case "microfono": if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PIDE_RETRATO); else Sonido.de(MainActivity.this).afinar(); break;
                    case "bluetooth": abrir(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS)); break;
                    case "accesibilidad": abrir(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)); break;
                    case "salidas": abrir(Sonido.panel()); break;
                    case "proyectar": if (!abrir(new Intent("android.settings.CAST_SETTINGS")) && !abrir(new Intent("com.samsung.wfd.LAUNCH_WFD_PICKER_DLG"))) abrir(new Intent(Settings.ACTION_DISPLAY_SETTINGS)); break;
                    case "bateria": if (!abrir(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))) ajustesApp(); break;
                    default: ajustesApp();
                }
            });
        }
        @JavascriptInterface public void abrirEn(String k, String app, String texto, String url, String ti, String ar) {
            revisar(k); runOnUiThread(() -> {
                // Sin texto se abre la app a secas; si no está instalada, su página.
                if (texto.isEmpty()) { Intent a = getPackageManager().getLaunchIntentForPackage(app); if (a == null || !abrir(a)) abrir(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); return; }
                // «@»: es un enlace justo de esa canción o esa lista; se abre en su app.
                if (texto.equals("@")) { if (!abrir(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(app))) abrir(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); return; }
                boolean yt = app.equals("com.google.android.youtube");
                Intent directo = new Intent(yt ? Intent.ACTION_SEARCH : MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH).setPackage(app).putExtra(SearchManager.QUERY, texto);
                if (!yt && ti.isEmpty()) directo.putExtra(MediaStore.EXTRA_MEDIA_FOCUS, "vnd.android.cursor.item/*");
                // Con título y artista por separado, la app abre esa canción y no una parecida.
                else if (!yt) directo.putExtra(MediaStore.EXTRA_MEDIA_FOCUS, "vnd.android.cursor.item/audio").putExtra(MediaStore.EXTRA_MEDIA_TITLE, ti).putExtra(MediaStore.EXTRA_MEDIA_ARTIST, ar);
                if (!abrir(directo) && !abrir(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(app))) abrir(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            });
        }
        @JavascriptInterface public void cuenta(String k, String orden, String dato) { revisar(k); runOnUiThread(() -> Cuenta.pedir(MainActivity.this, orden, dato, PIDE_CUENTA)); }
        @JavascriptInterface public void archivo(String k, String orden, String dato) { revisar(k); Archivo.pedir(MainActivity.this, orden, dato, PIDE_COPIA); }
        @JavascriptInterface public void compartir(String k, String b64, String nombre, String mime, String texto) throws IOException {
            revisar(k); File f = propio(nombre);
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
            compartirYa(f, mime, texto);
        }
        private File propio(String nombre) { return new File(Compartidos.carpeta(MainActivity.this), new File(nombre).getName()); }
        private void compartirYa(File f, String mime, String texto) {
            Uri u = Compartidos.uri(MainActivity.this, f); Intent x = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if (!texto.isEmpty()) x.putExtra(Intent.EXTRA_TEXT, texto);
            x.setClipData(ClipData.newUri(getContentResolver(), f.getName(), u));
            runOnUiThread(() -> startActivity(Intent.createChooser(x, null)));
        }
        /** Un archivo grande llega por pedazos. */
        @JavascriptInterface public void pedazo(String k, String nombre, String b64, boolean primero) throws IOException { revisar(k); try (FileOutputStream o = new FileOutputStream(propio(nombre), !primero)) { o.write(Base64.decode(b64, Base64.DEFAULT)); } }
        @JavascriptInterface public String aac(String k, String nombre, int hz) throws IOException { revisar(k); File f = propio(nombre); try { return Base64.encodeToString(Cinta.aac(f, hz), Base64.NO_WRAP); } finally { f.delete(); } }
        @JavascriptInterface public void compartirArchivo(String k, String nombre, String mime, String texto) { revisar(k); compartirYa(propio(nombre), mime, texto); }
        @JavascriptInterface public boolean guardarMusica(String k, String nombre, String titulo) { revisar(k); boolean si = Cinta.guardarMusica(MainActivity.this, propio(nombre), titulo); if (si) runOnUiThread(MainActivity.this::leerBiblioteca); return si; }
        @JavascriptInterface public boolean guardarVideo(String k, String nombre) { revisar(k); return Cinta.guardar(MainActivity.this, propio(nombre)); }
        @JavascriptInterface public void compartirTexto(String k, String texto) {
            revisar(k); Intent x = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto); runOnUiThread(() -> startActivity(Intent.createChooser(x, null)));
        }
        @JavascriptInterface public void idioma(String k, String v) { revisar(k); Idioma.poner(MainActivity.this, v); runOnUiThread(() -> new Widget().onUpdate(MainActivity.this, android.appwidget.AppWidgetManager.getInstance(MainActivity.this), null)); }
        @SuppressWarnings("deprecation")
        @JavascriptInterface public void tema(String k, boolean oscuro, String fondo) {
            revisar(k); int c = Color.parseColor(fondo); getPreferences(MODE_PRIVATE).edit().putInt("fondo", c).apply();
            runOnUiThread(() -> {
                marco.setBackgroundColor(c); getWindow().setStatusBarColor(c); getWindow().setNavigationBarColor(c);
                luzBarras = oscuro ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | (Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
                barras();
            });
        }
    }
}
