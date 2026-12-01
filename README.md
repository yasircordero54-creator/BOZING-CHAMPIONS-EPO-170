# BOXING CHAMPIONS EPO 170 — primera versión

Este paquete contiene el primer prototipo web 3D adaptable a Android.

## Qué incluye
- Pantalla de entrada con apodo local.
- Pantalla de selección de boxeador y colores de vestimenta.
- Menú principal.
- Selector de 100 niveles con desbloqueo progresivo.
- Arena 3D sencilla y combate arcade con botones táctiles.
- Guardado local del nombre, personaje, niveles y victorias mediante `localStorage`.
- Pantallas preparadas para Google y multijugador online.

## Qué todavía NO está conectado
- **Google real:** necesita crear un proyecto Firebase, habilitar Google Authentication y agregar la configuración web.
- **Multijugador real:** necesita Firebase/servidor, salas, sincronización de estado, emparejamiento y reglas de seguridad.
- **APK:** este paquete es el código inicial web/PWA, todavía no es un APK firmado ni instalable como aplicación nativa.

## Cómo probarlo
1. Sube el contenido de esta carpeta a un repositorio GitHub.
2. Activa GitHub Pages desde `Settings > Pages`, rama `main`, carpeta `/root`.
3. Abre la URL HTTPS en Chrome Android.
4. Para probar localmente, sirve la carpeta con un servidor web; los módulos 3D usan Three.js desde CDN y requieren conexión a Internet.

## Próxima fase recomendada
1. Crear proyecto Firebase y configurar Google Authentication.
2. Añadir Firestore para sincronizar perfiles y progreso entre dispositivos.
3. Añadir salas multijugador en tiempo real con validación del servidor.
4. Empaquetar la PWA como APK con una herramienta compatible (por ejemplo, PWABuilder), sin Android Studio, y probarla en el teléfono.

## Nota
El combate es una simulación arcade ficticia y no representa técnicas reales de boxeo.
