package io.github.gymriser.app;

import android.content.Context;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Guarda los datos del widget (rutina, días y títulos de las sesiones)
 * y refresca los widgets de la pantalla de inicio.
 *
 * La web los escribe desde la pantalla Hoy; el widget solo lee este
 * archivo, así que no necesita interpretar el contenido de la WebView.
 */
@CapacitorPlugin(name = "Widget")
public class WidgetPlugin extends Plugin {

    @PluginMethod
    public void guardar(PluginCall call) {
        String rutina = call.getString("rutina", "");
        String lang = call.getString("lang", "");
        JSArray dias = call.getJSArray("dias");
        JSArray sesiones = call.getJSArray("sesiones");

        JSONObject datos = new JSONObject();
        try {
            datos.put("rutina", rutina == null ? "" : rutina);
            datos.put("lang", lang == null ? "" : lang);
            if (dias != null) datos.put("dias", new JSONArray(dias.toString()));
            if (sesiones != null) datos.put("sesiones", new JSONArray(sesiones.toString()));
        } catch (Exception e) {
            call.reject("Datos de widget no válidos");
            return;
        }

        getContext()
                .getSharedPreferences(WidgetGymRiser.PREFS, Context.MODE_PRIVATE)
                .edit()
                .putString(WidgetGymRiser.CLAVE, datos.toString())
                .apply();

        WidgetGymRiser.actualizarTodo(getContext());
        call.resolve(new JSObject());
    }
}
