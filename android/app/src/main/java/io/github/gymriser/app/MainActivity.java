package io.github.gymriser.app;

import android.content.Intent;
import android.net.Uri;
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
        guardarEnlace(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);

        if (intent == null) return;

        // Enlace de gymriser.github.io abierto desde fuera (App Links).
        guardarEnlace(intent);

        if (!VersionNotification.ACTION_OPEN.equals(intent.getAction())) return;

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

    /**
     * Enlace de gymriser.github.io abierto desde el navegador u otra app:
     * se guarda la ruta para que el JS de la página la cargue cuando el
     * puente esté listo (la WebView aún no ha terminado de arrancar y un
     * loadUrl inmediato se perdería). Las rutas de carpeta se resuelven a
     * index.html, igual que hace scripts/app-fix-links.mjs dentro de la app.
     */
    private void guardarEnlace(Intent intent) {
        Uri data = intent.getData();
        if (data == null
                || !"https".equals(data.getScheme())
                || !"gymriser.github.io".equals(data.getHost())) {
            return;
        }

        String path = data.getPath();
        if (path == null || path.isEmpty()) path = "/";
        if (path.endsWith("/")) {
            path = path + "index.html";
        } else if (!path.contains(".")) {
            path = path + "/index.html";
        }

        getSharedPreferences(UpdaterPlugin.PREFS, MODE_PRIVATE)
                .edit()
                .putString(UpdaterPlugin.PREF_ENLACE, path)
                .apply();
    }
}
