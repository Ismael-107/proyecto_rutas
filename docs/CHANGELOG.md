# CHANGELOG — Guía didáctica para implementar un sistema de diseño

Este documento es una ayuda paso a paso para crear tu propio sistema de diseño basado en el proyecto **Rutas Masters Company**. Está escrito para que lo sientas como un tutorial: cada sección explica qué se hizo, por qué se hizo y cómo puedes replicarlo en tu propio proyecto.

---

## 1. Preparar el repositorio

Antes de escribir código, organiza la carpeta y activa el control de versiones.

```
mi-aplicacion/
├── index.html
├── css/
│   └── main.css        ← CSS compilado (el que carga el HTML)
├── scss/
│   ├── main.scss       ← punto de entrada que importa los parciales
│   ├── settings/       → tokens (colores, tipografías, espaciados, radios)
│   ├── tools/          → variables de breakpoint y mixins
│   ├── generic/        → reset y estilos base
│   ├── elements/       → estilos de elementos HTML globales
│   ├── objects/        → objetos de layout (cabecera, contenedor, grid)
│   ├── components/     → componentes atómicos (button, ruta, campo, etc.)
│   └── utilities/      → utilidades sueltas (vacío si no se necesita)
├── img/
└── .gitignore          → incluye node_modules/, .opencode/, etc.
```

**Pasos:**

1. Inicializa Git: `git init`
2. Crea el `.gitignore` con al menos `node_modules/` y las carpetas de herramientas (`.opencode/`, `.vscode/` si no quieres subirlas).
3. Activa GitHub Pages desde el principio y anota la URL al principio del `README.md`.
4. Instala Sass: `npm install -g sass` o úsalo con `npx sass`.
5. Sube siempre el `main.css` compilado, porque es el archivo que se publica en GitHub Pages.

---

## 2. Escribir el HTML (semántica primero)

