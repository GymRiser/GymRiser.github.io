package io.github.gymriser.app;

import android.content.ClipData;
import android.content.ClipDescription;
import android.content.ClipboardManager;
import android.content.Context;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Portapapeles para la barra de selección de la app.
 *
 * Leer no lo permite la WebView (necesita permiso del navegador), así
 * que se lee el portapapeles del sistema, que Android solo deja leer
 * mientras la app está en primer plano, que es justo cuando se toca
 * «Pegar». Escribir lo puede hacer la página, pero el método de aquí
 * no depende de los permisos del navegador: es el que usa «Copiar».
 */
@CapacitorPlugin(name = "Portapapeles")
public class PortapapelesPlugin extends Plugin {

    /** Texto del portapapeles. `valor` queda vacío si no hay texto. */
    @PluginMethod
    public void leer(PluginCall call) {
        JSObject out = new JSObject();
        out.put("valor", "");
        try {
            ClipboardManager cm = (ClipboardManager)
                    getContext().getSystemService(Context.CLIPBOARD_SERVICE);
            ClipData clip = cm == null ? null : cm.getPrimaryClip();
            if (clip != null && clip.getItemCount() > 0 && esTexto(clip.getDescription())) {
                CharSequence texto = clip.getItemAt(0).coerceToText(getContext());
                if (texto != null) out.put("valor", texto.toString());
            }
        } catch (SecurityException | IllegalStateException e) {
            // Sin foco (Android 10+) o portapapeles no disponible.
        }
        call.resolve(out);
    }

    /**
     * Pone `texto` en el portapapeles. Si no hay texto no se toca el
     * portapapeles actual: mejor dejar lo anterior que vaciarlo.
     */
    @PluginMethod
    public void escribir(PluginCall call) {
        String texto = call.getString("texto");
        if (texto == null || texto.isEmpty()) {
            call.resolve();
            return;
        }
        try {
            ClipboardManager cm = (ClipboardManager)
                    getContext().getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) {
                cm.setPrimaryClip(ClipData.newPlainText("GymRiser", texto));
            }
            call.resolve();
        } catch (RuntimeException e) {
            call.reject("No se pudo escribir en el portapapeles", e);
        }
    }

    /** Solo se pega texto: una imagen o un archivo no tendrían dónde ir. */
    private static boolean esTexto(ClipDescription descripcion) {
        // ClipDescription no expone getMimeTypes(): se recorre por índice.
        for (int i = 0; i < descripcion.getMimeTypeCount(); i++) {
            String tipo = descripcion.getMimeType(i);
            if (tipo != null && tipo.startsWith("text/")) return true;
        }
        return false;
    }
}
