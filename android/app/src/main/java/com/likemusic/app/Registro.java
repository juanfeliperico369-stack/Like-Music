package com.likemusic.app;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Guarda las escuchas aunque la pantalla esté cerrada. La web las recoge y solo entonces se borran de aquí. */
final class Registro extends SQLiteOpenHelper {
    private static Registro unico;

    static synchronized Registro de(Context c) {
        if (unico == null) unico = new Registro(c.getApplicationContext());
        return unico;
    }

    private Registro(Context c) { super(c, "registro.db", null, 1); }

    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE e(id INTEGER PRIMARY KEY AUTOINCREMENT, app TEXT, nombre TEXT, ti TEXT, ar TEXT, al TEXT, t INTEGER, d INTEGER, dur INTEGER)");
    }

    @Override public void onUpgrade(SQLiteDatabase db, int de, int a) { }

    void anotar(String app, String nombre, String ti, String ar, String al, long t, long ms, long dur) {
        if (ms < 3000 || ti == null || ti.isEmpty()) return;
        ContentValues v = new ContentValues();
        v.put("app", app); v.put("nombre", nombre); v.put("ti", ti); v.put("ar", ar); v.put("al", al);
        v.put("t", t); v.put("d", ms); v.put("dur", Math.max(0, dur));
        getWritableDatabase().insert("e", null, v);
        MainActivity.emitir("registro", null);
    }

    String leer(int tope) {
        JSONArray r = new JSONArray();
        try (Cursor c = getReadableDatabase().rawQuery("SELECT id,app,nombre,ti,ar,al,t,d,dur FROM e ORDER BY id LIMIT " + tope, null)) {
            while (c.moveToNext()) {
                r.put(new JSONObject().put("id", c.getLong(0)).put("app", c.getString(1)).put("nombre", c.getString(2)).put("ti", c.getString(3))
                    .put("ar", texto(c.getString(4))).put("al", texto(c.getString(5))).put("t", c.getLong(6)).put("d", c.getLong(7)).put("dur", c.getLong(8)));
            }
        } catch (JSONException e) { throw new IllegalStateException(e); }
        return r.toString();
    }

    void confirmar(long hasta) { getWritableDatabase().delete("e", "id<=?", new String[]{String.valueOf(hasta)}); }

    static String texto(String s) { return s == null ? "" : s; }
}
