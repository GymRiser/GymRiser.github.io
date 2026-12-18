# Activador de códigos del menú de entrenador

El menú de entrenador de GymRiser (2.0) está cerrado con un código.
Canjear un código es lo único de la app que necesita red: el código se
comprueba **en línea**, se guarda que ya se usó y, a partir de ahí,
todas las funciones del entrenador (clientes, progreso, rutinas por
cliente y membresías) funcionan **sin conexión**, con los datos en el
dispositivo.

Cada código sirve **una sola vez**. Ese control no puede vivir en el
dispositivo (cualquiera podría saltárselo), así que necesita este
servicio, que es lo único de GymRiser que no está dentro del sitio
estático.

## Contrato del servicio

```
POST <url>
Content-Type: application/json

{ "codigo": "XXXX-XXXX", "equipo": "<identificador del dispositivo>" }
```

Respuesta (siempre JSON):

```json
{ "ok": true }
{ "ok": false, "motivo": "formato" | "invalido" | "usado" }
```

La URL y las cabeceras opcionales se ponen en `src/data/activador.ts`.

## Opción A: Cloudflare Workers + D1 (recomendada)

Coste: gratuito en el plan gratis. Sin CLI obligatoria para el día a
día (los códigos se añaden desde el panel web).

1. Cuenta gratuita en Cloudflare y `npm i -D wrangler` en este repo.
2. Crear la base de datos:
   `npx wrangler d1 create gymriser-codigos`
   y copiar el `database_id` que devuelve en `backend/wrangler.toml`.
3. Crear las tablas:
   `npx wrangler d1 execute gymriser-codigos --file=backend/schema.sql`
4. Desplegar:
   `npx wrangler deploy`
   y anotar la URL que imprime (algo como
   `https://gymriser-activador.<cuenta>.workers.dev`).
5. Añadir códigos desde el panel de D1 (SQL) o con
   `npx wrangler d1 execute gymriser-codigos --command "INSERT INTO codigos (codigo) VALUES ('MI-CODIGO-2026')"`.
6. Poner la URL en `src/data/activador.ts`:
   `url: "https://gymriser-activador.<cuenta>.workers.dev/canjear"`.

## Opción B: Supabase

Coste: gratuito en el plan gratis. Todo con pegar un SQL, sin CLI.

1. Cuenta gratuita en Supabase y un proyecto nuevo.
2. Pegar `backend/supabase.sql` entero en el SQL Editor y ejecutarlo.
3. Copiar la *Project URL* y la *anon key* (Settings → API).
4. Ponerlas en `src/data/activador.ts`:

   ```ts
   export const ACTIVADOR = {
     url: "https://<ref>.supabase.co/rest/v1/rpc/canjear",
     cabeceras: {
       apikey: "<anon key>",
       Authorization: "Bearer <anon key>",
     },
   };
   ```

5. Añadir codes desde el SQL Editor:
   `insert into public.codigos (codigo) values ('MI-CODIGO-2026');`

La anon key de Supabase está pensada para ir en el cliente: quien la
use solo podrá ejecutar `canjear`, que no devuelve los códigos sin
canjear ni permite leer ni borrar nada.

## Probar sin desplegar nada

```bash
node backend/local.mjs
```

Arranca en `http://localhost:8787/canjear` con los códigos de
`backend/codigos.json` (de fábrica hay uno de ejemplo,
`PRUEBA-2026`). **Cambia ese código antes de publicar**: mientras
aparezca en `codigos.json`, cualquiera que lo lea podría activar el
menú. En desarrollo `entrenador.ts` usa esa URL solo cuando
`import.meta.env.DEV` es verdadero, así que en producción no queda
referencia alguna a localhost.

## Cómo va el flujo

1. El entrenador abre Perfil → Entrenador y escribe el código.
2. La app manda el código al servicio; si es válido y nadie lo usó, el
   servicio lo marca como canjeado y contesta `ok`.
3. El dispositivo guarda que está activado (clave `gymriser:entrenador`,
   así que viaja en la copia de seguridad) y ya no vuelve a pedir red.

Si se borran los datos de la app o se instala en otro dispositivo, hace
falta un código nuevo: eso es justamente lo de «una sola vez».

## Notas

- El servicio solo comprueba códigos; no guarda ningún dato de los
  clientes. Todo lo del entrenador se queda en el dispositivo.
- Los orígenes permitidos están en `backend/worker.js`
  (`gymriser.github.io` y `localhost`); amplíalos si publicas el sitio
  en otro dominio.
- Para anular un código: en D1, `UPDATE codigos SET activo = 0 WHERE
  codigo = '...';` en Supabase, `update public.codigos set activo =
  false where codigo = '...';`
