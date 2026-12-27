# DECISIONES.md

Este documento recoge las decisiones de diseño tomadas durante el desarrollo del proyecto, los cambios realizados tras corregir errores, y las funciones de validación y conteo de caracteres implementadas.

---

## Hito 4 · Decisiones tomadas en el prompt

### 1. Rutas detalladas dentro del index.html (SPA)

**Decisión:** En lugar de mantener páginas HTML sueltas para cada detalle de ruta, se creó una **única vista dinámica** `vista-ruta-detalle` dentro de `index.html` que se rellena consumiendo la API (`GET /rutas/:id`).

**Motivo:** El enrutador de la SPA ya soportaba parámetros de URL (`/ruta/:id`). Tener 6 secciones estáticas duplicaba código y no permitía mostrar rutas creadas por el usuario. Con una sola vista dinámica, cualquier ruta guardada en `db.json` tiene su detalle automático.

**Archivos afectados:** `index.html`, `js/detalle-ruta.js`, `js/router.js`

---

### 2. Campos de la ruta detallada

**Decisión:** La colección `rutas` de `db.json` incluye ahora los campos:

- `imagen`: ruta de la imagen de la ruta.
- `descripcion`: descripción corta de la ruta.
- `tramos`: array de partes (`titulo`, `distancia`, `texto`) para la descripción larga.
- `iconos`: array con símbolos de accesibilidad (`ciclistas`, `infantes`, `movilidad_reducida`).
- `dificultad`: 1 = fácil, 2 = intermedio, 3 = compleja (se muestra con una de las 3 caritas).
- `distancia`: kilómetros.
- `tiempo`: horas.

**Motivo:** El usuario solicitó poder poner la dificultad con una de las 3 caras, título, descripción corta, descripción larga por partes, símbolos de accesibilidad, kilómetros y tiempo en horas.

**Archivos afectados:** `db.json`

---

### 3. Formulario de creación de ruta

**Decisión:** Se creó una vista `/crear-ruta` con un formulario completo que permite crear una ruta detallada y guardarla en `db.json` mediante `POST /rutas`.

**Campos del formulario:**
- Selector de imagen (6 opciones predefinidas).
- Dificultad: 3 caritas (fácil / intermedio / compleja), solo una seleccionable mediante radio buttons.
- Título de la ruta.
- Descripción corta (validada: entre 10 y 300 caracteres).
- Descripción larga por partes (tramos): se pueden añadir y eliminar partes dinámicamente. Cada parte tiene título, distancia y texto.
- Símbolos de accesibilidad: casillas para ciclista, infante/niños y movilidad reducida.
- Kilómetros y tiempo en horas.

**Motivo:** Permitir al usuario crear rutas nuevas con toda la información detallada y que queden guardadas en el servidor.

**Archivos afectados:** `js/crear-ruta.js`, `index.html`, `css/main.css`

---

### 4. Rutas recientes actualizadas automáticamente

**Decisión:** Al crear una ruta nueva, esta se añade como **primera tarjeta** en la sección Rutas recientes (`/rutas-recientes`). El listado se carga desde la API de forma acumulativa: se muestran 6 tarjetas, y al pulsar "Ver más" se añaden las siguientes 6 sin borrar las anteriores.

**Motivo:** El usuario pidió que las rutas creadas aparecieran en Rutas recientes y que hubiera un botón "Ver más" para cargar las tarjetas que faltan sin perder las ya mostradas.

**Archivos afectados:** `js/rutas-recientes.js`, `js/crear-ruta.js` (dispara evento `rutas:creada`), `index.html`

---

### 5. Rutas recomendadas en tarjetas de 4 columnas

**Decisión:** Las tarjetas de `/rutas-recomendadas` se renderizan en un grid de **4 columnas** con toda la información (imagen, título con enlace "Ver detalle", carita de dificultad, descripción, iconos de accesibilidad, km y horas). Al pasar el ratón, la tarjeta se desplaza hacia arriba y resalta (efecto hover). Es responsive: 3, 2 o 1 columna según el ancho de pantalla.

