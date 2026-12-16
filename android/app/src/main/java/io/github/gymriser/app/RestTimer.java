package io.github.gymriser.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

/**
 * Aviso de fin de descanso (temporizador) en la bandeja del sistema.
 *
 * El plazo lo programa RestTimerPlugin con un Handler; aquí solo se pinta
 * el aviso con sonido y vibración. Al tocarlo se abre la app.
 */
final class RestTimer {

    private static final String CHANNEL_ID = "timer";
    private static final int NOTIFICATION_ID = 8;

    private RestTimer() {
    }

    static void show(Context context, String title, String text) {
        if (Build.VERSION.SDK_INT >= 33
                && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            return;
        }

        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) {
            return;
        }

        NotificationChannel canal = new NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.timer_channel),
                NotificationManager.IMPORTANCE_DEFAULT);
        canal.enableVibration(true);
        canal.setVibrationPattern(new long[]{0, 350, 200, 350});
        manager.createNotificationChannel(canal);

        Intent intent = new Intent(context, MainActivity.class);
        PendingIntent content = PendingIntent.getActivity(
                context,
                1,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        try {
            NotificationManagerCompat.from(context).notify(
                    NOTIFICATION_ID,
                    new NotificationCompat.Builder(context, CHANNEL_ID)
                            .setSmallIcon(R.drawable.ic_stat_update)
                            .setContentTitle(title)
                            .setContentText(text)
                            .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
                            .setAutoCancel(true)
                            .setDefaults(NotificationCompat.DEFAULT_SOUND)
                            .setContentIntent(content)
                            .build());
        } catch (SecurityException ignored) {
            // Sin permiso de avisos no se muestra; el temporizador sigue
            // corriendo en pantalla con la app abierta.
        }
    }

    static void cancel(Context context) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager != null) {
            manager.cancel(NOTIFICATION_ID);
        }
    }
}
