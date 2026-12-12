# Órbita 3 — Decisiones de arquitectura

## Sass

Para el preprocesador se ha utilizado **Dart Sass** (a través de `npx sass`) con una arquitectura basada en capas ITCSS, organizada en parciales dentro de la carpeta `scss/`:

```
scss/
├── settings/        → tokens CSS (colores, tipografías, espaciados, radios)
├── tools/           → variables de breakpoint y mixins de media queries
├── generic/         → reset y estilos base de etiquetas
├── elements/        → estilos de elementos HTML y componentes globales
├── objects/         → objetos de layout (cabecera, contenedor, grid, etc.)
├── components/      → componentes atómicos (button, ruta, campo, formulario, cuenta, usuarios, detalle-ruta)
└── utilities/       → (vacío, no se ha necesitado)
```

### Decisiones clave

**1. Variables CSS en lugar de variables Sass**
Se ha optado por definir los tokens como propiedades personalizadas CSS (`--color-on-button`, `--spacing-lg`, etc.) dentro de `:root` en `scss/settings/_tokens.scss`, en lugar de variables Sass (`$color`). Esto permite:
- Sobrescribirlos dinámicamente con JavaScript si fuera necesario.
- Que los tokens sean inspeccionables directamente en el navegador.
- Usar `light-dark()` para el modo claro/oscuro sin depender de Sass.

**2. Mínimo uso de características avanzadas de Sass**
No se ha necesitado ni se ha utilizado:
- Mixins complejos ni funciones personalizadas de Sass.
- `@extend` ni herencia de selectores.
- Operaciones matemáticas avanzadas de Sass.
- Bucles `@each` o `@for`.

La razón es que las **variables CSS nativas** cubren la gestión de tokens, y los únicos mixins creados son dos utilidades simples en `scss/tools/_mq.scss`:
- `from($breakpoint)` → genera `@media (min-width: ...)`.
- `until($breakpoint)` → genera `@media (max-width: ...)`.

**3. Estructura de capas ITCSS**
Los parciales se importan en `scss/main.scss` siguiendo el orden de especificidad creciente de ITCSS (Settings → Generic → Elements → Objects → Components), lo que evita conflictos de especificidad y mantiene el CSS compilado predecible.

**4. ¿Por qué no se ha necesitado más de Sass?**
El proyecto no requiere lógica de preprocesador avanzada porque:
- Los temas (claro/oscuro) se resuelven con `light-dark()` en CSS nativo.
- Las container queries y media queries se escriben directamente con los mixins sencillos de `tools/`.
- Cada componente es autónomo en su propio parcial, sin necesidad de compartir lógica compleja entre ellos.

En resumen: Sass se usa como **organizador de parciales y compilador a CSS**, no como lenguaje de programación con lógica avanzada, porque las capacidades nativas de CSS (custom properties, `clamp()`, `light-dark()`, container queries) ya cubren las necesidades del diseño.

---

## Del sistema al código

### Tokens que sobraron

Se definieron en Figma y se llevaron a código, pero **no se usaron o se usaron muy poco**:

- **`--primitive-color-on-error-light` y `--primitive-color-on-error-dark`**: ambos valen `#ff0000` (rojo puro). Se definieron como tokens semánticos de error, pero en la práctica se usó más bien el color de borde o el fondo de los mensajes de error directamente, sin aprovechar del todo este token. Además, el rojo puro no cumple bien los requisitos de contraste en modo claro sobre fondo blanco.
- **`--primitive-color-on-surface-error` y `--primitive-color-on-surface-error-dark`**: también rojo puro, pensado como superficie de error, pero no llegó a aplicarse en ningún componente visible de forma consistente.
- **`--color-on-border-hover`**: definido en tokens pero no se utilizó en ningún componente real; el borde de hover del botón y de los inputs usa directamente `--color-on-border` o `--color-on-button-hover`.

### Tokens que faltaron

Se echaron en falta durante la implementación:

- **Token de elevación / sombra**: no existe ningún token de `box-shadow` o elevación. En el archivo de tokens queda el comentario `/*no uso elevación*/`, pero sí se notó la falta al querer dar profundidad a tarjetas (`.ruta__cuerpo`, `.detalle__cuerpo`) o al botón secundario en modo claro.
- **Token de borde secundario o de foco más sutil**: el foco visible usa `--color-on-focus`, que es un azul muy saturado; habría sido útil un token intermedio para estados menos críticos.
- **Token de fondo para estados vacíos o placeholders**: no hay un color dedicado a estados "vacío" o "deshabilitado suave" más allá de reutilizar `--color-on-background`.

