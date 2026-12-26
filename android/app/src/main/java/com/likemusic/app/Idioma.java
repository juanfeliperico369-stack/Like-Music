package com.likemusic.app;

import android.content.Context;
import android.content.res.Configuration;
import java.util.Locale;

/** El idioma escogido en la app, para la notificación y el widget. Vacío es el del sistema. */
final class Idioma {
    private Idioma() { }
    static void poner(Context c, String v) { c.getSharedPreferences("idioma", Context.MODE_PRIVATE).edit().putString("v", v.matches("es|en|pt|fr|it|de|nl|ca|id") ? v : "").apply(); }
    static String texto(Context c, int id, Object... x) {
        String v = c.getSharedPreferences("idioma", Context.MODE_PRIVATE).getString("v", ""); if (v.isEmpty()) return c.getString(id, x);
        Configuration f = new Configuration(c.getResources().getConfiguration()); f.setLocale(Locale.forLanguageTag(v)); return c.createConfigurationContext(f).getString(id, x);
    }
}
