// login.js
// Formulario de acceso simulado: usuario + correo (sin contraseña).
import * as v from './validacion.js';
import { obtenerTodos } from './almacen.js';
import { iniciarSesion, obtenerSesion, alCambiarSesion } from './sesion.js';
import { mostrarError, crearZonaEstado, mostrarEstado } from './ui.js';
 
export function iniciarLogin() {
  const form = document.querySelector('#acceso');
  if (!form) return;
 
  const usuario = document.querySelector('#acceso-usuario');
  const email = document.querySelector('#acceso-email');
  const botonEntrar = form.querySelector('[type="submit"]');
  const aviso = crearZonaEstado(form, 'afterend');
 
  /* ---------- Validación (mismo patrón que el registro) ---------- */
 
  const campos = [
    [usuario, () => v.validarUsuario(usuario.value, {
      min: Number(usuario.minLength) || 3,
      max: Number(usuario.maxLength) || 20
    })],
    [email, () => v.validarEmail(email.value)]
  ];
 
  function comprobar(campo, validar) {
    const error = validar();
    mostrarError(campo, error);
    return error;
  }
 
  campos.forEach(([campo, validar]) => {
    campo.addEventListener('blur', () => {
      campo.dataset.tocado = 'true';
      comprobar(campo, validar);
    });
    campo.addEventListener('input', () => {
      if (campo.dataset.tocado) comprobar(campo, validar);
    });
  });
 
  function validarTodo() {
    let primerIncorrecto = null;
    for (const [campo, validar] of campos) {
      campo.dataset.tocado = 'true';
      if (comprobar(campo, validar) && !primerIncorrecto) primerIncorrecto = campo;
    }
    if (primerIncorrecto) primerIncorrecto.focus();
    return primerIncorrecto === null;
  }
 
  function limpiarErrores() {
    campos.forEach(([campo]) => {
      delete campo.dataset.tocado;
      mostrarError(campo, '');
    });
  }
 
  /* ---------- Envío: pregunta al servidor por ese usuario ---------- */
 
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (!validarTodo()) return;
 
    // Los criterios viajan en la URL: GET /usuarios?usuario=ana&email=ana@ejemplo.com
    const parametros = new URLSearchParams({
      usuario: usuario.value.trim(),
      email: email.value.trim().toLowerCase() // el registro guarda el correo en minúsculas
    });
 
    botonEntrar.disabled = true;
    mostrarEstado(aviso, 'Comprobando acceso...');
 
    try {
      const coincidencias = await obtenerTodos('usuarios', parametros);
 
      if (coincidencias.length === 0) {
        // Mensaje genérico: no se revela si falla el usuario o el correo.
        mostrarEstado(aviso, 'Usuario o correo incorrectos.', true);
        return;
      }
 
      iniciarSesion(coincidencias[0]); // avisa a la cabecera y al resto de módulos
      form.reset();
      limpiarErrores();
    } catch (error) {
      mostrarEstado(aviso, `No se ha podido iniciar sesión: ${error.message}`, true);
    } finally {
      botonEntrar.disabled = false;
    }
  });
 
  /* ---------- Reaccionar a entrar / salir ---------- */
 
  function refrescar() {
    const sesion = obtenerSesion();
    form.hidden = Boolean(sesion);
    mostrarEstado(aviso, sesion ? `Has iniciado sesión como ${sesion.usuario}.` : '');
  }
 
  alCambiarSesion(refrescar);
  refrescar();
}
 