Escribe una pantalla HTML por cada vista de tu aplicación. Valida cada una en el [validador W3C](https://validator.w3.org/).

**Reglas de oro:**

- Usa etiquetas semánticas: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<ul>`, `<li>`, `<figure>`, `<button>`, `<input>`, `<label>`, `<fieldset>`, `<legend>`.
- **Evita `<div>`** salvo que sea estrictamente necesario para envolver algo que no tiene significado semántico.
- Los encabezados deben ir en orden: `<h1>` → `<h2>` → `<h3>` sin saltos.
- Los botones deben ser `<button>`, no `<a>` con aspecto de botón, salvo que realmente sea un enlace a otra página.
- Si generas HTML con JavaScript, el resultado debe ser igual de semántico que si lo escribieras a mano.

**Ejemplo de estructura mínima:**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mi página</title>
  <link rel="stylesheet" href="css/main.css">
</head>
<body id="top">
  <header>
    <nav class="cabecera">...</nav>
  </header>
  <main>
    <section>...</section>
  </main>
  <footer>...</footer>
</body>
</html>
```

---

## 3. Llevar los tokens al código (del diseño al CSS)

Cada variable de tu sistema de diseño (Figma o boceto) se convierte en una **propiedad personalizada CSS** (custom property) dentro de `:root`.

### Estructura recomendada de tokens

Guárdalos en `scss/settings/_tokens.scss`:

```scss
:root {
  /* Colores primitivos (los valores base) */
  --primitive-primary-light: #BE81CA;
  --primitive-primary-dark: #813B8C;
  
  /* Colores semánticos (apuntan a primitivos con light-dark) */
  --primary: light-dark(
    var(--primitive-primary-light),
    var(--primitive-primary-dark)
  );
  
  /* Tipografía en rem */
  --boton-font-size: 1.5rem;
  
  /* Espaciado */
  --spacing-xs: 0.25rem;
  --spacing-base: 1rem;
  
  /* Radios */
  --radius-button: 48px;
}
```

**Reglas:**

- Usa `light-dark(valorClaro, valorOscuro)` para colores que cambian según el tema.
- Usa `rem` para tamaños de fuente y espaciados (escalan bien con el zoom del navegador).
- Usa nombres claros y consistentes con lo que pusiste en Figma.
- Define primero los primitivos y luego los semánticos que apuntan a ellos.

---

## 4. Escribir la base (reset, etiquetas y objetos)

### Reset (`scss/generic/_reset.scss`)

Limpia los estilos por defecto del navegador para partir de cero en todos lados:

```scss
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
}

img, picture, video {
  display: block;
  max-width: 100%;
}

button, input, textarea, select {
  font: inherit;
}

a {
  color: inherit;
  text-decoration: none;
}

ul, ol {
  list-style: none;
}
```

### Etiquetas globales (`scss/elements/_elements.scss`)

Estilos que se aplican a las etiquetas HTML directamente (no a clases):

```scss
body {
  font-family: var(--descripcion-ruta-font-family);
  color: var(--color-on-text);
  background-color: var(--color-on-background);
}

h1 {
  font-family: var(--titulo-font-family);
  font-size: var(--titulo-font-size);
}
```

### Objetos de layout (`scss/objects/`)

Los objetos solo deciden **dónde van las cosas y cuánto espacio hay entre ellas**. No añaden color, bordes ni tipografía. Usa BEM para nombrarlos.

Ejemplo: `scss/objects/_cabecera.scss`

```scss
.cabecera {
  display: grid;
  gap: var(--cabecera-espacio);
  padding: var(--cabecera-espacio) var(--spacing-base);
}
```

Nombrados sugeridos:
- `.container` o `.contenedor`
- `.stack` o `.pilas`
- `.grid` o `.cuadrícula`

---

## 5. Construir los componentes

Cada componente vive en su propio parcial dentro de `scss/components/`. Ejemplo: `_button.scss`, `_ruta.scss`, `_campo.scss`.

### Variantes (cambian solo tokens)

Cada variante es un modificador BEM (`--nombre`) que **sobreescribe solo los tokens de componente**, no reescribe todo el CSS.

```scss
.button {
  --button-bg: var(--color-on-button);
  --button-padding-block: var(--spacing-xs);
  
  padding: var(--button-padding-block) var(--button-padding-inline);
  background: var(--button-bg);
  // ... resto del CSS
}

.button--pequeno {
  --button-padding-block: 0;
  --button-padding-inline: var(--spacing-md);
  --button-font-size: 1.25rem;
}
```

### Estados

Incluye siempre estos estados en componentes interactivos:

- `:hover`
- `:focus-visible` (accesibilidad por teclado)
- `:disabled` y `[aria-disabled="true"]`
- `[aria-invalid="true"]` para campos con error

Ejemplo:

```scss
.button:focus-visible {
  outline: var(--focus-ring-width) solid var(--color-on-focus);
  outline-offset: var(--focus-ring-offset);
}
```

### Reúne todo en `componentes.html`

Crea una pantalla llamada `componentes.html` que muestre todos los componentes con sus variantes y estados, en los dos modos (claro y oscuro). Sirve como catálogo y como prueba visual.

---

## 6. Maquetar las pantallas

Monta cada pantalla usando solo tus objetos y componentes. Si te falta algo, créalo como componente o variante.

### Flexbox y Grid

- Usa `display: grid` para listados que cambian de columnas según el ancho.
- Usa `display: flex` para barras de cabecera, acciones alineadas, etc.

### Breakpoints en rem

Guárdalos como variables de Sass en `scss/tools/_breakpoints.scss`:

```scss
$bp-sm: 30rem;   /* 480 px */
$bp-md: 48rem;   /* 768 px */
```

Crea mixins en `scss/tools/_mq.scss`:

```scss
@mixin from($breakpoint) {
  @media (min-width: $breakpoint) { @content; }
}

@mixin until($breakpoint) {
  @media (max-width: $breakpoint) { @content; }
}
```

Úsalos así:

```scss
@include from($bp-md) {
  .rutas-recientes__lista {
    grid-template-columns: repeat(2, 1fr);
  }
}
```

### Container query

Cuando un componente aparece en sitios de distinto ancho (ej. una tarjeta en un listado ancho y en un lateral estrecho), no uses media queries globales. Usa una **container query** que dependa del ancho del contenedor del componente.

Ejemplo en `scss/components/_ruta.scss`:

```scss
.rutas-recientes__item {
  container-type: inline-size;
  container-name: ruta;
}

@container ruta (min-width: 28rem) {
  .ruta {
    grid-template-columns: minmax(7rem, 30%) 1fr;
  }
}
```

---

## 7. Poner las imágenes

Sustituye los marcadores de los mockups por imágenes reales:

- Usa formato **WebP** o **PNG** optimizado.
- Proporciona el tamaño adecuado (no subas una imagen de 4000 px para mostrarla a 400 px).
- Usa `width` y `height` en el HTML para evitar saltos de layout (CLS).
- Añade `alt` descriptivo en cada imagen.

---

## 8. Modo oscuro y movimiento

### Modo oscuro

Define todos los colores semánticos con `light-dark()`:

```scss
--color-on-background: light-dark(
  var(--primitive-color-on-background-light),
  var(--primitive-color-on-background-dark)
);
```

Prueba la aplicación en modo oscuro y ajusta:
- Evita fondos negros puros (`#000000`) en entornos de baja luz; usa grises oscuros.
- Asegura contraste mínimo WCAG entre texto y fondo.
- Los botones y bordes en oscuro no deben "brillar" demasiado.

### Movimiento

- Usa transiciones cortas: `150ms` o `300ms` con `ease-in-out`.
- Respeta `prefers-reduced-motion: reduce`:

```scss
@media (prefers-reduced-motion: reduce) {
  .button { transition: none; }
}
```

---

## 9. Cómo agregar un nuevo componente (checklist)

Cuando necesites un componente nuevo, sigue este orden:

1. [ ] Crea el parcial en `scss/components/_nombre.scss`.
2. [ ] Define los tokens de componente que pueda necesitar (colores, padding, tamaño de fuente).
3. [ ] Escribe el CSS base con clases BEM (`.componente`, `.componente__parte`, `.componente--variante`).
4. [ ] Añade estados: `:hover`, `:focus-visible`, `:disabled`, etc.
5. [ ] Importa el parcial en `scss/main.scss` bajo la sección COMPONENTS.
6. [ ] Agrega ejemplos en `componentes.html` con todas sus variantes y estados.
7. [ ] Prueba en modo claro y oscuro.
8. [ ] Prueba con `prefers-reduced-motion: reduce`.
9. [ ] Valida el HTML en el W3C.

---

## 10. Flujo de trabajo recomendado (git)

1. Trabaja siempre en una rama nueva o directamente en `master` si estás solo.
2. Haz commits frecuentes con mensajes claros:
   - `Paso 6: breakpoints como variables Sass y mixin from()`
   - `Agregar el md de orbita3 y changelog`
   - `Mover index.html a raíz y actualizar rutas`
3. Sube siempre el `css/main.css` compilado al repositorio, porque es el que se publica en GitHub Pages.
4. Crea tags para hitos importantes (ej. `orbita-3`).

---

## Resumen rápido de capas (ITCSS)

| Capa | Carpeta | Qué contiene |
|------|---------|--------------|
| Settings | `scss/settings/` | Tokens (colores, tipografías, espaciados, radios) |
| Tools | `scss/tools/` | Variables de breakpoint y mixins |
| Generic | `scss/generic/` | Reset y reglas globales |
| Elements | `scss/elements/` | Estilos de etiquetas HTML |
| Objects | `scss/objects/` | Objetos de layout (sin color ni tipografía) |
| Components | `scss/components/` | Componentes atómicos con variantes y estados |
| Utilities | `scss/utilities/` | Utilidades sueltas (opcional) |

---

¡Con esto tienes un sistema de diseño base listo para escalar! Si necesitas agregar un nuevo tipo de componente, solo repite los pasos de la sección 5 y 6.