### Cambios realizados en Figma

Para ajustar el sistema al código se hicieron los siguientes cambios en Figma:

1. **Color de error**: se dejó el rojo en Figma como referencia, pero en código se usó un tono algo más apagado o se combinó con bordes para mejorar la accesibilidad, ya que el rojo puro de los primitivos no pasaba pruebas de contraste en modo claro.
2. **Elevación**: se añadió mentalmente en Figma la necesidad de una sombra suave para tarjetas y botones flotantes, pero al no haber token se resolvió con `border` y `background` en lugar de `box-shadow`.
3. **Colores de borde-hover**: en Figma se tenía previsto un color de borde distinto para estados de hover, pero al implementar se decidió reutilizar `--color-on-button-hover` para mantener el sistema más simple y evitar tokens huérfanos.

En definitiva, el sistema de tokens de Figma estaba sobredimensionado en colores de error y faltaba en elevación/sombras, por lo que el código se adaptó usando lo disponible y dejando los tokens sobrantes definidos pero sin uso activo.

---

## Componentes

A continuación se listan todos los componentes construidos, sus variantes (modificadores BEM que cambian solo tokens) y sus estados (pseudo-clases y atributos). Cada componente vive en su propio parcial dentro de `scss/components/`.

### 1. Button (`.button`)
**Archivo:** `scss/components/_button.scss`

**Variantes (cambian solo tokens de componente):**
- `.button--pequeno`: reduce padding y tamaño de fuente.
- `.button--secundario`: fondo transparente, mismo hover que el por defecto.
- `.button--activo`: borde cambia a `--color-on-text` (indica página actual).

**Estados:**
- `:hover` → fondo cambia a `--button-bg-hover`.
- `:focus-visible` → anillo de `--color-on-focus`.
- `:disabled` y `[aria-disabled="true"]` → fondo y borde desactivados, opacidad reducida, cursor `not-allowed`.

**Partes:**
- `.button__icono`: icono que se escala con el texto (`0.9em`).

---

### 2. Tarjeta de ruta (`.ruta`)
**Archivo:** `scss/components/_ruta.scss`

**Variantes:** No tiene modificadores BEM; es una tarjeta única que se adapta mediante container query.

**Estados:**
- `.ruta__enlace:focus-visible` → anillo alrededor de toda la tarjeta (`outline` en `--color-on-border`).
- `@container ruta (min-width: 28rem)` → pasa de apilado (imagen arriba) a lado a lado (imagen izquierda, texto derecha).
- `@container ruta-cuerpo (max-width: 18rem)` → iconos y datos bajan debajo cuando el cuerpo es muy estrecho.

**Partes:**
- `.ruta__img` (imagen con borde solo en la imagen)
- `.ruta__cuerpo` (cuadro de texto con container query propia)
- `.ruta__titulo`, `.ruta__nivel`, `.ruta__descripcion`
- `.ruta__iconos`, `.ruta__icono`
- `.ruta__datos`, `.ruta__distancia`, `.ruta__tiempo`
- `.ruta__enlace` (enlace estirado que cubre toda la tarjeta)

---

### 3. Detalle de ruta (`.detalle-ruta`)
**Archivo:** `scss/components/_detalle-ruta.scss`

**Variantes:** No tiene modificadores BEM.

**Estados:**
- `.detalle-ruta__volver`: botón siempre delgado (`block-size: 2rem`), texto normal, padding horizontal para alargar.
- `.detalle__img`, `.detalle__nivel`, `.detalle__icono`: `transition: none` con `prefers-reduced-motion: reduce`.
- `@container detalle-cuerpo (max-width: 20rem)` → iconos y datos se reordenan en móvil estrecho.
- `@media (min-width: 48rem)` → imagen a la izquierda, texto a la derecha.

**Partes:**
- `.detalle-ruta__volver` (botón "Volver")
- `.detalle__img`, `.detalle__cuerpo`
- `.detalle__titulo`, `.detalle__nivel`, `.detalle__intro`
- `.detalle__tramos`, `.tramo`, `.tramo__titulo`, `.tramo__distancia`, `.tramo__texto`
- `.detalle__iconos`, `.detalle__icono`
- `.detalle__datos`, `.detalle__distancia`, `.detalle__tiempo`

---

### 4. Cuenta (`.cuenta`)
**Archivo:** `scss/components/_cuenta.scss`

**Variantes:** Ninguna.

**Partes:**
- `.cuenta__titulo`

