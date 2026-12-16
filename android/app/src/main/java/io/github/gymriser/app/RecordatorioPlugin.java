package io.github.gymriser.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Calendar;

/**
 * Recordatorio de entrenamiento: alarma semanal por cada día elegido.
 *
 * AlarmManager lanza RecordatorioReceiver a la hora indicada aunque la
 * app esté cerrada. Cada día usa un PendingIntent propio (código 100 +
 * día), así que se puede programar y cancelar día a día.
 */
@CapacitorPlugin(name = "Recordatorio")
public class RecordatorioPlugin extends Plugin {

    private static final int CODIGO_BASE = 100;
    private static final long SEMANA_MS = 7L * 24 * 60 * 60 * 1000;

    /** Programa la alarma de cada día (hora 0-23, minuto 0-59, dias 0-6). */
    @PluginMethod
    public void programar(PluginCall call) {
        Integer hora = call.getInt("hora");
        Integer minuto = call.getInt("minuto");
        JSArray dias = call.getJSArray("dias");

        if (hora == null || minuto == null || dias == null || dias.length() == 0) {
            call.reject("Faltan hora, minuto o días");
            return;
        }

        cancelarTodas();

        AlarmManager alarmas = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        if (alarmas == null) {
            call.reject("Sin AlarmManager");
            return;
        }

        long ahora = System.currentTimeMillis();
        int programadas = 0;

        for (int i = 0; i < dias.length(); i++) {
            int dia;
            try {
                dia = dias.getInt(i);
            } catch (Exception e) {
                continue;
            }
            if (dia < 0 || dia > 6) continue;

            Calendar c = Calendar.getInstance();
            c.set(Calendar.HOUR_OF_DAY, hora);
            c.set(Calendar.MINUTE, minuto);
            c.set(Calendar.SECOND, 0);
            c.set(Calendar.MILLISECOND, 0);
            // 0 = domingo en JS, Calendar.SUNDAY = 1
            while (c.get(Calendar.DAY_OF_WEEK) != dia + 1
                    || c.getTimeInMillis() <= ahora) {
                c.add(Calendar.DAY_OF_YEAR, 1);
            }

            alarmas.setRepeating(
                    AlarmManager.RTC_WAKEUP,
                    c.getTimeInMillis(),
                    SEMANA_MS,
                    pendiente(dia));
            programadas++;
        }

        JSObject out = new JSObject();
        out.put("ok", true);
        out.put("programadas", programadas);
        call.resolve(out);
    }

    /** Cancela todas las alarmas del recordatorio. */
    @PluginMethod
    public void cancelar(PluginCall call) {
        cancelarTodas();
        Recordatorio.cancel(getContext());
        call.resolve(new JSObject());
    }

    /**
     * Pide el permiso de avisos (Android 13+). Si ya se concedió o el
     * sistema no lo exige, resuelve sin más.
     */
    @PluginMethod
    public void pedirPermiso(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33
                && getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED
                && getActivity() != null) {
            getActivity().requestPermissions(
                    new String[]{Manifest.permission.POST_NOTIFICATIONS}, 4211);
        }
        JSObject out = new JSObject();
        out.put("concedido", estaConcedido());
        call.resolve(out);
    }

    /** true si los avisos se pueden mostrar. */
    @PluginMethod
    public void tienePermiso(PluginCall call) {
        JSObject out = new JSObject();
        out.put("concedido", estaConcedido());
        call.resolve(out);
    }

    private boolean estaConcedido() {
        return Build.VERSION.SDK_INT < 33
                || getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        == PackageManager.PERMISSION_GRANTED;
    }

    private void cancelarTodas() {
        AlarmManager alarmas = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        if (alarmas == null) return;
        for (int dia = 0; dia < 7; dia++) {
            alarmas.cancel(pendiente(dia));
        }
    }

    private PendingIntent pendiente(int dia) {
        Intent intent = new Intent(getContext(), RecordatorioReceiver.class);
        return PendingIntent.getBroadcast(
                getContext(),
                CODIGO_BASE + dia,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
