package io.github.gymriser.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Recibe la alarma del recordatorio de entrenamiento y pinta el aviso.
 * Se registra en AndroidManifest.xml (exported=false: solo lo dispara el
 * sistema).
 */
public class RecordatorioReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null) return;
        Recordatorio.show(context);
    }
}