---

### 5. Formulario (`.formulario`)
**Archivo:** `scss/components/_formulario.scss`

**Variantes:** Ninguna.

**Partes:**
- `.formulario__titulo`
- `.formulario__cambio` (texto de "¿Eres nuevo?" / "¿Ya tienes cuenta?")
- `.formulario__acciones` (botones alineados a la derecha)
- `.formulario__aviso` (oculto si está vacío)

---

### 6. Campo (`.campo`)
**Archivo:** `scss/components/_campo.scss`

**Variantes:** Ninguna (usa `.campo--` no definido; se diferencia por tipo de input).

**Estados:**
- `.campo__input:hover` → borde cambia a `--color-on-border`.
- `.campo__input:focus-visible` → anillo de `--color-on-focus`.
- `.campo__input[aria-invalid="true"]` → borde rojo (`--color-on-error`).
- `.campo__error:empty` → `display: none`.
- `.campo__check:focus-visible` → anillo de foco.

**Partes:**
- `.campo__etiqueta`
- `.campo__input` (texto, email, tel, date, password, select, textarea, checkbox)
- `.campo__ayuda`
- `.campo__error`
- `.campo__casilla` (contenedor del checkbox + label)
- `.campo__check`
- `.campo-grupo` (agrupación de campos, ej. contraseñas)
- `.campo-grupo__leyenda`

---

### 7. Usuarios (`.usuarios`)
**Archivo:** `scss/components/_usuarios.scss`

**Variantes:** Ninguna.

**Partes:**
- `.usuarios__titulo`
- `.usuarios__lista`
- `.usuarios__item`
- `.usuarios__nombre`

---

### 8. Cabecera (`.cabecera`)
**Archivo:** `scss/objects/_cabecera.scss` (objeto de layout, tratado como componente de cabecera)

**Estados:**
- `.cabecera__enlace:focus-visible` → anillo de `--color-on-focus`.
- `@media (min-width: 30rem)` y `@media (min-width: 48rem)` → iconos y botones crecen con el ancho.
- `prefers-reduced-motion: reduce` → transiciones desactivadas.

**Partes:**
- `.cabecera__barra` (fila superior: logo + acciones)
- `.cabecera__acciones` (botón tema + cuenta)
- `.cabecera__enlace` (logo y cuenta como enlaces circulares)
- `.cabecera__icono` (imagen de logo o cuenta, tamaño variable)
- `.cabecera__rutas` y `.cabecera__lista` (navegación de tipos de ruta)

---

### Resumen de contenedores de componentes

| Componente | Archivo | Variantes BEM | Estados principales |
|------------|---------|---------------|---------------------|
| Button | `_button.scss` | `--pequeno`, `--secundario`, `--activo` | `:hover`, `:focus-visible`, `:disabled`, `[aria-disabled]` |
| Ruta | `_ruta.scss` | — | `:focus-visible` en enlace, container queries |
| Detalle-ruta | `_detalle-ruta.scss` | — | `:focus-visible`, `prefers-reduced-motion`, container query |
| Cuenta | `_cuenta.scss` | — | — |
| Formulario | `_formulario.scss` | — | `:empty` en aviso |
| Campo | `_campo.scss` | — | `:hover`, `:focus-visible`, `[aria-invalid]`, `:empty` |
| Usuarios | `_usuarios.scss` | — | — |
| Cabecera | `_cabecera.scss` | — | `:focus-visible`, `prefers-reduced-motion`, breakpoints |

---

## Diseño adaptable

### Breakpoints y por qué

Los breakpoints están definidos como variables Sass en `scss/tools/_breakpoints.scss`:

| Variable | Valor | Equivalente px | Uso |
|----------|-------|----------------|-----|
| `$bp-sm` | `30rem` | 480 px | Cabecera: iconos y botones crecen un poco en móviles grandes y tabletas pequeñas. |
| `$bp-md` | `48rem` | 768 px | Cabecera: iconos y botones más grandes; listado de rutas pasa a 2 columnas; detalle de ruta pone imagen a la izquierda; imagen central ocupa todo el ancho en móvil. |

**Justificación de cada breakpoint:**

- **30rem (480 px):** En la cabecera, los iconos del logo y la cuenta pasan de `3rem` a `4rem`, y el botón de tema pasa de `1rem` a `1.25rem`. Es el punto donde en un móvil grande ya hay suficiente ancho para que los elementos no se vean demasiado pequeños, pero aún no es una tableta completa.

