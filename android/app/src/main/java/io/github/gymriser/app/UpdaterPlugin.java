package io.github.gymriser.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Actualizador de la app GymRiser.
 *
 *   - checkLatest(): consulta el último release del repositorio en GitHub y
 *     devuelve la etiqueta, la fecha y la URL/tamaño del APK.
 *   - downloadAndInstall(): descarga el APK al caché de la app (con eventos
 *     de progreso) y lanza el instalador del sistema.
 *
 * La descarga necesita red; el resto de la app no. El APK se sirve desde el
 * FileProvider declarado en AndroidManifest.xml, cuyo file_paths.xml cubre
 * todo el directorio de caché.
 */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    private static final String API_LATEST =
            "https://api.github.com/repos/GymRiser/GymRiser.github.io/releases/latest";
    private static final String USER_AGENT = "GymRiser-Updater";

    /** Consulta el último release publicado. */
    @PluginMethod
    public void checkLatest(PluginCall call) {
        new Thread(() -> {
            HttpURLConnection con = null;
            try {
                con = open(API_LATEST, true);
                JSONObject release = new JSONObject(readAll(con));

                JSObject out = new JSObject();
                out.put("tag", release.optString("tag_name", ""));
                out.put("name", release.optString("name", ""));
                out.put("publishedAt", release.optString("published_at", ""));

                String apkUrl = null;
                String apkName = null;
                long apkSize = 0;

                JSONArray assets = release.optJSONArray("assets");
                if (assets != null) {
                    for (int i = 0; i < assets.length(); i++) {
                        JSONObject asset = assets.getJSONObject(i);
                        String nombre = asset.optString("name", "");
                        if (!nombre.endsWith(".apk")) continue;
                        // Se prefiere el APK con la versión en el nombre
                        // (gymriser-1.0.21.apk) al alias fijo gymriser.apk.
                        if (apkUrl == null || nombre.startsWith("gymriser-")) {
                            apkUrl = asset.optString("browser_download_url", "");
                            apkName = nombre;
                            apkSize = asset.optLong("size", 0);
                        }
                    }
                }

                if (apkUrl == null || apkUrl.isEmpty()) {
                    call.reject("El último release no contiene un APK", "no_apk");
                    return;
                }

                out.put("apkUrl", apkUrl);
                out.put("apkName", apkName);
                out.put("apkSize", apkSize);
                call.resolve(out);
            } catch (Exception e) {
                call.reject(
                        "No se pudo consultar la última versión: " + e.getMessage(),
                        "network",
                        e
                );
            } finally {
                if (con != null) con.disconnect();
            }
        }, "gymriser-check").start();
    }

    /**
     * Descarga el APK indicado y abre el instalador del sistema.
     * Si falta el permiso de instalación, abre la pantalla de ajustes de
     * Android correspondiente y rechaza con código `needs_permission`.
     */
    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url");
        if (url == null || url.isEmpty()) {
            call.reject("Falta la URL del APK", "bad_request");
            return;
        }

        // Android 8+ (minSdk de la app): instalar apps de esta fuente requiere
        // un permiso explícito que solo se concede desde los ajustes.
        if (!getContext().getPackageManager().canRequestPackageInstalls()) {
            try {
                Intent ajustes = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getContext().getPackageName())
                );
                startActivity(ajustes);
            } catch (Exception ignored) {
                /* sin pantalla de ajustes: el JS mostrará el aviso igualmente */
            }
            JSObject data = new JSObject();
            data.put("needsPermission", true);
            call.reject(
                    "Se requiere permiso para instalar aplicaciones",
                    "needs_permission",
                    data
            );
            return;
        }

        new Thread(() -> {
            HttpURLConnection con = null;
            try {
                File apk = new File(getContext().getCacheDir(), "updates/gymriser.apk");
                File dir = apk.getParentFile();
                if (dir != null && !dir.exists() && !dir.mkdirs()) {
                    throw new IOException("No se pudo crear el directorio de descarga");
                }

                con = open(url, false);
                long total = con.getContentLength();

                try (InputStream in = con.getInputStream();
                     FileOutputStream out = new FileOutputStream(apk)) {
                    byte[] buffer = new byte[64 * 1024];
                    long recibido = 0;
                    int ultimoPct = -1;
                    int n;
                    while ((n = in.read(buffer)) > 0) {
                        out.write(buffer, 0, n);
                        recibido += n;
                        int pct = total > 0 ? (int) (recibido * 100 / total) : -1;
                        if (pct != ultimoPct) {
                            ultimoPct = pct;
                            JSObject p = new JSObject();
                            p.put("percent", pct);
                            p.put("received", recibido);
                            p.put("total", total);
                            notifyListeners("progress", p, false);
                        }
                    }
                } finally {
                    con.disconnect();
                    con = null;
                }

                Uri uri = FileProvider.getUriForFile(
                        getContext(),
                        getContext().getPackageName() + ".fileprovider",
                        apk
                );
                Intent instalador = new Intent(Intent.ACTION_VIEW);
                instalador.setDataAndType(uri, "application/vnd.android.package-archive");
                instalador.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                Activity act = getActivity();
                if (act != null) {
                    act.startActivity(instalador);
                } else {
                    instalador.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(instalador);
                }

                JSObject done = new JSObject();
                done.put("path", apk.getAbsolutePath());
                done.put("size", apk.length());
                call.resolve(done);
            } catch (Exception e) {
                call.reject("La descarga falló: " + e.getMessage(), "download", e);
            } finally {
                if (con != null) con.disconnect();
            }
        }, "gymriser-download").start();
    }

    /**
     * GET con reintentos de redirección: GitHub devuelve 302 hacia su CDN
     * y HttpURLConnection no sigue las redirecciones entre hosts de forma
     * fiable, así que se hacen a mano (máx. 6 saltos).
     */
    private HttpURLConnection open(String url, boolean api) throws IOException {
        int saltos = 0;
        while (true) {
            HttpURLConnection con = (HttpURLConnection) new URL(url).openConnection();
            con.setInstanceFollowRedirects(false);
            con.setConnectTimeout(15000);
            con.setReadTimeout(60000);
            con.setRequestProperty("User-Agent", USER_AGENT);
            if (api) con.setRequestProperty("Accept", "application/vnd.github+json");

            int code = con.getResponseCode();
            if (code >= 300 && code < 400) {
                String loc = con.getHeaderField("Location");
                con.disconnect();
                if (loc == null || ++saltos > 6) {
                    throw new IOException("Redirección no válida (HTTP " + code + ")");
                }
                url = loc;
                continue;
            }
            if (code >= 400) {
                con.disconnect();
                throw new IOException("HTTP " + code);
            }
            return con;
        }
    }

    private String readAll(HttpURLConnection con) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader rd = new BufferedReader(
                new InputStreamReader(con.getInputStream(), StandardCharsets.UTF_8))) {
            char[] buf = new char[8192];
            int n;
            while ((n = rd.read(buf)) > 0) sb.append(buf, 0, n);
        }
        return sb.toString();
    }

    /** Arranca una Intent desde la Activity si la hay; si no, desde el contexto. */
    private void startActivity(Intent intent) {
        Activity act = getActivity();
        if (act != null) {
            act.startActivity(intent);
        } else {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
        }
    }
}
