# MiniChat — Trabajo Final Integrador React JS

Clon de chat **simulado**, sin comunicación real entre usuarios, desarrollado con React, CSS nativo, Firebase Authentication, Firestore y react-hot-toast.

## Requisitos
Node.js moderno y un proyecto Firebase propio.

## Instalación
```bash
npm install
cp .env.example .env
npm run dev
```
En Windows, también podés copiar `.env.example` y renombrarlo `.env` manualmente.

## Configuración Firebase
1. Creá un proyecto en https://console.firebase.google.com/.
2. En **Configuración del proyecto > Tus apps**, registrá una app web y copiá `apiKey`, `authDomain`, `projectId` y `appId` al archivo `.env`.
3. En **Authentication > Sign-in method**, habilitá **Google** y seleccioná un correo de soporte.
4. En **Authentication > Settings > Authorized domains**, verificá `localhost` para pruebas y agregá el dominio de tu despliegue (por ejemplo Vercel). Si `localhost` no figura, agregalo.
5. En **Firestore Database**, creá la base de datos y elegí una región.
6. En **Firestore Database > Rules**, reemplazá las reglas por el contenido de `firestore.rules` y publicalas.
7. Detené y reiniciá `npm run dev` si modificaste `.env`.

**Seguridad:** el archivo `.env` sirve para configurar la app, no protege secretos de servidor. Las claves web de Firebase son identificadores públicos: la protección real está en Authentication y en las reglas de Firestore. No uses reglas abiertas de prueba en producción.

## Funciones
- Login con cuenta Google y cierre de sesión.
- Crear chats con nombre, avatar con inicial y estado.
- Seleccionar chats; cada uno tiene su propio historial persistente.
- Enviar mensajes y recibir respuestas simuladas (1,2 s).
- Buscar chats y animación de mensajes.
- Notificaciones con react-hot-toast.
- Interfaz de dos paneles, adaptable a pantallas pequeñas.

## Estructura
- `src/firebase/config.js`: conexión a Authentication y Firestore (como el Módulo 3).
- `src/App.jsx`: hooks, estado principal y funciones para Firestore.
- `src/components/ChatHarbor.jsx`: lista y búsqueda de chats.
- `src/components/TalkSpace.jsx`: conversación y formulario.
- `src/components/EchoBubble.jsx`: burbuja reutilizable mediante props.
- `src/App.css`: estilos CSS nativo.

## Publicación
Subí el repositorio a GitHub, preferentemente con commits por etapas: estructura, componentes, estados, Firebase, autenticación, estilos y README. Desplegá en Vercel o Netlify. Configurá allí las mismas variables `VITE_FIREBASE_*` de `.env` y autorizá el dominio final en Firebase Authentication.

## Observación
Los mensajes se almacenan en un array por chat para mantener la consigna sencilla. Es adecuado para una demostración pequeña; no se recomienda para conversaciones extensas por los límites de tamaño de los documentos Firestore. Las respuestas automáticas son locales y no representan mensajes de otros usuarios.

## Diseño estilo WhatsApp y fondo de pantalla
- El diseño utiliza CSS nativo y colores inspirados en WhatsApp.
- **La elección de imagen se hace exclusivamente desde la aplicación**: iniciá sesión, abrí un chat y hacé clic en **Cambiar fondo** para elegir una foto de tu dispositivo.
- Se muestra el botón **Restablecer** cuando hay un fondo personalizado.
- El fondo seleccionado se aplica a todas las conversaciones del usuario y se conserva después de cerrar sesión o recargar **en ese mismo navegador**.
- Cada cuenta Google tiene su propia preferencia gracias al UID de Firebase Authentication.
- Las imágenes se reducen y guardan localmente en el navegador (`localStorage`), no se suben a Firestore ni a Firebase Storage. Por eso **no se sincronizan entre celulares o computadoras**, y se pueden perder si se borran los datos del navegador.
- El fondo ilustrado incluido en el proyecto funciona como apariencia original antes de que el usuario elija uno.
