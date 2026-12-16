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
 * Aviso del recordatorio de entrenamiento en la bandeja del sistema.
 *
 * La hora la programa RecordatorioPlugin con AlarmManager, de forma que
 * salga aunque la app esté cerrada. Al tocarlo se abre la app.
 */
final class Recordatorio {

    private static final String CHANNEL_ID = "recordatorio";
    private static final int NOTIFICATION_ID = 9;

    private Recordatorio() {
    }

    static void show(Context context) {
        if (Build.VERSION.SDK_INT >= 33
                && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            return;
        }

        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) {
            return;
        }
        manager.createNotificationChannel(new NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.recordatorio_channel),
                NotificationManager.IMPORTANCE_DEFAULT));

        Intent intent = new Intent(context, MainActivity.class);
        PendingIntent content = PendingIntent.getActivity(
                context,
                2,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        try {
            NotificationManagerCompat.from(context).notify(
                    NOTIFICATION_ID,
                    new NotificationCompat.Builder(context, CHANNEL_ID)
                            .setSmallIcon(R.drawable.ic_stat_update)
                            .setContentTitle(context.getString(R.string.recordatorio_titulo))
                            .setContentText(context.getString(R.string.recordatorio_cuerpo))
                            .setStyle(new NotificationCompat.BigTextStyle()
                                    .bigText(context.getString(R.string.recordatorio_cuerpo)))
                            .setAutoCancel(true)
                            .setDefaults(NotificationCompat.DEFAULT_SOUND)
                            .setContentIntent(content)
                            .build());
        } catch (SecurityException ignored) {
            // Sin permiso de avisos no se muestra: la hora sigue programada
            // y el próximo recordatorio saldrá si se concede el permiso.
        }
    }

    /** Quita el aviso de la bandeja (si estaba visible). */
    static void cancel(Context context) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager != null) {
            manager.cancel(NOTIFICATION_ID);
        }
    }
}
