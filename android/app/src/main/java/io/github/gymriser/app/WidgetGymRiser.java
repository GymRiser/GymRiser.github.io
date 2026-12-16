package io.github.gymriser.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * Widget de la pantalla de inicio.
 *
 * Muestra la rutina elegida en la pantalla Hoy y la sesión que toca hoy
 * (o el día de descanso con la sesión de mañana). Los datos los guarda
 * la web desde el plugin Widget cuando se elige la rutina, así que el
 * widget no necesita leer el contenido de la WebView.
 */
public class WidgetGymRiser extends AppWidgetProvider {

    static final String PREFS = "gymriser_widget";
    static final String CLAVE = "datos";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            pintar(context, manager, id);
        }
    }

    /** Refresca todos los widgets insertados (llamado tras guardar datos). */
    static void actualizarTodo(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, WidgetGymRiser.class));
        for (int id : ids) {
            pintar(context, manager, id);
        }
    }

    private static void pintar(Context context, AppWidgetManager manager, int id) {
        JSONObject datos = leer(context);
        boolean es = !"en".equals(datos.optString("lang", ""));
        if (!es) {
            es = Locale.getDefault().getLanguage().equals("es");
        }

        RemoteViews vistas = new RemoteViews(context.getPackageName(), R.layout.widget_layout);

        String rutina = datos.optString("rutina", "");
        vistas.setTextViewText(
                R.id.widget_rutina,
                rutina.isEmpty() ? context.getString(R.string.app_name) : rutina);
        vistas.setTextViewText(R.id.widget_dia, fechaHoy(context, es));
        vistas.setTextViewText(R.id.widget_sesion, sesionDeHoy(context, datos, es));
        vistas.setOnClickPendingIntent(R.id.widget_raiz, abrirHoy(context, es));

        manager.updateAppWidget(id, vistas);
    }

    /** «Lunes · 16/12/2026» */
    private static String fechaHoy(Context context, boolean es) {
        Locale locale = es ? new Locale("es") : Locale.ENGLISH;
        return new SimpleDateFormat("EEEE d/M/yyyy", locale).format(new Date());
    }

    /** Sesión de hoy, o descanso con la sesión de mañana. */
    private static String sesionDeHoy(Context context, JSONObject datos, boolean es) {
        JSONArray sesiones = datos.optJSONArray("sesiones");
        JSONArray diasJson = datos.optJSONArray("dias");

        if (sesiones == null || sesiones.length() == 0 || diasJson == null || diasJson.length() == 0) {
            return context.getString(R.string.widget_sin);
        }

        List<Integer> dias = new ArrayList<>();
        for (int i = 0; i < diasJson.length(); i++) {
            int d = diasJson.optInt(i, -1);
            if (d >= 0 && d <= 6) dias.add(d);
        }
        if (dias.isEmpty()) return context.getString(R.string.widget_sin);
        Collections.sort(dias);

        // 0 = domingo en los datos de la web; Calendar.SUNDAY = 1.
        int hoy = Calendar.getInstance().get(Calendar.DAY_OF_WEEK) - 1;
        int posicion = dias.indexOf(hoy);

        if (posicion >= 0) {
            String titulo = sesiones.optString(posicion % sesiones.length(), "");
            return context.getString(R.string.widget_hoy) + ": " + titulo;
        }

        // Día de descanso: se indica la próxima sesión.
        for (int paso = 1; paso <= 7; paso++) {
            int dia = (hoy + paso) % 7;
            int i = dias.indexOf(dia);
            if (i >= 0) {
                String titulo = sesiones.optString(i % sesiones.length(), "");
                return context.getString(R.string.widget_descanso)
                        + " · "
                        + context.getString(R.string.widget_manana)
                        + ": "
                        + titulo;
            }
        }
        return context.getString(R.string.widget_descanso);
    }

    /**
     * Al tocar el widget se abre GymRiser en la pantalla Hoy: se le pasa
     * la URL de la web como dato del intent y MainActivity la guarda para
     * que la WebView la cargue al arrancar (mismo camino que los App Links).
     */
    private static android.app.PendingIntent abrirHoy(Context context, boolean es) {
        String ruta = es ? "https://gymriser.github.io/es/hoy/" : "https://gymriser.github.io/en/today/";
        Intent intent = new Intent(context, MainActivity.class);
        intent.setData(Uri.parse(ruta));
        return android.app.PendingIntent.getActivity(
                context,
                3,
                intent,
                android.app.PendingIntent.FLAG_UPDATE_CURRENT | android.app.PendingIntent.FLAG_IMMUTABLE);
    }

    static JSONObject leer(Context context) {
        String bruto = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getString(CLAVE, "");
        try {
            return new JSONObject(bruto);
        } catch (Exception e) {
            return new JSONObject();
        }
    }
}
