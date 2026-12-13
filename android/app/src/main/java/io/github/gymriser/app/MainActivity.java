package io.github.gymriser.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Debe registrarse antes de super.onCreate(): el puente de Capacitor
        // crea los plugins al arrancar y Updater actualiza la app desde
        // Ajustes (descarga el APK del último release y lo instala).
        registerPlugin(UpdaterPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
