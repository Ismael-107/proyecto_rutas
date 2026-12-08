// registro.js
// Formulario de registro y gestión de usuarios (crear / editar / borrar).
import * as v from './validacion.js';
import { obtenerTodos, obtenerPorId, crear, actualizar, borrar } from './almacen.js';
import { mostrarError, crearElemento, crearBoton, crearZonaEstado, mostrarEstado } from './ui.js';
import { obtenerSesion, cerrarSesion, alCambiarSesion } from './sesion.js';

const COLECCION = 'usuarios';

export function iniciarRegistro() {
  const form = document.querySelector('#registro');
  if (!form) return;

  const usuario = document.querySelector('#usuario');
  const email = document.querySelector('#email');
  const password = document.querySelector('#password');
  const confirmar = document.querySelector('#confirmar');
  const nacimiento = document.querySelector('#fecha');
  const terminos = document.querySelector('#terminos');
  const aviso = document.querySelector('#registro-aviso');
  const titulo = document.querySelector('#registro-titulo');
  const botonGuardar = document.querySelector('#registro-guardar');
  const cancelar = document.querySelector('#registro-cancelar');
  const bloquePasswords = document.querySelector('#registro-passwords');
  const lista = document.querySelector('#lista-usuarios');
  const usuariosVacio = document.querySelector('#usuarios-vacio');

  // Zona donde se mostrará "cargando" o el error al listar.
  const estado = crearZonaEstado(lista);
  const avisoSesion = crearZonaEstado(lista);

  const hoyISO = () => {
    const hoy = new Date();
    const local = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  };
  nacimiento.max = hoyISO();

  /* ---------- Validación de campos ---------- */

  const campos = [
    [usuario, () => v.validarUsuario(usuario.value, {
      min: Number(usuario.minLength) || 3,
      max: Number(usuario.maxLength) || 20
    })],
    [email, () => v.validarEmail(email.value)],
    [password, () => v.validarPassword(password.value, {
      min: Number(password.minLength) || 8
    })],
    [confirmar, () => v.validarRepetirPassword(confirmar.value, password.value)],
    [nacimiento, () => v.validarFechaNacimiento(nacimiento.value)],
    [terminos, () => v.validarCondiciones(terminos.checked)]
  ];

  function comprobar(campo, validar) {
    const error = campo.disabled ? null : validar();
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
    campo.addEventListener('change', () => {
      if (campo.dataset.tocado) comprobar(campo, validar);
    });
  });

  password.addEventListener('input', () => {
    if (confirmar.dataset.tocado) comprobar(confirmar, campos[3][1]);
  });

  function validarTodo() {
    let primerIncorrecto = null;
    for (const [campo, validar] of campos) {
      campo.dataset.tocado = 'true';
      const error = comprobar(campo, validar);
      if (error && !primerIncorrecto) primerIncorrecto = campo;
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

  /* ---------- Modo crear / editar ---------- */

  function modoRegistro(user = null) {
    form.reset();
    limpiarErrores();
    form.dataset.editando = user ? user.id : '';
    titulo.textContent = user ? 'Editar usuario' : 'Crear una cuenta';
    botonGuardar.textContent = user ? 'Guardar cambios' : 'Crear cuenta';
    cancelar.hidden = !user;

    // En edición no se solicitan contraseñas: nunca se almacenan.
    bloquePasswords.hidden = Boolean(user);
    password.disabled = Boolean(user);
    confirmar.disabled = Boolean(user);
    password.required = !user;
    confirmar.required = !user;

    if (user) {
      usuario.value = user.usuario;
      email.value = user.email;
      nacimiento.value = user.nacimiento;
      terminos.checked = Boolean(user.terminos);
    }
  }

  /* ---------- Listado (cargando / vacío / error) ---------- */

  async function pintarUsuarios() {
    const sesion = obtenerSesion();
    mostrarEstado(avisoSesion, sesion ? '' : 'Inicia sesión para poder editar o borrar usuarios.');
    mostrarEstado(estado, 'Cargando usuarios...');
    usuariosVacio.hidden = true;
    lista.replaceChildren();

    try {
      const usuarios = await obtenerTodos(COLECCION);
      mostrarEstado(estado, '');
      usuariosVacio.hidden = usuarios.length > 0;

      usuarios.forEach((u) => {
        const li = document.createElement('li');
        const fecha = v.aFecha(u.nacimiento).toLocaleDateString('es-ES');
        li.append(
          crearElemento('strong', u.usuario),
          crearElemento('span', ` · ${u.email} · nacido el ${fecha} `)
        );
        // Los botones de editar y borrar solo se ofrecen con sesión iniciada.
        if (sesion) {
          li.append(
            crearBoton('Editar', 'editar', u.id),
            crearBoton('Borrar', 'borrar', u.id)
          );
        }
        lista.append(li);
      });
    } catch (error) {
      mostrarEstado(estado, `No se pudieron cargar los usuarios: ${error.message}`, true);
    }
  }

  /* ---------- Eventos ---------- */

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (!validarTodo()) return;

    const dato = {
      usuario: usuario.value.trim(),
      email: email.value.trim().toLowerCase(),
      nacimiento: nacimiento.value,
      terminos: terminos.checked
      // Importante: password y confirmar NO se incluyen en el objeto.
    };

    const id = form.dataset.editando;
    botonGuardar.disabled = true; // evita enviar dos veces mientras se espera
    aviso.textContent = 'Guardando...';

    try {
      if (id) {
        await actualizar(COLECCION, id, dato);
        aviso.textContent = 'Usuario actualizado.';
      } else {
        await crear(COLECCION, dato);
        aviso.textContent = 'Cuenta creada correctamente.';
      }
      // Solo si el guardado ha ido bien se vacía el formulario y se refresca la lista.
      modoRegistro();
      await pintarUsuarios();
    } catch (error) {
      if (id && error.status === 404) {
        aviso.textContent = 'No se ha encontrado el usuario que quieres editar.';
        modoRegistro();
        await pintarUsuarios();
      } else {
        // Si falla, NO se toca el formulario: se conserva lo escrito.
        aviso.textContent = `No se han podido guardar los datos: ${error.message}`;
      }
    } finally {
      botonGuardar.disabled = false;
    }
  });

  cancelar.addEventListener('click', () => modoRegistro());

  lista.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;
    const { accion, id } = boton.dataset;

    // Comprobación de comodidad: ocultar botones no protege nada (la API sigue abierta).
    const sesion = obtenerSesion();
    if (!sesion) {
      aviso.textContent = 'Debes iniciar sesión para hacer esto.';
      return;
    }

    try {
      if (accion === 'editar') {
        const user = await obtenerPorId(COLECCION, id);
        modoRegistro(user);
        usuario.focus();
      } else if (accion === 'borrar') {
        const nombre = boton.closest('li').querySelector('strong').textContent;
        if (!confirm(`¿Borrar al usuario «${nombre}»?`)) return;

        await borrar(COLECCION, id);
        if (form.dataset.editando === id) modoRegistro();
        await pintarUsuarios();
        aviso.textContent = 'Usuario borrado.';
        // Si has borrado tu propia cuenta, se cierra la sesión.
        if (String(sesion.id) === id) cerrarSesion();
      }
    } catch (error) {
      aviso.textContent = `No se ha podido completar la acción: ${error.message}`;
    }
  });

  // Al entrar o salir se vuelve a pintar la lista (con o sin botones).
  alCambiarSesion(() => {
    if (!obtenerSesion() && form.dataset.editando) modoRegistro();
    pintarUsuarios();
  });

  modoRegistro();
  pintarUsuarios();
}
