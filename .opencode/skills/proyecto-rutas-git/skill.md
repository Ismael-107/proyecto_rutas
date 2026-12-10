# Skill: proyecto-rutas-git

## Descripción
Flujo de trabajo con Git y GitHub para el proyecto **proyectoRutas**. Cada vez que el usuario realice commits y push al repositorio remoto, el asistente debe:
1. Confirmar que ha recibido la notificación del commit/push.
2. Mostrar un resumen de los cambios realizados (qué archivos se modificaron, añadieron o eliminaron).
3. Explicar qué realizan las funciones modificadas o añadidas (qué hacen, parámetros, valor de retorno, efecto secundario).

## Reglas para commits y pushes

### Cuando el usuario avisa de un commit o push
El usuario puede avisarte de varias formas:
- Ejecutando `git commit` / `git push` en la terminal y comentándolo en el chat.
- Pegando el output de `git status`, `git diff`, `git log` o `git push`.
- Diciéndote simplemente "he hecho commit" o "he subido los cambios".

### Acción requerida del asistente
Cada vez que se confirme un commit o push, debes responder con:

1. **Confirmación** de recepción (ej. "Recibido: commit/push realizado en rama X").
2. **Resumen de cambios**:
   - Archivos modificados, añadidos o eliminados.
   - Número de insertions y deletions si se conoce.
   - Mensaje del commit.
3. **Explicación de funciones**:
   - Para cada archivo JS modificado/añadido: lista las funciones exportadas y qué hace cada una (propósito, parámetros, valor de retorno, efectos secundarios).
   - Para cada archivo SCSS modificado: qué estilos/componentes se tocaron.
   - Para cada archivo HTML modificado: qué secciones o componentes se cambiaron.

### Ejemplo de formato de respuesta

```
## ✅ Commit/push recibido

**Rama:** main
**Commit:** a1b2c3d - "feat: añadir validación de fecha de nacimiento"

**Cambios:**
- `js/validacion.js` (+25/-0) → añadida
- `js/registro.js` (+12/-3) → modificado
- `scss/components/_registro.scss` (+40/-0) → añadido

**Explicación de funciones:**

### `js/validacion.js`
- `validarFechaNacimiento(valor, edadMinima = 16)` → valida que la fecha sea real, no futura y que el usuario tenga al menos `edadMinima` años. Devuelve `null` si es válida o un mensaje de `string` si hay error. No toca el DOM.

### `js/registro.js`
- `modoRegistro(user = null)` → inicializa el formulario en modo crear o editar. Rellena los campos si se pasa un usuario, oculta contraseñas en edición.
```

## Convenciones de commit recomendadas
Sugiere al usuario usar mensajes tipo Conventional Commits:
- `feat:` nueva funcionalidad
- `fix:` corrección de error
- `style:` cambios de estilo (CSS/SCSS)
- `refactor:` refactorización sin cambiar comportamiento
- `docs:` documentación

## Antes de terminar
Si el usuario va a hacer commit/push, recuérdale que:
- El SCSS debe compilar sin errores (`npx sass scss/main.scss css/main.css`).
- No debe haber `console.log` de depuración olvidados.
- Los archivos compilados en `css/` no deben editarse a mano.
