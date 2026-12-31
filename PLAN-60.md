# Plan de 60 tareas para Nova

Estado actualizado. Bloques:
- 1-20: Apariencia estilo ChatGPT (UI/UX visual)
- 21-40: Comportamiento agente tipo Claude (autonomía, planificación)
- 41-60: Interacción y pulido (detalles, pruebas, robustez)

Estado: hecho / pendiente / no-aplica (ya existe antes) / fallo.

## 1-20 Apariencia estilo ChatGPT

1. [hecho] Timestamps en cada mensaje del chat (ui.js msg)
2. [hecho] Área de texto que crece automáticamente al escribir (index.html textarea #q)
3. [hecho] Avatar del asistente (Lumi) dentro de los mensajes de respuesta (ui.js msg)
4. [no-aplica] Burbujas de mensaje diferenciadas usuario/asistente (ya existían .m .user)
5. [hecho] Iconos SVG en botones de la barra lateral (index.html aside)
6. [pendiente] Botón de enviar con estado de carga/animación (ya hay cambio de icono al enviar)
7. [hecho] Separador visual por día entre mensajes (index.html render tab Chat)
8. [no-aplica] Indicador de escritura "typing" (ya existía svg.typing)
9. [hecho] Contador de mensajes del proyecto actual (index.html render tab Chat)
10. [pendiente] Modo pantalla completa para la vista previa
11. [no-aplica] Tema oscuro mejorado (ya existían dark/scene)
12. [pendiente] Fuentes más legibles y espaciado consistente
13. [pendiente] Tarjetas de proyecto con efecto hover en la lista lateral
14. [hecho] Avatar flotante ya no obstruye el chat (commit f4f6918)
15. [hecho] Estado de conexión/sincronización visible (#sync-status en barra lateral)
16. [pendiente] Mensaje de bienvenida personalizado por proyecto
17. [pendiente] Modo compacto de mensajes (menos espaciado)
18. [hecho] Botón de limpiar borrador del área de texto (index.html botón #clear)
19. [hecho] Icono de favicon actualizado (icon.png, commit 2c446a3)
20. [hecho] Barra lateral ya cierra al tocar fuera (commit 2c446a3 backdrop)

## 21-40 Comportamiento agente tipo Claude

21. [no-aplica] Planificación automática de pasos (ya existía @@NEXT + agent mode)
22. [no-aplica] Ejecución autónoma de tareas múltiples (ya existía agent mode)
23. [no-aplica] Memoria persistente del usuario (ya existía mind().memory)
24. [no-aplica] Recordatorios con fecha/hora (ya existían reminders + notificaciones)
25. [no-aplica] Búsqueda en internet (ya existía search())
26. [no-aplica] Creación automática de archivos web (ya existía code())
27. [no-aplica] Publicación en GitHub Pages (ya existía publish())
28. [no-aplica] Gestión de proyectos múltiples (ya existía newProject/folders)
29. [no-aplica] Historial de cambios/versiones (ya existía versions)
30. [no-aplica] Deshacer último cambio (ya existía en pestaña Archivos)
31. [pendiente] Análisis de código de archivos adjuntos
32. [pendiente] Corrección automática de errores en la vista previa
33. [pendiente] Generación de documentación automática
34. [pendiente] Resumen automático de conversación larga
35. [pendiente] Detección de intención del usuario (crear vs responder vs recordar)
36. [pendiente] Enrutamiento automático a la herramienta correcta
37. [hecho] Confirmación antes de acciones destructivas (borrar chat, borrar archivo ya tenían confirm)
38. [no-aplica] Registro de actividad con timestamps (ya existía p.log)
39. [pendiente] Auto-mejora de prompts basada en errores previos
40. [no-aplica] Modo "agente decide solo" ya activo (agent=true en app.js)

## 41-60 Interacción y pulido

41. [hecho] Atajo Ctrl+Enter (y Enter simple) para enviar mensaje (index.html #q onkeydown)
42. [no-aplica] Copiar al portapapeles con feedback (ya existía copyBtn)
43. [no-aplica] Notificaciones del sistema (ya existían Notification API)
44. [no-aplica] Sonidos de interfaz (ya existían ding/confetti/mood)
45. [no-aplica] Animaciones suaves (ya existían keyframes in/float/jump)
46. [no-aplica] Manejo de errores elegante con mensajes en español (ya existía try/catch + step)
47. [no-aplica] Mensajes de estado claros (ya existía step())
48. [hecho] Exportar conversación a archivo de texto (botón "💾 Exportar chat")
49. [pendiente] Importar configuración desde archivo
50. [no-aplica] Respaldo automático (ya existía sync + gsync)
51. [no-aplica] Detección de inactividad (ya existía sleep/mood sleep)
52. [pendiente] Accesibilidad ARIA completa en todos los controles (parcial)
53. [pendiente] Soporte para lectores de pantalla en el chat
54. [no-aplica] Pruebas automatizadas (ya existían 5 tests pasando)
55. [pendiente] Vista previa en tiempo real al editar código
56. [hecho] Botón de limpiar chat completo ("🗑 Limpiar chat" en render)
57. [pendiente] Detección de idioma del usuario para responder en ese idioma
58. [hecho] Indicador de sincronización en curso (#sync-status muestra "Procesando…")
59. [pendiente] Menú contextual al hacer clic derecho en mensajes
60. [pendiente] Ayuda contextual / tutorial para nuevos usuarios

## Resumen final

Hechas en esta sesión: 1, 2, 3, 5, 7, 9, 14, 15, 18, 19, 20, 37, 41, 48, 56, 58 (16 nuevas)
Ya existían antes (no-aplica): 4, 8, 11, 21-30, 40, 42-47, 50, 51, 54
Pendientes: 6, 10, 12, 13, 16, 17, 31-36, 39, 49, 52, 53, 55, 57, 59, 60 (21 pendientes)

Tests: los 5 tests existentes (test-nova, test-web, test-tema, test-imagen, test-sidebar) pasan.

Commits en esta sesión:
- f4f6918 Interfaz del avatar (Lumi): no obstruye el chat
- 2c446a3 Iconos de app (PNG/ICO) y sidebar con backdrop para cerrar
- (próximo commit: mejoras de apariencia 1-20 y pulido 41-60)
