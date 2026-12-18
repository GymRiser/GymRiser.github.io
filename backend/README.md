# Activación del menú de entrenador (claves por dispositivo)

El menú de entrenador de GymRiser (2.0) se abre con una **clave de
activación atada al dispositivo**. Todo se comprueba **en el propio
móvil, sin conexión**: la app lleva incrustada una clave pública
(Ed25519) y la clave que recibe el cliente está firmada con la clave
privada que solo tú tienes. Una clave firmada para el ID de un móvil
concreto **no sirve en ningún otro** compartirla es inútil— y sin la
clave privada no puede fabricarse ninguna.

## Flujo paso a paso

1. El cliente abre la app: **Perfil → Entrenador**. Aparece su
   **ID de dispositivo** y un botón «Copiar ID».
2. El cliente te manda ese ID (WhatsApp, p. ej.).
3. En tu ordenador:

   ```bash
   node backend/crear-clave.mjs <id-del-dispositivo>
   ```

   Imprime la clave (una línea larga de letras y números).
4. Se la devuelves al cliente, que la **pega** en la app y pulsa
   «Activar». Ya está: funciona sin internet desde ese momento y la
   clave no le serviría a nadie más.

## Primera vez: generar el par de claves

```bash
node backend/crear-par.mjs
```

Crea `backend/privada.pem` (está en `.gitignore`: **nunca la subas a
ningún sitio**) y muestra la clave pública, que va en
`src/data/activador.ts` (`CLAVE_PUBLICA`). Esa sola se publica: con
ella solo se pueden comprobar claves, no crearlas.

**Guarda una copia de `backend/privada.pem` en un sitio seguro** fuera
del ordenador (gestor de contraseñas, USB). Si la pierdes, genera un
par nuevo con el mismo comando: los móviles ya activados siguen
activados, pero para nuevos clientes hará falta el par nuevo.

## Qué protege cada cosa

- **Compartir la clave**: no sirve. Cada clave está firmada para un ID.
- **Adivinar claves**: inviable (firma Ed25519 de 64 bytes).
- **Fabricar claves con la app desmontada**: imposible, la app solo
  lleva la clave pública. Fabricarlas exige `backend/privada.pem`.
- **Si el cliente borra los datos de la app** (o la reinstala): el ID
  cambia y hace falta una clave nueva. Eso es justamente lo que hace
  que cada clave sea de un solo uso efectivo; si el cliente restaura
  una copia de seguridad de la app, el ID se conserva y la clave
  antigua sigue valiendo.

## Archivos

| Archivo | Para qué |
|---|---|
| `crear-par.mjs` | Genera la clave privada + pública (una vez) |
| `crear-clave.mjs` | Firma la clave de un dispositivo concreto |
| `privada.pem` | Tu clave privada (no se sube nunca) |
| `publica.pem` | Copia de la pública en PEM (referencia) |

## Anexo: servicio online opcional (no hace falta)

`worker.js` + `schema.sql` + `wrangler.toml` (Cloudflare Workers con
D1) y `supabase.sql` (Supabase) son la implementación de reserva de un
servicio de códigos canjeables **en línea**, con uso único global
controlado por la base de datos. La activación actual no los usa: solo
interesaría si algún día se quiere añadir una comprobación adicional
cuando haya conexión. La configuración de Supabase que ya existe se
guarda en `src/data/activador.ts` (`ACTIVADOR`), sin usar.
