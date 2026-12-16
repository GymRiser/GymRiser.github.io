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
 * Aviso de nueva versión en la bandeja del sistema.
 *
 * Al tocarlo se reutiliza la actividad (launchMode=singleTask) con la acción
 * ACTION_OPEN; MainActivity la recoge en onNewIntent y lanza el panel de
 * actualización con el botón de descarga listo.
 */
final class VersionNotification {

    static final String ACTION_OPEN = "io.github.gymriser.app.OPEN_UPDATE";

    private static final String CHANNEL_ID = "updates";
    private static final int NOTIFICATION_ID = 7;

    private VersionNotification() {
    }

    static void show(Context context, String title, String text) {
        // Android 13+ exige el permiso en tiempo de ejecución; sin él no se
        // avisa (Ajustes sigue mostrando la actualización).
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
                context.getString(R.string.notif_channel),
                NotificationManager.IMPORTANCE_DEFAULT));

        Intent intent = new Intent(context, MainActivity.class).setAction(ACTION_OPEN);
        PendingIntent content = PendingIntent.getActivity(
                context,
                0,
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
                            .setContentIntent(content)
                            .build());
        } catch (SecurityException ignored) {
            // Sin permiso no se avisa: la comprobación de Ajustes sigue igual.
        }
    }
}
