# Instalar Nova (una sola vez, desde el PC)
1. En GitHub crea un repositorio llamado `nova`.
2. Sube el contenido de esta carpeta, incluida `.github` (Add file → Upload files, arrastrando todo).
3. Pestaña Actions → build → Run workflow.
4. Cuando termine, descarga el `.exe` y el `.apk` desde Releases.
5. Abre Nova → Ajustes y pega tu token clásico de GitHub (permisos `repo` y `workflow`) y al menos una clave de Gemini, Groq u OpenRouter.

Las claves se guardan solo en cada dispositivo. El historial se sincroniza en el repo privado `nova-state`.
No publiques Nova en GitHub Pages: otras webs de tu cuenta compartirían su almacenamiento.
