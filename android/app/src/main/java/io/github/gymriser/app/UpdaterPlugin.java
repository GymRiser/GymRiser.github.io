package io.github.gymriser.app;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.content.ContextCompat;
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
import java.util.Locale;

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

    /** Preferencias de la app: aviso de versión y panel pendiente. */
    static final String PREFS = "gymriser";
    /** true mientras falte abrir el panel tras tocar la notificación. */
    static final String PREF_PENDIENTE = "panel_pendiente";
    /** Ruta pendiente de abrir cuando llega un enlace externo (App Links). */
    static final String PREF_ENLACE = "enlace_pendiente";
    private static final String PREF_AVISO_PEDIDO = "aviso_pedido";
    private static final String PREF_AVISO_VERSION = "aviso_version";
    private static final String PREF_ULTIMA = "ultima_comprobacion";
    private static final long INTERVALO = 30 * 60 * 1000L;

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

                // Si el release es más nuevo que lo instalado, se avisa en la
                // bandeja del sistema (además del texto en Ajustes).
                avisar(release);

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
     * Comprobación automática al abrir la app: consulta el último release y
     * muestra el aviso si hay uno más nuevo que el instalado, sin pasar por
     * Ajustes. Como mucho una vez cada 30 minutos para no gastar batería
     * ni agotar la API de GitHub.
     */
    @PluginMethod
    public void comprobarAlAbrir(PluginCall call) {
        // El permiso de notificaciones se pide ya al arrancar (una sola
        // vez): así el diálogo del sistema no aparece segundos después,
        // mientras el usuario está leyendo o seleccionando texto, y se
        // asocia claramente a la apertura de la app.
        pedirPermisoAviso();

        SharedPreferences prefs = prefs();
        long ahora = System.currentTimeMillis();
        if (ahora - prefs.getLong(PREF_ULTIMA, 0) < INTERVALO) {
            call.resolve(new JSObject());
            return;
        }
        prefs.edit().putLong(PREF_ULTIMA, ahora).apply();

        new Thread(() -> {
            HttpURLConnection con = null;
            try {
                con = open(API_LATEST, true);
                avisar(new JSONObject(readAll(con)));
            } catch (Exception ignored) {
                // Sin red no hay aviso: Ajustes permite reintentar cuando
                // quiera, así que esto no se considera un error.
            } finally {
                if (con != null) con.disconnect();
            }
            call.resolve(new JSObject());
        }, "gymriser-open").start();
    }

    /**
     * Devuelve lo que la app debe abrir al arrancar: `url` si el usuario
     * tocó un enlace de la web (App Links) o `pending` si tocó la
     * notificación de nueva versión sin que el panel llegara a abrirse
     * (app recién lanzada: el aviso llega antes de que exista la página
     * que escucha el evento). Todo se limpia al leerlo.
     */
    @PluginMethod
    public void consumeOpen(PluginCall call) {
        SharedPreferences prefs = prefs();
        boolean pendiente = prefs.getBoolean(PREF_PENDIENTE, false);
        String enlace = prefs.getString(PREF_ENLACE, "");
        if (pendiente || !enlace.isEmpty()) {
            prefs.edit()
                    .putBoolean(PREF_PENDIENTE, false)
                    .putString(PREF_ENLACE, "")
                    .apply();
        }
        JSObject out = new JSObject();
        out.put("pending", pendiente || !enlace.isEmpty());
        out.put("url", enlace);
        call.resolve(out);
    }

    /**
     * Fecha de instalación de la app (AAAA-MM-DD en la hora local del
     * teléfono) para la campanita de anuncios: solo se muestran los
     * avisos publicados desde ese día y el de bienvenida aparece solo
     * en una instalación reciente. Una actualización no cambia esta
     * fecha, así que no hace pasar una actualización por instalación
     * nueva; sin este dato el JS usa el registro local de la página.
     */
    @PluginMethod
    public void getInstallDate(PluginCall call) {
        JSObject out = new JSObject();
        try {
            long ts = getContext().getPackageManager()
                    .getPackageInfo(getContext().getPackageName(), 0)
                    .firstInstallTime;
            out.put("ts", ts);
            out.put("date", new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US)
                    .format(new java.util.Date(ts)));
        } catch (Exception ignored) {
            // Sin dato el JS se apoya en su propio registro local.
        }
        call.resolve(out);
    }

    /** Muestra el aviso de nueva versión si el release supera lo instalado. */
    private void avisar(JSONObject release) {
        try {
            String tag = release.optString("tag_name", "");
            String instalado = versionInstalado();
            if (tag.isEmpty() || instalado.isEmpty() || !masNueva(tag, instalado)) return;

            // Si faltaba el permiso ya se pidió al abrir (pedirPermisoAviso);
            // con notificaciones desactivadas el aviso simplemente no sale.

            // Cada versión se avisa una sola vez: al reentrar en Ajustes o
            // reabrir la app no debe repetirse el mismo cartel.
            SharedPreferences prefs = prefs();
            if (tag.equals(prefs.getString(PREF_AVISO_VERSION, null))) return;
            prefs.edit().putString(PREF_AVISO_VERSION, tag).apply();

            boolean es = Locale.getDefault().getLanguage().equals("es");
            String titulo = es ? "Nueva versión de GymRiser" : "New GymRiser version";
            String texto = (es ? "Nueva versión disponible: " : "A new version is available: ") + tag;
            String contenido = textoContenido();
            if (!contenido.isEmpty()) texto += " · " + contenido;

            mostrarAviso(titulo, texto);
        } catch (Exception ignored) {
            // Un fallo en el aviso nunca debe impedir comprobar la versión.
        }
    }

    /** Publica la notificación desde el hilo principal (la llamada llega de red). */
    private void mostrarAviso(String titulo, String texto) {
        Runnable aviso = () -> VersionNotification.show(getContext(), titulo, texto);
        Activity act = getActivity();
        if (act != null) {
            act.runOnUiThread(aviso);
        } else {
            aviso.run();
        }
    }

    /**
     * Cuenta el contenido nuevo comparando el version.json publicado en la
     * web (el último build, que sale en el mismo push que el release) con el
     * que viaja dentro del APK instalado. Si alguno de los dos falta —los
     * releases antiguos no lo traían— se devuelve vacío y el aviso solo
     * menciona la versión.
     */
    private String textoContenido() {
        try {
            JSONObject publicado = leerJson("https://gymriser.github.io/version.json");
            JSONObject dentro = leerJsonDeApk();
            if (publicado == null || dentro == null) return "";

            String hPub = publicado.optString("content", "");
            String hDentro = dentro.optString("content", "");
            if (hPub.isEmpty() || hDentro.isEmpty() || hPub.equals(hDentro)) return "";

            int ejercicios = publicado.optInt("exercises", 0) - dentro.optInt("exercises", 0);
            int rutinas = publicado.optInt("routines", 0) - dentro.optInt("routines", 0);
            if (ejercicios <= 0 && rutinas <= 0) return "";

            boolean es = Locale.getDefault().getLanguage().equals("es");
            StringBuilder sb = new StringBuilder();
            if (es) {
                if (ejercicios > 0) {
                    sb.append(ejercicios).append(ejercicios == 1 ? " ejercicio" : " ejercicios");
                }
                if (rutinas > 0) {
                    if (sb.length() > 0) sb.append(" y ");
                    sb.append(rutinas).append(rutinas == 1 ? " rutina" : " rutinas");
                }
                if (sb.length() > 0) {
                    sb.append(ejercicios + rutinas == 1 ? " nuevo" : " nuevos");
                }
            } else {
                if (ejercicios > 0) {
                    sb.append(ejercicios)
                      .append(ejercicios == 1 ? " new exercise" : " new exercises");
                }
                if (rutinas > 0) {
                    if (sb.length() > 0) sb.append(" and ");
                    sb.append(rutinas)
                      .append(rutinas == 1 ? " new routine" : " new routines");
                }
            }
            return sb.toString();
        } catch (Exception e) {
            return "";
        }
    }

    private JSONObject leerJson(String url) {
        HttpURLConnection con = null;
        try {
            con = open(url, false);
            return new JSONObject(readAll(con));
        } catch (Exception e) {
            return null;
        } finally {
            if (con != null) con.disconnect();
        }
    }

    private JSONObject leerJsonDeApk() {
        try (InputStream in = getContext().getAssets().open("version.json")) {
            return new JSONObject(leerTodo(in));
        } catch (Exception e) {
            return null;
        }
    }

    /** Versión que muestra la app en Ajustes (la misma que compara el JS). */
    private String versionInstalado() {
        try {
            String v = getContext().getPackageManager()
                    .getPackageInfo(getContext().getPackageName(), 0)
                    .versionName;
            return v == null ? "" : v;
        } catch (Exception e) {
            return "";
        }
    }

    /** ¿`nueva` es una versión más nueva que `instalada`? (1.0.21 > 1.0.9) */
    private static boolean masNueva(String nueva, String instalada) {
        int[] a = numeros(nueva);
        int[] b = numeros(instalada);
        for (int i = 0; i < Math.max(a.length, b.length); i++) {
            int x = i < a.length ? a[i] : 0;
            int y = i < b.length ? b[i] : 0;
            if (x > y) return true;
            if (x < y) return false;
        }
        return false;
    }

    private static int[] numeros(String v) {
        if (v == null) return new int[0];
        String[] partes = v.trim().replaceFirst("^[vV]", "").split("\\.");
        int[] out = new int[partes.length];
        for (int i = 0; i < partes.length; i++) {
            try {
                out[i] = Integer.parseInt(partes[i].trim());
            } catch (NumberFormatException e) {
                out[i] = 0;
            }
        }
        return out;
    }

    /** Android 13+: pide el permiso una sola vez y solo si falta. */
    private void pedirPermisoAviso() {
        if (Build.VERSION.SDK_INT < 33
                || ContextCompat.checkSelfPermission(
                        getContext(), Manifest.permission.POST_NOTIFICATIONS)
                        == PackageManager.PERMISSION_GRANTED) {
            return;
        }
        SharedPreferences prefs = prefs();
        if (prefs.getBoolean(PREF_AVISO_PEDIDO, false)) return;
        prefs.edit().putBoolean(PREF_AVISO_PEDIDO, true).apply();
        Activity act = getActivity();
        if (act != null) {
            act.runOnUiThread(() -> act.requestPermissions(
                    new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1001));
        }
    }

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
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
        return leerTodo(con.getInputStream());
    }

    private String leerTodo(InputStream in) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader rd = new BufferedReader(
                new InputStreamReader(in, StandardCharsets.UTF_8))) {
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
