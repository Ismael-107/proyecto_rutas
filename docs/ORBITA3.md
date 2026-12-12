# Órbita 3: maquetación de Master Routs

## Enlaces

| Qué | Enlace |
|---|---|
| Aplicación publicada | [pagina desplegada](https://ismael-107.github.io/proyecto_rutas/index.html)|
| Página de componentes | [pagina de componentes](https://ismael-107.github.io/proyecto_rutas/html/componentes) |
| Archivo de Figma (versión "Entrega Órbita 2") | [archivo figma](../Plantilla_de_figma(Master_20Routs).fig) |

## Decisiones

**Sass.**
- **Qué se usó además de los parciales:** Dart Sass como compilador y organizador, con arquitectura ITCSS.
- **Qué no se ha necesitado y por qué:** no se usaron mixins complejos, funciones, @extend, bucles ni variables Sass ($) porque las variables CSS nativas (--token) en settings/_tokens.scss cubren los tokens, y solo se crearon dos mixins sencillos en tools/_mq.scss (from() y until()) para media queries.
- **Justificación:** light-dark() para temas, clamp() para tipografía fluida, container queries nativas, etc.

**Del sistema al código.**
- **Qué me faltaron:** En el figma me faltaron tokens de espacios asi que tuve que agregar mas tipos junto a la necesidad de utilizar mas colores para otros apartados.
- **Qué me sobro:** Algunos tokens secundarios como bordes secuntarios o un foco mas sutil, y no se utilizaron las elevaciones ni los tokens de sombras.

**Componentes.** Cuáles tienes, con sus variantes y estados.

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

**Diseño adaptable.** 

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

**Modo oscuro.**
Colores ajustados para modo oscuro:
- --color-on-background: #C9C9C9 → #595959 (gris medio oscuro, no negro puro)
- --color-on-text: #000000 → #FFFFFF (blanco puro para contraste máximo)
- --color-on-button: #72A779 → #234428 (verde muy oscuro, no brillante)
- --color-on-border: #93639B → #A44AB2 (morado medio, sin ruido visual)
- --color-on-focus: #0B3C5D → #65F5FD (cian brillante para foco de teclado)
- --color-on-button-hover: #5E9166 → #2F5A35 (hover sutil)
- --color-on-border-hover: #7A4A83 → #C06FCE (morado claro en hover)

Otros ajustes para baja luz:
- Sin negro puro como fondo en ningún modo
- Transiciones cortas (150ms/300ms) y prefers-reduced-motion
- Contraste mínimo WCAG en modo oscuro
- Superficies elevadas con --primary en lugar de sombras agresivas

## Uso de IA y pendientes
**Uso de la Inteligencia Artificial**
- Modelo usado: Claude code
- Proposito de uso: Poder realizar tareas tediosas como la creacion de varias rutas con sus detalles junto a un uso didactico y educativo para aprender el correcto uso de las variables, estructura, funciones y orden jerarquico de la cascada.
- beneficios: Aprender a usar (Sass, ITCSS y BEM), realizar una maquetacion concreta y con distintos modos dependiendo de los tamaños de la pantalla, aprovechar el uso de Sass para mejor organizacion de los componentes y objetos, la importancia de una base solida de semandica para el orden del html y no hacer repetitivo el uso de un solo componente.
[Enlace al changelog](/docs/CHANGELOG.md)

**Pendientes**
- Realizar inicio de sesion y creacion de cuenta desde cualquier pagina mediante una ventana emergente con la que tu puedes registrarte e iniciar sesion.
- Al estar en inicio de sesion la imagen de cuenta inactiva pasa a activa.
- Realizar rutas en el mapa interactivo.
- Poder agregar tus rutas a favoritos.