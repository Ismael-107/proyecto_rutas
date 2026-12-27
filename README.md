# Proyecto entorno cliente


## Backlog (estado final)

| Funcionalidad | Estado | Observación |
|---------------|--------|-------------|
| Registrarse y guardar cuentas |  Hecho (Hito 2) | Usuarios en `/usuarios`, validación de usuario, email, contraseña, fecha y términos. |
| Ver favoritos | Pendiente | No implementado; queda para el mapa de pantallas. |
| Filtrar rutas por tipo |  Hecho (Hito 3) | Filtro por montañoso, playa, ciudad, campo y pradera en `/rutas-recomendadas`. |
| Detalle de ruta desde la API |  Hecho (Hito 4 Parte 3) | Vista dinámica `/ruta/:id` consumiendo `GET /rutas/:id`. |
| Crear ruta detallada | Hecho (Hito 4 Parte 3) | Formulario `/crear-ruta` con `POST /rutas`, tramos, accesibilidad, dificultad y contador de caracteres. |
| Rutas recientes acumulativas | Hecho (Hito 4 Parte 3) | Carga 6 a la vez, "Ver más" añade sin borrar, y las rutas nuevas se insertan al principio. |
| Sesión simulada | Hecho | `sessionStorage`, cabecera con nombre, icono de cuenta activo/inactivo, cierre de sesión. |
| SPA con enrutador propio | Hecho (Hito 4) | `history.pushState`, botón atrás/adelante, vistas protegidas con `sesionRequerida`. |
| Mapa con Leaflet | Hecho | Vista `/mapa` con OpenStreetMap. |

> Para que la aplicación cargue y guarde datos, la API debe estar encendida mientras se usa la web.

## Puesta en marcha