**Motivo:** El usuario pidió que la información se diera en tarjetas de 4 huecos por línea y que al pasarlas se vayan a la siguiente columna.

**Archivos afectados:** `js/ui.js` (`pintarRutas`), `css/main.css`

---

### 6. Icono de cuenta según sesión

**Decisión:** El icono de la cabecera cambia dinámicamente: `cuenta_activa.png` cuando hay sesión iniciada y `cuenta_inactiva.png` al cerrar sesión.

**Motivo:** El usuario pidió que al iniciar sesión el icono pasara a ser `cuenta_activa.png` y al cerrar sesión volviera a `cuenta_inactiva.png`.

**Archivos afectados:** `js/ui.js` (`pintarCabeceraSesion`), `index.html` (añadido `id="cuenta-icono"`)

---

### 7. Mensajes de error en español (Opción B)

**Decisión:** Se conservan los atributos HTML5 (`required`, `minlength`, `maxlength`) en los campos de descripción, pero los mensajes de error se sobrescriben en español mediante `setCustomValidity()` usando la función `validarDescripcion`.

**Motivo:** Los mensajes nativos del navegador aparecían en inglés. Se eligió la Opción B (sobrescribir `setCustomValidity`) en lugar de quitar los atributos HTML5, para mantener la validación nativa del navegador pero con mensajes en español.

**Archivos afectados:** `js/contacto.js`, `js/crear-ruta.js`

---

## Cambios realizados después de errores

### Error 1: Tarjetas desaparecían al pulsar "Ver más"

**Síntoma:** Al pulsar el botón "Ver más rutas", las tarjetas que ya estaban arriba desaparecían y solo quedaban las nuevas (llegando a mostrar solo 4 tarjetas al final).

**Causa:** La función `renderizarPagina` hacía `lista.innerHTML = ""` en cada llamada, borrando las tarjetas previamente insertadas.

**Solución:** Se reescribió `js/rutas-recientes.js` para que el renderizado sea **acumulativo**:
- La primera vez se limpia la lista y se insertan las primeras 6.
- En llamadas siguientes ("Ver más") se **añaden** las siguientes 6 sin borrar las ya mostradas (`mostradas += siguiente.length`).
- El botón se oculta cuando `mostradas >= todasLasRutas.length`.

**Archivo afectado:** `js/rutas-recientes.js`

---

### Error 2: Mensajes de error en inglés del navegador

**Síntoma:** Al validar los campos de descripción, el navegador mostraba mensajes como "Please fill in this field" o "Please lengthen the text to 10 characters or more".

**Causa:** Los atributos HTML5 `required`, `minlength` y `maxlength` disparan la validación nativa del navegador con mensajes en inglés.

**Solución (Opción B):** Se añade `setCustomValidity(error || "")` en ambos formularios usando la función `validarDescripcion`, para que el mensaje de validación nativa se reemplace por uno en español generado por la aplicación.

**Archivos afectados:** `js/contacto.js`, `js/crear-ruta.js`

---

### Error 3: Falta de función de contador en crear-ruta.js

**Síntoma:** El HTML de `/crear-ruta` ya tenía el `<span id="contador-descripcion">0 / 300 caracteres</span>`, pero no existía JavaScript que lo actualizara al escribir.

**Solución:** Se añadió la función `actualizarContadorDescripcion()` en `js/crear-ruta.js`, vinculada al evento `input` del textarea, que usa `validarDescripcion` para obtener la longitud y actualiza el contador y el color (rojo si hay error).

**Archivo afectado:** `js/crear-ruta.js`

---

## Funciones de descripción y contar

### `validarDescripcion` — `js/validacion.js`

Función pura de validación que recibe el valor del campo y los límites mínimo/máximo, y retorna un objeto con el estado y la longitud:

