package io.github.gymriser.app;

import android.content.Intent;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.ActionMode;
import android.view.Menu;
import android.view.MenuInflater;
import android.view.View;
import android.widget.PopupMenu;

import androidx.activity.EdgeToEdge;
import androidx.core.splashscreen.SplashScreen;

import com.getcapacitor.BridgeActivity;

import java.util.Locale;

public class MainActivity extends BridgeActivity {

    /** Acciones de los accesos directos del menú largo del icono. */
    private static final String ACCION_ATAJO = "io.github.gymriser.app.OPEN_";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Debe registrarse antes de super.onCreate(): el puente de Capacitor
        // crea los plugins al arrancar y Updater actualiza la app desde
        // Ajustes (descarga el APK del último release y lo instala).
        registerPlugin(UpdaterPlugin.class);
        registerPlugin(RestTimerPlugin.class);
        registerPlugin(RecordatorioPlugin.class);
        registerPlugin(WidgetPlugin.class);
        registerPlugin(PortapapelesPlugin.class);
        // Antes de super.onCreate(): instala la pantalla de arranque del
        // sistema y aplica postSplashScreenTheme, así la ventana deja el
        // drawable de arranque (negro con el logo) y pasa al fondo sólido
        // #141821. Sin esta llamada la imagen de arranque se queda de
        // fondo toda la vida de la actividad y cualquier parpadeo de la
        // WebView (p. ej. al seleccionar texto) la muestra como si la
        // app estuviera arrancando.
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);
        // Refuerzo del cambio de tema: el fondo de la ventana se fija a mano
        // al color sólido de la app. Si el tema de arranque llegara a quedarse
        // (su `windowBackground` es `@drawable/splash`, negro con el logo),
        // cualquier parpadeo de la WebView —p. ej. al seleccionar texto—
        // enseñaría la pantalla de arranque en vez del fondo de la página.
        getWindow().setBackgroundDrawable(
                new ColorDrawable(getColor(R.color.gymriser_surface))
        );
        EdgeToEdge.enable(this);
        abrirAtajo(getIntent());
        guardarEnlace(getIntent());
    }

    /**
     * Menús flotantes de Android (el de selección de texto y el de pegar
     * en un campo): al abrirse, la app fallaba y enseñaba la imagen de
     * arranque en vez de las opciones de copiar/pegar. DecorView pide el
     * menú a la ventana y, si se le devuelve un ActionMode, lo registra
     * sin crear la ventana del menú ni llamar al callback: no se pinta
     * nada y el fallo no llega a ocurrir. Solo se bloquea TYPE_FLOATING;
     * los menús de contexto (imágenes y enlaces) y los modos de tipo
     * principal siguen funcionando.
     */
    @Override
    public ActionMode onWindowStartingActionMode(ActionMode.Callback callback, int type) {
        if (type != ActionMode.TYPE_FLOATING) {
            return super.onWindowStartingActionMode(callback, type);
        }
        return new ActionMode() {
            @Override public void setTitle(CharSequence title) {}
            @Override public void setTitle(int resId) {}
            @Override public void setSubtitle(CharSequence subtitle) {}
            @Override public void setSubtitle(int resId) {}
            @Override public void setCustomView(View view) {}
            @Override public void invalidate() {}
            @Override public void finish() {}
            @Override public int getType() { return ActionMode.TYPE_FLOATING; }
            @Override public Menu getMenu() {
                return new PopupMenu(MainActivity.this, new View(MainActivity.this)).getMenu();
            }
            @Override public MenuInflater getMenuInflater() {
                return new MenuInflater(MainActivity.this);
            }
            @Override public CharSequence getTitle() { return null; }
            @Override public CharSequence getSubtitle() { return null; }
            @Override public View getCustomView() { return null; }
        };
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);

        if (intent == null) return;

        // Puede ser un enlace de la web (App Links), un atajo del icono o
        // la notificación de nueva versión: en los tres casos se marca lo
        // que hay que abrir y se avisa a la página, que ya está cargada.
        boolean pendiente = abrirAtajo(intent);
        pendiente = guardarEnlace(intent) || pendiente;

        if (VersionNotification.ACTION_OPEN.equals(intent.getAction())) {
            getSharedPreferences(UpdaterPlugin.PREFS, MODE_PRIVATE)
                    .edit()
                    .putBoolean(UpdaterPlugin.PREF_PENDIENTE, true)
                    .apply();
            pendiente = true;
        }

        if (pendiente) avisarPagina();
    }

    /**
     * Acceso directo del menú largo del icono: se guarda la ruta que
     * corresponde al atajo, en el idioma del teléfono.
     */
    private boolean abrirAtajo(Intent intent) {
        String action = intent.getAction();
        if (action == null || !action.startsWith(ACCION_ATAJO)) return false;

        boolean es = Locale.getDefault().getLanguage().equals("es");
        String clave = action.substring(ACCION_ATAJO.length());
        String ruta;
        if ("EJERCICIOS".equals(clave)) {
            ruta = es ? "/es/exercises/" : "/en/exercises/";
        } else if ("RUTINAS".equals(clave)) {
            ruta = es
                    ? "/es/rutinas-objetivo/principiantes/"
                    : "/en/routine-goals/principiantes/";
        } else if ("AJUSTES".equals(clave)) {
            ruta = es ? "/es/ajustes/" : "/en/settings/";
        } else {
            return false;
        }

        guardarRuta(ruta, null, null);
        return true;
    }

    /**
     * Enlace de gymriser.github.io abierto desde el navegador u otra app:
     * se guarda la ruta para que el JS de la página la cargue cuando el
     * puente esté listo (la WebView aún no ha terminado de arrancar y un
     * loadUrl inmediato se perdería).
     */
    private boolean guardarEnlace(Intent intent) {
        Uri data = intent.getData();
        if (data == null
                || !"https".equals(data.getScheme())
                || !"gymriser.github.io".equals(data.getHost())) {
            return false;
        }
        guardarRuta(data.getPath(), data.getEncodedQuery(), data.getEncodedFragment());
        return true;
    }

    /**
     * Ruta pendiente. Las carpetas se resuelven a index.html, igual que
     * hace scripts/app-fix-links.mjs dentro de la app. La consulta y el
     * fragmento se conservan: la rutina compartida viaja en «?r=» y sin
     * ellos la pantalla de rutina compartida no la recibiría.
     */
    private void guardarRuta(String path, String consulta, String fragmento) {
        if (path == null || path.isEmpty()) path = "/";
        if (path.endsWith("/")) {
            path = path + "index.html";
        } else if (!path.contains(".")) {
            path = path + "/index.html";
        }
        if (consulta != null && !consulta.isEmpty()) {
            path = path + "?" + consulta;
        }
        if (fragmento != null && !fragmento.isEmpty()) {
            path = path + "#" + fragmento;
        }

        getSharedPreferences(UpdaterPlugin.PREFS, MODE_PRIVATE)
                .edit()
                .putString(UpdaterPlugin.PREF_ENLACE, path)
                .apply();
    }

    /** La página ya está cargada: pide que compruebe qué hay que abrir. */
    private void avisarPagina() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        getBridge().getWebView().evaluateJavascript(
                "(function(){try{window.dispatchEvent(new CustomEvent('gymriser:navigate'));}"
                        + "catch(e){}})()",
                null
        );
    }
}