- **48rem (768 px):** Es el salto a escritorio. En la cabecera los iconos llegan a `6rem` y el botón a `1.5rem`. En el listado de rutas (`.rutas-recientes__lista--dos-columnas`) se activa `grid-template-columns: repeat(2, 1fr)` para mostrar dos tarjetas por fila. En el detalle de ruta (`.detalle`) la imagen pasa a estar a la izquierda del texto en lugar de arriba. En la imagen central (`.imagen-principal`) deja de tener `max-inline-size: 60%` y pasa a `100%` en pantallas más estrechas.

Ambos breakpoints se aplican a través del mixin `from()` definido en `scss/tools/_mq.scss`, por ejemplo:

```scss
@include from($bp-sm) {
  .cabecera { ... }
}
```

### Container query

El componente que usa container query es **la tarjeta de ruta (`.ruta`)**, definida en `scss/components/_ruta.scss`. No depende del ancho de la pantalla, sino del ancho de su propio contenedor (`.rutas-recientes__item`), lo que permite que la tarjeta se adapte tanto si está en el listado principal como en un lateral estrecho.

**Container queries activas en `.ruta`:**

- `@container ruta (min-width: 28rem)` → cuando el contenedor de la tarjeta tiene al menos 28rem de ancho, la tarjeta pasa de apilado (imagen arriba, texto abajo) a lado a lado (imagen izquierda, texto derecha), y la imagen llena su celda con `block-size: 100%`.
- `@container ruta-cuerpo (max-width: 18rem)` → cuando el cuadro de texto es muy estrecho, los iconos y los datos se reordenan para ocupar el ancho completo y alinearse a la izquierda.

**Container query en `.detalle` (detalle de ruta):**

- `@container detalle-cuerpo (max-width: 20rem)` → cuando el cuadro de texto del detalle es estrecho, los iconos y los datos se apilan debajo del título en lugar de quedar al lado.

Esto permite reutilizar la misma tarjeta de ruta en contextos de distinto ancho sin necesidad de media queries globales.

---

## Modo oscuro

### Colores ajustados al comprobar las pantallas en oscuro

Al revisar la aplicación en modo oscuro (tanto con `data-theme="dark"` como con el conmutador del sistema), se ajustaron los siguientes colores semánticos para que el fondo no molestara en entornos de baja luz o poca visión y la información siguiera siendo legible:

| Token semántico | Valor claro | Valor oscuro | Motivo del ajuste en oscuro |
|-----------------|-------------|--------------|------------------------------|
| `--color-on-background` | `#C9C9C9` | `#595959` | Gris medio oscuro en lugar de negro puro: reduce el contraste excesivo y la fatiga visual en pantallas oscuras, manteniendo legibilidad sin ser una fuente de luz molesta. |
| `--color-on-text` | `#000000` | `#FFFFFF` | Blanco puro para contraste máximo sobre el fondo oscuro. |
| `--color-on-button` | `#72A779` | `#234428` | Verde muy oscuro para botones: visible pero no demasiado brillante, evita que los botones "brillen" en la oscuridad. |
| `--color-on-border` | `#93639B` | `#A44AB2` | Morado medio: suficiente para delimitar tarjetas y campos sin crear ruido visual. |
| `--color-on-focus` | `#0B3C5D` | `#65F5FD` | Cian brillante: el anillo de foco debe destacar claramente sobre fondos oscuros para navegación por teclado. |
| `--color-on-button-hover` | `#5E9166` | `#2F5A35` | Verde más oscuro en hover: feedback sutil sin exceso de brillo. |
| `--color-on-border-hover` | `#7A4A83` | `#C06FCE` | Morado claro en hover: ligero realce que no cansa la vista. |

### Otros ajustes para baja luz y accesibilidad

- **Sin negro puro (`#000000`) como fondo:** ni en modo claro ni en oscuro se usa negro absoluto como color de fondo principal, evitando el "efecto túnel" en entornos con poca luz.
- **Transiciones cortas:** todas las animaciones y transiciones usan `150ms` o `300ms` con `ease-in-out`, y se desactivan por completo cuando el usuario activa `prefers-reduced-motion: reduce`.
- **Contraste mínimo:** los colores de texto sobre fondos oscuros se mantienen en blanco o tonos muy claros para cumplir con los requisitos de contraste WCAG en modo oscuro.
- **Superficies elevadas más claras:** las tarjetas (`.ruta__cuerpo`, `.detalle__cuerpo`) usan `--primary` (morado medio en oscuro) para separarse visualmente del fondo sin necesidad de sombras agresivas.


