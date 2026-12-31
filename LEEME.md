# Instalar Nova (una sola vez, desde el PC)

1. En GitHub crea un repositorio llamado `nova`.
2. Sube el contenido de esta carpeta, incluida `.github` (Add file → Upload files, arrastrando todo).
3. Pestaña Actions → build → Run workflow.
4. Cuando termine, descarga el `.exe` y el `.apk` desde Releases.
5. Abre Nova → Ajustes y pega tu token clásico de GitHub (permisos `repo` y `workflow`) y al menos una clave de Gemini, Groq u OpenRouter.

Las claves se guardan solo en cada dispositivo. El historial se sincroniza en el repo privado `nova-state`.
No publiques Nova en GitHub Pages: otras webs de tu cuenta compartirían su almacenamiento.

## Inicio con Google

Nova usa el flujo de dispositivo de Google para guardar claves, tema e historial en tu Drive privado (carpeta `appDataFolder`). Para activarlo:

1. Ve a [console.cloud.google.com](https://console.cloud.google.com) y crea un proyecto.
2. Habilita la Google Drive API.
3. Configura la pantalla de consentimiento OAuth (Externa → En producción).
4. Crea credenciales OAuth del tipo "Aplicación de TV y entradas limitadas".
5. Guarda los valores en los secretos de GitHub:

   ```bash
   gh secret set GOOGLE_CLIENT_ID
   gh secret set GOOGLE_CLIENT_SECRET
   ```

6. Lanza el workflow y espera a que termine.

### Riesgo de seguridad

El workflow embute `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` en `www/config.js`, que viaja dentro del `.exe` y el `.apk` públicos. Cualquiera puede extraer el secreto del binario. Para mayor seguridad, pide a cada usuario que ingrese sus propias credenciales desde la app (formulario "Configurar Google") en lugar de embutirlas en el binario.

## Probar en tu dispositivo

- **PC (Windows):** descarga el `.exe`, instálalo y ábrelo.
- **Android:** descarga el `.apk`, permite "orígenes desconocidos" e instálalo.

### Probar inicio con Google

1. En la app pulsa "🔵 Entrar con Google".
2. Escribe el código que aparece en [g.co/device](https://g.co/device) desde tu navegador y acepta.
3. Eso cargará tus claves, tema e historial desde Drive.
4. En un segundo dispositivo, instala Nova, entra con la misma cuenta de Google y verás lo mismo.
5. Para cerrar sesión: menú de Google → "Cerrar sesión". Para renovar, vuelve a entrar.

## Estructura del código

- `www/index.html`: base de la app (HTML, CSS y JS sin framework).
- `www/modules/`: módulos ordenados (sincronización, IA, interfaz, voz, documentos, app).
- `www/icon.svg`: icono propio de Nova (pingüino negro y amarillo).
- `.github/workflows/build.yml`: compila `.exe` (Electron) y `.apk` (Capacitor) y publica en Releases.
- `tests/test-nova.mjs` y `tests/test-web.mjs`: pruebas automáticas con Playwright.

## Versión

Última versión publicada: v14 (release en GitHub).
