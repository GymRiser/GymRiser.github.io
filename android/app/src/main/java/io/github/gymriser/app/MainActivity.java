package io.github.gymriser.app;

import android.content.Intent;
import android.os.Bundle;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Debe registrarse antes de super.onCreate(): el puente de Capacitor
        // crea los plugins al arrancar y Updater actualiza la app desde
        // Ajustes (descarga el APK del último release y lo instala).
        registerPlugin(UpdaterPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);

        if (intent == null || !VersionNotification.ACTION_OPEN.equals(intent.getAction())) {
            return;
        }

        // Tocar el aviso de nueva versión reutiliza esta actividad
        // (launchMode=singleTask) y entra por aquí. Se marca como pendiente
        // por si la página aún no existe (app recién lanzada: el JS la
        // consume al cargar) y, si ya está cargada, se navega en el acto.
        getSharedPreferences(UpdaterPlugin.PREFS, MODE_PRIVATE)
                .edit()
                .putBoolean(UpdaterPlugin.PREF_PENDIENTE, true)
                .apply();

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().evaluateJavascript(
                    "(function(){try{window.dispatchEvent(new CustomEvent('gymriser:open-update'));}"
                            + "catch(e){}})()",
                    null
            );
        }
    }
}