Necesitas [Node.js](https://nodejs.org/) instalado.

1. Instala dependencias (solo la primera vez):
   ```bash
   npm install
2. Arranca la API falsa en una terminal (puerto 3000):
npm run api
3. Arranca la web en otra terminal (puerto 8000):
npm run web
Luego abre http://localhost:8000 en el navegador. O bien usa la extensión Live Server de VS Code sobre index.html.
4. (Opcional) Comprueba el estilo del código:
npx eslint js/*.js
Cómo se usa
- Inicio: mapa central y rutas recientes destacadas.
- Rutas recomendadas: buscador, filtro por tipo y ordenación (nombre, distancia, duración, dificultad). Clic en "Ver detalle" para ver la ficha completa.
- Crear ruta: formulario con título, descripción, tramos (partes), símbolos de accesibilidad, dificultad con caritas, kilómetros y horas. Al guardar se crea en la API y se navega al detalle de la ruta nueva.
- Rutas recientes: todas las rutas de la API, cargadas de 6 en 6 con botón "Ver más".
- Cuenta / Ruta de la semana: iniciar sesión (usuario + correo), crear cuenta, editar/borrar usuarios (requiere sesión), y enviar mensajes de contacto que se guardan en /mensajes.
- Mapa: vista con Leaflet centrada en Madrid.
La sesión se guarda en sessionStorage y se pierde al cerrar la pestaña. No hay autenticación real con contraseña (es un simulacro para el proyecto).

## Hito 3
# Rutas – SPA en JavaScript
 
Aplicación web de rutas de senderismo. Los datos (rutas, tipos, usuarios y
mensajes) se guardan en una API REST falsa creada con
[json-server](https://github.com/typicode/json-server) (versión 0.17.4).
 
## Puesta en marcha
 
Necesitas tener instalado [Node.js](https://nodejs.org/).
 
1. Instala las dependencias (solo la primera vez):
 
```bash
npm install
```
 
2. Arranca la API falsa en una terminal (se queda escuchando en
   <http://localhost:3000>):
 
```bash
npm run api
```
 
3. Abre la web en **otra** terminal / ventana. Por ejemplo, con la extensión
   *Live Server* de VS Code (clic derecho sobre `index.html` →
   *Open with Live Server*).
 
> La API debe estar encendida mientras uses la web; si no, la aplicación no
> podrá cargar ni guardar datos.
 
## Colecciones de la API
 
| Ruta        | Contenido                                   |
|-------------|---------------------------------------------|
| `/tipos`    | Tipos de ruta (montañoso, playa, ciudad...) |
| `/rutas`    | Rutas de senderismo                         |
| `/usuarios` | Usuarios registrados                        |
| `/mensajes` | Solicitudes enviadas desde el formulario    |
 
Los datos viven en `db.json`; json-server lo modifica cuando se crea, edita o
borra algo.
 
## Estructura de módulos

- `main.js`: punto de entrada; ensambla los módulos y arranca el enrutador.
- `router.js`: enrutador propio de la SPA (qué vista mostrar según la URL, sesiones y redirecciones).
- `almacen.js`: acceso a los datos (comunicación con la API).
- `ui.js`: funciones que pintan el DOM.
- `rutas.js`: lógica de rutas.
- `validacion.js`: validaciones puras.
- `sesion.js`: gestión de la sesión simulada en `sessionStorage`.
- `registro.js` y `contacto.js`: formularios.

## Hito 4 · La aplicación es una SPA (una sola página)

A partir de este hito el proyecto ya no es un conjunto de páginas sueltas: es una **SPA** con un único `index.html` que cambia de vista sin recargar.

### Qué hace ahora que es una SPA

- **Un único punto de entrada:** todo vive en `index.html`; cada pantalla del mapa de pantallas es una `<section>` dentro de `<main id="app">` y solo una está visible a la vez.
- **Enrutador propio** (`js/router.js`, implementado como una clase): decide qué vista mostrar según la URL y la mantiene sincronizada con `history.pushState`, sin recargar la página. Los botones atrás y adelante del navegador funcionan.
- **La URL acompaña:** si recargas o pegas la dirección (por ejemplo `/contacto` o `/ruta/3`), sigues en la misma vista. En servidores estáticos (GitHub Pages, etc.) esto se logra con `404.html`, que guarda la ruta intentada y la restaura al arrancar la SPA.
- **Estado en memoria y sesión compartida:** los datos y la sesión de Hito 3 siguen funcionando igual, y la cabecera muestra quién ha iniciado sesión desde cualquier vista (iniciar sesión ahora puede hacerse en cualquier página).
- **Vistas que piden sesión:** el enrutador tiene el mecanismo `sesionRequerida` (redirige al login si no hay sesión y recuerda a dónde volver tras entrar). En esta aplicación las vistas principales son públicas (entrar, registrarse, enviar solicitud); la sesión se exige para acciones concretas de Hito 3 (editar/borrar usuarios, borrar mensajes), ya comprobadas con `obtenerSesion()` en sus controladores.

### Mapa de rutas (ruta → vista)

| Ruta | Vista | ¿Pide sesión? |
| --- | --- | --- |
| `/` | Inicio (mapa central, rutas recientes) | No |
| `/inicio-sesion` | Inicio de sesión y lista de usuarios | No |
| `/crear-cuenta` | Registro de cuenta y administración de usuarios | No (editar/borrar usuarios sí requieren sesión) |
| `/contacto` | Solicitud de ruta de la semana y mensajes enviados | No (borrar mensajes sí requiere sesión) |
| `/rutas-recientes` | Listado de rutas recientes con tarjetas | No |
| `/rutas-recomendadas` | Listado de rutas de la API con buscador, tipo y ordenación | No |
| `/crear-ruta` | Formulario para crear una ruta detallada y guardarla en la API | No |
| `/ruta/:id` | Detalle de ruta dinámica (imagen, nivel, tramos, iconos, km, horas) | No |
| `/mapa` | Mapa de rutas (Leaflet) | No |
| `/componentes` | Catálogo de componentes y estilos | No |

### Piezas terminadas · Hito 4 Parte 3

**Rutas detalladas desde la base de datos (`db.json`)**

- **`db.json`**: la colección `rutas` se enriqueció con los campos de ruta detallada: `imagen`, `descripcion` (descripción corta), `tramos` (array de partes con `titulo`, `distancia` y `texto`), `iconos` (`ciclistas`, `infantes`, `movilidad_reducida`), además de `dificultad` (1 = fácil, 2 = intermedio, 3 = compleja), `distancia` (km) y `tiempo` (horas). Las 14 rutas existentes ya incluyen toda esta información.

- **Vista de detalle dinámica** (`/ruta/:id`): las 6 secciones estáticas (`vista-ruta-detalle-1`…`-6`) se sustituyeron por una sola sección `vista-ruta-detalle` que se rellena llamando a `GET /rutas/:id` en la API. Muestra: imagen, título, carita de dificultad, descripción corta, tramos/partes de la ruta, símbolos de accesibilidad, kilómetros y tiempo en horas.

- **Formulario de creación de ruta** (`/crear-ruta`): nuevo formulario que permite crear una ruta detallada con: selector de imagen, dificultad con una de las 3 caritas (fácil/intermedio/compleja), título, descripción corta, partes/tramos dinámicos (añadir/eliminar parte), símbolos de accesibilidad (ciclista, infante, movilidad reducida), kilómetros y tiempo en horas. Al guardar, hace `POST /rutas` y la ruta queda en `db.json`.

- **Rutas recientes actualizadas**: al crear una ruta nueva, esta se añade automáticamente como primera tarjeta en Rutas recientes. El listado se carga desde la API de forma acumulativa: se muestran 6 tarjetas por línea, y al pulsar "Ver más" se añaden las siguientes 6 sin borrar las anteriores.

- **Rutas recomendadas con tarjetas de 4 columnas**: las tarjetas de `/rutas-recomendadas` se renderizan con toda la información (imagen, título con enlace "Ver detalle", carita de dificultad, descripción, iconos de accesibilidad, km y horas), dispuestas en grid de 4 columnas con efecto hover (se desplaza hacia arriba y resalta al pasar el ratón). Responsive: 3, 2 o 1 columna según el ancho de pantalla.

**Nuevos módulos JavaScript**

- `js/detalle-ruta.js`: renderiza la vista de detalle de una ruta obteniendo sus datos de la API.
- `js/crear-ruta.js`: formulario para crear una ruta detallada y guardarla en `db.json`; dispara el evento `rutas:creada` tras guardar.
- `js/rutas-recientes.js`: carga las rutas desde la API y las renderiza en Rutas recientes con paginación acumulativa de 6 en 6; escucha `rutas:creada` para insertar rutas nuevas al principio.

**Módulos modificados**

- `js/ui.js`: `pintarRutas` ahora pinta tarjetas completas de ruta (imagen, nivel, descripción, iconos, datos) con enlace `/ruta/:id` siempre visible.
- `js/router.js`: añade las rutas `/crear-ruta` y `/ruta/:id` (vista dinámica); emite el evento `rutas:vistacambiada`.
- `js/main.js`: registra e inicia los nuevos módulos (`crear-ruta`, `detalle-ruta`, `rutas-recientes`).
- `js/validacion.js`: añade `validarDescripcion(valor, { min, max })` que retorna `{ valido, longitud, error }`.
- `js/contacto.js`: el contador de caracteres del mensaje usa `validarDescripcion` y los mensajes de error se muestran en español mediante `setCustomValidity`.
- `js/crear-ruta.js`: el contador de la descripción corta usa `validarDescripcion` y `setCustomValidity` para mensajes en español.
- `index.html`: añade botón "Crear ruta" en la cabecera, sección `vista-crear-ruta` y sección `vista-ruta-detalle` dinámica.
- `css/main.css`: estilos del formulario crear ruta (dificultad con caritas, tramos, accesibilidad, avisos) y estilos del grid de 4 columnas para Rutas recomendadas con efecto hover.

### Puesta en marcha (Hito 4)

1. Instala las dependencias (solo la primera vez):

   ```bash
   npm install
   ```

2. Arranca la API falsa en una terminal (se queda escuchando en <http://localhost:3000>):

   ```bash
   npm run api
   ```

3. Abre la web en otra ventana, por ejemplo con la extensión *Live Server* de VS Code sobre `index.html`.

   > La API debe estar encendida mientras usas la web; si no, la aplicación no podrá cargar ni guardar datos.

4. (Opcional) Comprueba el estilo del código:

   ```bash
   npx eslint js/*.js
   ```

# Preguntas de reflexión
 
## 1. Datos asíncronos frente a datos en el código
 
**Ventajas de cargarlos del servidor**
 
- Los datos están separados del código: puedo cambiarlos sin tocar los
  archivos JavaScript.
- Son compartidos y persistentes: lo que guarda un usuario lo ve cualquier
  navegador que hable con el servidor, no solo el suyo.
- Hay una única fuente de verdad (`db.json`) en lugar de datos repetidos en
  `datos.js` y en `localStorage`.
- El servidor puede hacer el trabajo pesado: buscar, filtrar y ordenar
  (`?q=playa&_sort=distancia`) sin que el navegador tenga que descargar y
  recorrer todo.
- Es la misma forma de trabajar que con un backend real.
 
**Inconvenientes**
 
- Hay latencia: los datos no están al instante, hay que esperar.
- Puede fallar: el servidor puede estar apagado o la red caída, y la app tiene
  que saber reaccionar.
- El código es más complejo (`async/await`, `try/catch`, estados).
- Pueden llegar respuestas fuera de orden (si pido «pl» y luego «playa», la
  primera puede llegar más tarde).
- Si no hay servidor, la app no funciona: antes funcionaba sola.
 
**Qué he tenido que cambiar**
 
- **`almacen.js`** se ha reescrito por dentro con `fetch`. Como toda la app
  accedía a los datos a través de este módulo, el cambio quedó concentrado ahí.
- **`datos.js` desaparece.** Sus datos pasaron a `db.json`. `rutas.js` ya no lo
  importa y `obtenerTipo(tipos, tipoId)` recibe ahora la lista de tipos cargada
  del servidor.
- **Todo lo que usa datos es asíncrono.** `main.js` espera a que lleguen los
  tipos y las rutas (con `Promise.all`) antes de crear los botones de filtro y
  pintar las tarjetas. Si fallase la carga, esos botones no se activarían.
- **Estados visibles.** Con `crearZonaEstado` y `mostrarEstado` se muestra
  «Cargando...», el error del servidor o la lista vacía, también al guardar y
  borrar.
- **El formulario solo se vacía si el guardado ha ido bien**; si falla, se
  conserva lo escrito. Los botones se desactivan mientras se espera, para no
  enviar dos veces.
- **Los `id` ahora son números generados por el servidor.** Los atributos del
  DOM (`data-id`) son siempre texto, así que ya no se puede comparar con `===`
  contra la lista; para editar se pide el usuario con `obtenerPorId`.
- **Respuestas atrasadas.** `main.js` numera cada petición (`peticionActual`) y
  descarta las que llegan cuando ya hay otra más reciente. Además, la búsqueda
  espera 300 ms sin teclear (`retrasar`) para no lanzar una petición por tecla.
 
## 2. Por qué `fetch` con `async/await`
 
**`XMLHttpRequest`** funciona con eventos y callbacks. Es más largo y hay que
comprobar el estado a mano en varios sitios. Para crear un mensaje sería algo así:
 
```js
const xhr = new XMLHttpRequest();
xhr.open('POST', 'http://localhost:3000/mensajes');
xhr.setRequestHeader('Content-Type', 'application/json');
xhr.onload = () => {
  if (xhr.status >= 200 && xhr.status < 300) {
    resolver(JSON.parse(xhr.responseText));
  } else {
    rechazar(new Error(`Error ${xhr.status}`));
  }
};
xhr.onerror = () => rechazar(new Error('Sin conexión'));
xhr.send(JSON.stringify(solicitud));
```
 
**`fetch` con `.then()`** usa promesas, pero cuando hay varios pasos seguidos
(guardar, luego recargar la lista, luego avisar) se encadenan funciones y
resulta más difícil de leer:
 
```js
fetch(`${URL_API}/mensajes`, { method: 'POST', /* ... */ })
  .then((respuesta) => {
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
    return respuesta.json();
  })
  .then(() => obtenerTodos('mensajes'))
  .then((lista) => pintar(lista))
  .catch((error) => mostrarEstado(zona, error.message, true));