```javascript
export function validarDescripcion(valor, { min = 10, max = 300 } = {}) {
  const texto = String(valor ?? '').trim();
  const longitud = texto.length;

  if (!texto) {
    return { valido: false, longitud: 0, error: 'La descripción es obligatoria.' };
  }
  if (longitud < min) {
    return { valido: false, longitud, error: `La descripción debe tener al menos ${min} caracteres.` };
  }
  if (longitud > max) {
    return { valido: false, longitud, error: `La descripción no puede superar los ${max} caracteres.` };
  }

  return { valido: true, longitud, error: null };
}
```

**Retorna:**
- `valido`: `true` si cumple las restricciones (no vacío y entre `min` y `max`).
- `longitud`: número de caracteres escritos (se usa para mostrar en el contador).
- `error`: mensaje de error en español o `null`.

**Uso:** Permite configurar el número máximo de caracteres pasando `{ min, max }` (ej. `{ min: 10, max: 300 }` para la ruta, `{ min: 10, max: 500 }` para el contacto).

---

### `actualizarContadorDescripcion` — `js/crear-ruta.js`

Función vinculada al evento `input` del textarea de descripción corta (`#crear-descripcion`). Obtiene la longitud con `validarDescripcion`, actualiza el contador (`X / 300 caracteres`) y establece `setCustomValidity` para mensajes en español:

```javascript
function actualizarContadorDescripcion() {
  if (!descripcionInput || !contadorDescripcion) return;
  const { longitud, error } = validarDescripcion(descripcionInput.value, { min: 10, max: 300 });
  descripcionInput.setCustomValidity(error || "");
  contadorDescripcion.textContent = `${longitud} / 300 caracteres`;
  if (error) {
    contadorDescripcion.style.color = "var(--color-error, #b3261e)";
  } else {
    contadorDescripcion.style.color = "";
  }
}
```

### Contador en contacto.js — `js/contacto.js`

Igual que arriba pero para el mensaje de contacto con límite de 500 caracteres:

```javascript
mensaje.addEventListener("input", () => {
  const { longitud, error } = validarDescripcion(mensaje.value, { min: 10, max: 500 });
  contador.textContent = `${longitud} / 500 caracteres`;
  if (error) {
    contador.style.color = "var(--color-error, #b3261e)";
  } else {
    contador.style.color = "";
  }
});
```

---

## Resumen de archivos del Hito 4

| Archivo | Estado | Descripción |
| --- | --- | --- |
| `db.json` | Modificado | Rutas con campos detallados (imagen, descripcion, tramos, iconos, dificultad, distancia, tiempo) |
| `index.html` | Modificado | Botón "Crear ruta", vista crear-ruta, vista ruta-detalle dinámica, id cuenta-icono |
| `js/main.js` | Modificado | Registra e inicia crear-ruta, detalle-ruta, rutas-recientes |
| `js/router.js` | Modificado | Rutas `/crear-ruta` y `/ruta/:id` dinámica; evento `rutas:vistacambiada` |
| `js/ui.js` | Modificado | `pintarRutas` pinta tarjetas completas con enlace `/ruta/:id`; `pintarCabeceraSesion` cambia icono de cuenta |
| `js/validacion.js` | Modificado | Nueva función `validarDescripcion` |
| `js/contacto.js` | Modificado | Contador y errores en español con `validarDescripcion` y `setCustomValidity` |
| `js/crear-ruta.js` | Nuevo | Formulario crear ruta con POST a `/rutas`, contador de descripción, evento `rutas:creada` |
| `js/detalle-ruta.js` | Nuevo | Renderiza detalle dinámico de ruta desde la API |
| `js/rutas-recientes.js` | Nuevo | Carga rutas recientes desde API con paginación acumulativa 6+6; escucha `rutas:creada` |
| `css/main.css` | Modificado | Estilos formulario crear ruta; grid 4 columnas + hover para Rutas recomendadas |

## Hito 5 · Comunicación con la API (Hito 3)

### ¿Por qué comunicación asíncrona?

