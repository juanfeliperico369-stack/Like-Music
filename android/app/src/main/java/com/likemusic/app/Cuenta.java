package com.likemusic.app;

import android.app.Activity;
import android.content.Intent;
import android.content.IntentSender;
import com.google.android.gms.auth.api.identity.AuthorizationClient;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.ClearTokenRequest;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.ConnectionResult;
import com.google.android.gms.common.GoogleApiAvailability;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.common.api.Scope;
import java.util.Collections;
import org.json.JSONException;
import org.json.JSONObject;

/** El permiso de Google para la carpeta oculta de Like Music en el Drive de la persona. Solo entrega la llave a la página; aquí no se guarda. */
final class Cuenta {
    private static final Scope CARPETA = new Scope("https://www.googleapis.com/auth/drive.appdata");
    private Cuenta() { }

    private static void responder(String clave, String valor) {
        try { MainActivity.emitir("cuenta", new JSONObject().put(clave, valor)); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    private static void fallo(Exception e) {
        int c = e instanceof ApiException ? ((ApiException) e).getStatusCode() : 0;
        responder("error", c == CommonStatusCodes.CANCELED ? "cancelada" : c == CommonStatusCodes.NETWORK_ERROR || c == CommonStatusCodes.TIMEOUT ? "red" : c == CommonStatusCodes.SIGN_IN_REQUIRED ? "permiso" : "error");
    }

    /** `conectar` puede mostrar la pantalla de Google; `token` nunca: si hace falta tocar algo, lo dice. */
    static void pedir(Activity a, String orden, String dato, int codigo) {
        if (GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(a) != ConnectionResult.SUCCESS) { responder("error", "sin"); return; }
        AuthorizationClient c = Identity.getAuthorizationClient(a);
        if (orden.equals("olvidar")) { c.clearToken(ClearTokenRequest.builder().setToken(dato).build()).addOnCompleteListener(t -> responder("listo", "si")); return; }
        c.authorize(AuthorizationRequest.builder().setRequestedScopes(Collections.singletonList(CARPETA)).build()).addOnFailureListener(Cuenta::fallo).addOnSuccessListener(r -> {
            if (!r.hasResolution()) { entregar(r); return; }
            if (!orden.equals("conectar") || r.getPendingIntent() == null) { responder("error", "permiso"); return; }
            try { a.startIntentSenderForResult(r.getPendingIntent().getIntentSender(), codigo, null, 0, 0, 0, null); } catch (IntentSender.SendIntentException e) { responder("error", "error"); }
        });
    }
    static void volver(Activity a, int resultado, Intent d) {
        if (resultado != Activity.RESULT_OK || d == null) { responder("error", "cancelada"); return; }
        try { entregar(Identity.getAuthorizationClient(a).getAuthorizationResultFromIntent(d)); } catch (ApiException e) { fallo(e); }
    }
    private static void entregar(AuthorizationResult r) {
        if (r.getAccessToken() == null || !r.getGrantedScopes().contains(CARPETA.getScopeUri())) responder("error", "cancelada"); else responder("token", r.getAccessToken());
    }
}