```
 
**`fetch` con `async/await`** (lo que uso) se lee de arriba abajo, como código
normal, y un único `try/catch/finally` recoge tanto los fallos de red como los
errores que lanzo yo. Este es mi `almacen.js`:
 
```js
async function pedir(ruta, opciones, accion) {
  let respuesta;
  try {
    respuesta = await fetch(`${URL_API}/${ruta}`, opciones);
  } catch {
    // fetch solo rechaza la promesa cuando no hay conexión con el servidor.
    throw new Error('No se pudo conectar con el servidor. ¿Está encendida la API?');
  }
 
  // Un 404 o un 500 NO hacen fallar a fetch: hay que comprobarlo a mano.
  if (!respuesta.ok) {
    const error = new Error(`Error ${respuesta.status} al ${accion}`);
    error.status = respuesta.status;
    throw error;
  }
  return respuesta;
}
```
 
Y así lo usa `login.js`, donde el flujo (desactivar botón, esperar, tratar el
resultado, volver a activar) queda en un solo bloque:
 
```js
botonEntrar.disabled = true;
mostrarEstado(aviso, 'Comprobando acceso...');
try {
  const coincidencias = await obtenerTodos('usuarios', parametros);
  if (coincidencias.length === 0) {
    mostrarEstado(aviso, 'Usuario o correo incorrectos.', true);
    return;
  }
  iniciarSesion(coincidencias[0]);
} catch (error) {
  mostrarEstado(aviso, `No se ha podido iniciar sesión: ${error.message}`, true);
} finally {
  botonEntrar.disabled = false;
}
```
 
Con `async/await` además puedo usar `finally`, `return` dentro del `try` y
`Promise.all` para lanzar varias peticiones a la vez (como en `main.js` con
`tipos` y `rutas`) sin perder claridad.
 
## 3. Qué protege (y qué no) el inicio de sesión simulado
 
**Lo que consigue**
 
- Mejora la experiencia: la cabecera muestra quién ha entrado y la app cambia
  según haya sesión o no (solo se ofrecen los botones de editar y borrar con
  sesión iniciada).
- Evita acciones accidentales de un visitante, porque los controladores también
  comprueban `obtenerSesion()`.
- No guarda ninguna contraseña en el navegador (ni siquiera se almacena), y la
  sesión vive en `sessionStorage`, así que se pierde al cerrar la pestaña.
 
**Lo que NO protege**
 
- **No hay autenticación real.** Entrar solo exige conocer un nombre de usuario
  y un correo, y el correo no es un secreto. Cualquiera que los conozca entra.
- **La API está abierta.** Aunque oculte el botón, cualquiera puede escribir
  `fetch('http://localhost:3000/usuarios/1', { method: 'DELETE' })` en la consola
  y borrar datos. Ocultar un botón no protege nada.
- **La sesión se puede falsificar:** basta con escribir un valor en
  `sessionStorage` desde las herramientas del navegador.
- **Los datos son públicos:** `GET /usuarios` devuelve todos los usuarios con
  sus correos a quien lo pida.
- Todo viaja por HTTP sin cifrar, y la validación solo está en el cliente.
 
**Qué haría falta en una app real**
 
- Una contraseña por usuario, guardada en el servidor como *hash* (bcrypt o
  argon2), nunca en claro ni en el navegador.
- Un endpoint de login en el servidor que compruebe las credenciales y devuelva
  una sesión: un token (por ejemplo JWT) o una cookie `HttpOnly`, `Secure` y
  `SameSite`.
- Que el servidor compruebe esa sesión en **cada** petición protegida y también
  los permisos (autorización): por ejemplo, que solo el propio usuario o un
  administrador pueda editar o borrar una cuenta.
- HTTPS, validación de los datos también en el servidor, CORS restringido y
  límite de intentos de acceso.
- Que la API no exponga datos de otros usuarios (por ejemplo, la lista completa
  con correos).
 
## 4. Una petición real de la app y la del fichero de texto
 
### Petición a la API: buscar y ordenar rutas
 
Lo que lanza `obtenerTodos('rutas', parametros)` cuando escribo «arena»,
elijo el tipo Playa y ordeno por distancia descendente:
 
```
GET http://localhost:3000/rutas?q=arena&tipoId=5&_sort=distancia&_order=desc
```
 
- **En la URL:** el servidor y la colección (`/rutas`) y, después de `?`, los
  **criterios** de consulta (`q`, `tipoId`, `_sort`, `_order`), montados con
  `URLSearchParams`.
- **En el cuerpo:** nada. Un `GET` no envía cuerpo, y por eso no hace falta la
  cabecera `Content-Type`.
- **Respuesta:** estado `200 OK`, con `Content-Type: application/json`. El
  cuerpo es un array de objetos que leo con `respuesta.json()`:
 
```json
[
  { "id": 12, "nombre": "Arena mojada", "distancia": 22, "tiempo": 4, "dificultad": 1, "tipoId": 5 },
  { "id": 11, "nombre": "Arena monto naranja", "distancia": 15, "tiempo": 2, "dificultad": 1, "tipoId": 5 }
]
```
 
Cuando **guardo** datos es al revés: los datos van en el cuerpo, en JSON. Por
ejemplo, al enviar el formulario de contacto:
 
```
POST http://localhost:3000/mensajes
Content-Type: application/json
 
