package io.github.gymriser.app;

import android.os.Handler;
import android.os.Looper;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Temporizador de descanso.
 *
 * La cuenta atrás la lleva la página (funciona igual en la web y en la
 * PWA); aquí solo se programa el aviso del sistema para cuando termine,
 * de forma que salga aunque la app esté en segundo plano. Si el proceso
 * muere, el aviso se pierde: la cuenta atrás de la página sigue siendo
 * la que manda.
 */
@CapacitorPlugin(name = "RestTimer")
public class RestTimerPlugin extends Plugin {

    private static final Handler HANDLER = new Handler(Looper.getMainLooper());
    private static Runnable pendiente;

    /** Programa el aviso tras `segundos`. Sustituye al anterior. */
    @PluginMethod
    public void programar(PluginCall call) {
        Double segundos = call.getDouble("segundos");
        String titulo = call.getString("titulo");
        String cuerpo = call.getString("cuerpo");
        if (titulo == null || titulo.isEmpty()) titulo = "Descanso terminado";
        if (cuerpo == null) cuerpo = "";
        double s = segundos == null ? 60 : segundos;
        if (s < 1) s = 1;

        cancelarInterno();

        final String t = titulo;
        final String c = cuerpo;
        pendiente = () -> {
            pendiente = null;
            RestTimer.show(getContext(), t, c);
        };
        HANDLER.postDelayed(pendiente, (long) (s * 1000));

        JSObject out = new JSObject();
        out.put("ok", true);
        call.resolve(out);
    }

    /** Cancela el aviso pendiente (y lo borra de la bandeja). */
    @PluginMethod
    public void cancelar(PluginCall call) {
        cancelarInterno();
        RestTimer.cancel(getContext());
        call.resolve(new JSObject());
    }

    private static void cancelarInterno() {
        if (pendiente != null) {
            HANDLER.removeCallbacks(pendiente);
            pendiente = null;
        }
    }
}
