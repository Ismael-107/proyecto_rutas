# Skill: proyecto-rutas-frontend

## Descripción
Convenciones y flujo de trabajo para el proyecto **proyectoRutas**: una SPA de rutas de senderismo construida con JavaScript (módulos ES), HTML semántico y SCSS compilado a CSS. Los datos viven en una API falsa con json-server (`db.json`, puerto 3000).

Este proyecto sigue la arquitectura ITCSS para SCSS y una estructura de módulos JS donde cada archivo tiene una responsabilidad única.

## Reglas generales

### JavaScript
- Usa **módulos ES** (`import` / `export`). No añadas dependencias nuevas sin preguntar al usuario.
- Cada módulo tiene una sola responsabilidad:
  - `main.js` → punto de entrada, importa y arranca todo.
  - `almacen.js` → acceso a datos (fetch contra la API). No toca el DOM.
  - `ui.js` → funciones que pintan/modifican el DOM de forma reutilizable.
  - `rutas.js` → lógica pura sobre rutas (sin DOM, sin localStorage).
  - `validacion.js` → funciones puras de validación (devuelven mensaje de error o `null`).
  - `sesion.js` → gestión de sesión en `sessionStorage`.
  - `preferencias.js` → lecturas/escrituras en `localStorage`.
  - `registro.js`, `contacto.js`, `login.js` → formularios.
- Usa `async/await` con `try/catch/finally` para peticiones a la API.
- Nunca dejes `console.log` de depuración olvidados.
- Los IDs generados por el servidor son números; los `data-id` del DOM son strings. No compares con `===` contra la lista; usa `obtenerPorId`.

### HTML
- Marcado semántico y accesible: `<label>` en formularios, `alt` en imágenes, `aria-label` o texto en botones, `role="alert"` para errores.
- Nomenclatura BEM coherente entre clases HTML y selectores SCSS (`.tarjeta`, `.tarjeta__titulo`, `.tarjeta--destacada`).
- Antes de crear algo nuevo, busca si ya existe un componente, partial, mixin o función parecida y reutilízalo.

### SCSS
- Escribe los estilos **SIEMPRE en `.scss`**. Nunca edites a mano `css/main.css` (es generado por Sass).
- Después de modificar cualquier `.scss`, compila con `npx sass scss/main.scss css/main.css` y corrige los errores antes de terminar.
- Estructura ITCSS respetada:
  - `settings/` → tokens (colores, espaciado, tipografía, breakpoints).
  - `generic/` → reset.
  - `elements/` → elementos base.
  - `objects/` → objetos de layout (contenedor, grid, cabecera, etc.).
  - `components/` → componentes (a, img, article, button, etc.).
  - `tools/`, `utilities/` → herramientas y utilidades.
- `scss/main.scss` solo contiene `@use` de los partials.
- Mobile-first y responsive (breakpoints definidos en `settings/tokens.scss`).

## Checklist antes de terminar una tarea
- [ ] El SCSS compila sin errores ni avisos.
- [ ] No hay `console.log` de depuración olvidados.
- [ ] Imágenes con `alt`, botones con texto o `aria-label`, formularios con `<label>`.
- [ ] Se ve bien en móvil (mobile-first) y en escritorio.
- [ ] Las funciones JS nuevas están documentadas con su propósito, parámetros y valor de retorno.

## Flujo para un componente nuevo
1. HTML: marcado semántico con clases BEM.
2. SCSS: crea el partial en `scss/components/` y añade `@use 'components/nombre';` en `scss/main.scss`.
3. JS (si necesita comportamiento): crea el módulo en `js/` exportando una función `initXxx()` e impórtala en `js/main.js`.
4. Compila el SCSS y verifica que no hay errores.
