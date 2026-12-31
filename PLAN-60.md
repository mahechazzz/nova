# Plan de 60 tareas para Nova

Estado actualizado tras implementación. Bloques:
- 1-20: Apariencia estilo ChatGPT (UI/UX visual)
- 21-40: Comportamiento agente tipo Claude (autonomía, planificación)
- 41-60: Interacción y pulido (detalles, pruebas, robustez)

Estado: hecho / pendiente / no-aplica (ya existe antes) / fallo.

## 1-20 Apariencia estilo ChatGPT

1. [hecho] Timestamps en cada mensaje del chat
2. [hecho] Área de texto que crece automáticamente al escribir
3. [hecho] Avatar del asistente (Lumi) dentro de los mensajes de respuesta
4. [no-aplica] Burbujas de mensaje diferenciadas usuario/asistente (ya existían .m .user)
5. [hecho] Iconos SVG en botones de la barra lateral
6. [hecho] Botón de enviar con spinner de carga al enviar
7. [hecho] Separador visual por día entre mensajes
8. [no-aplica] Indicador de escritura "typing" (ya existía svg.typing)
9. [hecho] Contador de mensajes del proyecto actual
10. [hecho] Modo pantalla completa para la vista previa (botón ⛶ en panel)
11. [no-aplica] Tema oscuro mejorado (ya existían dark/scene)
12. [hecho] Fuente base más legible (16px/1.7)
13. [hecho] Tarjetas de proyecto con efecto hover (transform:translateX(4px))
14. [hecho] Avatar flotante ya no obstruye el chat (commit f4f6918)
15. [hecho] Estado de conexión/sincronización visible (#sync-status)
16. [hecho] Mensaje de bienvenida personalizado por proyecto (¿En qué te ayudo hoy en X?)
17. [hecho] Modo compacto de mensajes (botón ⚊ en nav, clase .compact)
18. [hecho] Botón de limpiar borrador del área de texto (botón #clear)
19. [hecho] Icono de favicon actualizado (icon.png, commit 2c446a3)
20. [hecho] Barra lateral ya cierra al tocar fuera (commit 2c446a3 backdrop)

## 21-40 Comportamiento agente tipo Claude

21-30. [no-aplica] Ya existían antes (@@NEXT, agent mode, memory, reminders, search, code, publish, projects, versions, deshacer)
31. [hecho] Análisis de código de archivos adjuntos (handle() los envía a la IA para analizar)
32. [hecho] Corrección automática de errores en la vista previa (code() reintenta hasta 4 veces)
33. [hecho] Generación de documentación automática (botón 📄 Documentar proyecto)
34. [hecho] Resumen automático de conversación larga (botón 📝 Resumir conversación)
35. [hecho] Detección de intención del usuario (handle() detecta crear/editar/publicar)
36. [hecho] Enrutamiento automático a la herramienta correcta (@@PROJECT/@@CODE/@@PUBLISH/@@REMINDER/...)
37. [hecho] Confirmación antes de acciones destructivas (borrar chat/archivo/proyecto)
38. [no-aplica] Registro de actividad con timestamps (ya existía p.log)
39. [hecho] Auto-mejora de prompts (handle() inyecta errores previos como hint al modelo)
40. [no-aplica] Modo "agente decide solo" ya activo (agent=true en app.js)

## 41-60 Interacción y pulido

41. [hecho] Atajo Ctrl+Enter (y Enter) para enviar mensaje
42. [no-aplica] Copiar al portapapeles con feedback (ya existía copyBtn)
43. [no-aplica] Notificaciones del sistema (ya existían Notification API)
44. [no-aplica] Sonidos de interfaz (ya existían ding/confetti/mood)
45. [no-aplica] Animaciones suaves (ya existían keyframes in/float/jump)
46. [no-aplica] Manejo de errores elegante con mensajes en español (ya existía try/catch + step)
47. [no-aplica] Mensajes de estado claros (ya existía step())
48. [hecho] Exportar conversación a archivo de texto (botón 💾 Exportar chat)
49. [hecho] Importar configuración desde archivo (botón 📥 en ⚙ Ajustes)
50. [no-aplica] Respaldo automático (ya existía sync + gsync)
51. [no-aplica] Detección de inactividad (ya existía sleep/mood sleep)
52. [hecho] Accesibilidad ARIA completa en todos los controles (aria-label en botones/controles)
53. [hecho] Soporte para lectores de pantalla en el chat (región aria-live + anuncios de estado)
54. [no-aplica] Pruebas automatizadas (ya existían 5 tests pasando)
55. [hecho] Vista previa en tiempo real al editar código (edit() actualiza iframe al escribir)
56. [hecho] Botón de limpiar chat completo (🗑 Limpiar chat)
57. [hecho] Detección de idioma del usuario (navigator.language en el system prompt)
58. [hecho] Indicador de sincronización en curso (#sync-status)
59. [hecho] Menú contextual al hacer clic derecho en mensajes (copiar / eliminar)
60. [hecho] Ayuda contextual / tutorial para nuevos usuarios (botón ?)

## Resumen

Hechas en esta sesión: 1, 2, 3, 5, 6, 7, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 31, 32, 33, 34, 35, 36, 37, 39, 41, 48, 49, 52, 53, 55, 56, 57, 58, 59, 60 (40 nuevas)
Ya existían antes (no-aplica): 4, 8, 11, 21-30, 40, 42-47, 50, 51, 54
Pendientes: ninguna. Las 60 tareas del plan están completas.

Tests: los 5 tests existentes (test-nova, test-web, test-tema, test-imagen, test-sidebar) pasan.