Los datos viven en un servidor separado (`json-server` en `http://localhost:3000`) y la red es lenta e impredecible. Si las peticiones fueran síncronas, el navegador se congelaría mientras espera la respuesta y la página parecería "muerta". Hacerlo asíncrono permite que la interfaz siga respondiendo (clics, scroll, animaciones) mientras los datos viajan de fondo, y mostrar estados de "Cargando…", error o lista vacía en lugar de bloquear la UI.

### Mecanismo usado: fetch + promesas + async/await

Toda la comunicación se centraliza en `js/almacen.js` con la función interna `pedir(ruta, opciones, accion)` y las funciones exportadas `obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar` y `obtenerTexto`.

- **`fetch(url, opciones)`** devuelve una promesa que se resuelve cuando la respuesta HTTP llega.
- **`async/await`** se usa para escribir el flujo de arriba abajo, como si fuera código síncrono, sin anidar `.then()`.
- **`try/catch`** atrae tanto fallos de red (`fetch` rechaza si no hay servidor) como errores de aplicación (respuestas 404/500 que `fetch` no rechaza por sí solas, por eso se comprueba `respuesta.ok`).
- `finally` se usa en formularios para volver a habilitar el botón de envío pase lo que pase.
- `Promise.all` se usa en `main.js` para cargar tipos y rutas a la vez sin esperar una a otra.

### Objetos, propiedades y métodos que manejamos

| Objeto/Módulo | Propiedades o métodos clave | Qué hace |
|---------------|----------------------------|----------|
| `fetch` | `fetch(url, {method, headers, body})` | Realiza la petición HTTP |
| `Response` | `.ok`, `.status`, `.json()`, `.text()` | Respuesta del servidor; `.json()` convierte el cuerpo a objeto JS |
| `URLSearchParams` | `.set()`, `.toString()` | Monta los parámetros de consulta (`q`, `tipoId`, `_sort`, `_order`) |
| `almacen.js` | `obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar`, `obtenerTexto` | Capa de acceso a datos de la app |
| `sessionStorage` | `getItem`, `setItem`, `removeItem` | Guarda la sesión simulada (id, usuario, email) |
| `CustomEvent` | `new CustomEvent("rutas:creada", {detail})` | Avisa a otros módulos cuando se crea una ruta |

### Formato de los datos

Todo viaja en **JSON**:
- **Peticiones de escritura** (`POST`/`PATCH`): cuerpo serializado con `JSON.stringify(dato)` y cabecera `Content-Type: application/json`.
- **Respuestas**: estado `200 OK` o `201 Created`, `Content-Type: application/json`, cuerpo de objetos/arrays leídos con `respuesta.json()`.
- Ejemplo de petición real de la app:
  `GET http://localhost:3000/rutas?q=arena&tipoId=5&_sort=distancia&_order=desc`
  devuelve un array JSON de rutas.

### Ventajas

- Los datos están separados del código y son la única fuente de verdad (`db.json`).
- Son compartidos y persistentes: lo que guarda un usuario lo ve cualquier navegador que hable con el servidor.
- El servidor hace el filtrado y ordenado (`?q=…&_sort=…`) sin que el navegador descargue todo.
- Es la misma forma de trabajar que con un backend real.
- `async/await` hace el código legible y fácil de depurar con un solo `try/catch`.

### Inconvenientes

- Hay latencia: hay que esperar a que lleguen los datos y gestionar estados de carga.
- Puede fallar: si la API está apagada o cae la red, la app tiene que reaccionar (mensajes de error, no dejar la pantalla en blanco).
- El código es más complejo que con datos estáticos (`async/await`, `try/catch`, estados visibles).
- Pueden llegar respuestas fuera de orden si se disparan varias peticiones rápidas (se mitigó con `peticionActual` en `main.js` y el debounce de 300 ms en el buscador).
- Sin servidor la app no funciona; antes (con datos en el propio JS) funcionaba sola.