{ "nombre": "Ana", "email": "ana@ejemplo.com", "telefono": "", "motivo": "...", "mensaje": "...", "llamada": false }
```
 
La respuesta es `201 Created` con el objeto guardado, que ya incluye el `id`
generado por el servidor.
 
### Petición al fichero de texto
 
```
GET ayuda.txt
```
 
- **En la URL:** solo la ruta del fichero, relativa a la página. No lleva
  parámetros.
- **En el cuerpo:** nada.
- **Respuesta:** `200 OK` con `Content-Type: text/plain`. El cuerpo es texto
  sin estructura, que leo con `respuesta.text()` y escribo con `textContent` en
  un `<pre>`.
 
### Diferencias
 
| | API (`/rutas`) | Fichero de texto (`ayuda.txt`) |
|---|---|---|
| Quién responde | json-server (puerto 3000) | El servidor que sirve la página (Live Server) |
| Formato | JSON (estructurado) | Texto plano |
| Lectura | `respuesta.json()` → objetos y arrays | `respuesta.text()` → una cadena |
| Criterios | En la URL (`?q=...`) | No hay |
| Escritura | `POST`/`PATCH`/`DELETE` con cuerpo JSON | Solo lectura |
| Origen | Distinto de la página (CORS) | El mismo que la página |
 
Si intentara leer `ayuda.txt` con `respuesta.json()` daría error, porque el
texto no es JSON válido; y al revés, `respuesta.text()` sobre la API devolvería
el JSON como una cadena, sin convertirla en objetos.
 
## reflexion 

El proyecto esta tomando forma teniendo un filtrado dinamico, inicio de sesion y cerrado recordando al usuario y llamadas a la api junto a un sistema async/await con fetch para llamarla.
he aprendido a distribuir las funciones en modulos para no sobrecargar el main
