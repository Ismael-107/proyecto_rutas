// contacto.js
// Formulario "solicitud de ruta" (antes estaba al final de validacion.js).
import { validarTelefono,validarEmail, validarUsuario, validarDescripcion } from "./validacion.js";
import { obtenerTodos, crear, borrar } from "./almacen.js";
import { leer, guardar, eliminar } from "./preferencias.js";
import {
  mostrarError,
  crearElemento,
  crearBoton,
  crearZonaEstado,
  mostrarEstado
} from "./ui.js";
import { obtenerSesion, alCambiarSesion } from "./sesion.js";

const COLECCION = "mensajes";
const CLAVE_USUARIO = "usuarioRuta"; 
const DURACION = 30 * 24 * 60 * 60 * 1000;

export function iniciarContacto() {
  const formulario = document.querySelector("#formulario-ruta");
  if (!formulario) return;

  const nombre = document.querySelector("#f_nombre");
  const email = document.querySelector("#f_email");
  const telefono = document.querySelector("#f_telefono");
  const llamada = document.querySelector("#f_llamada");
  const motivo = document.querySelector("#f_motivo");
  const mensaje = document.querySelector("#f_mensaje");
  const contador = document.querySelector("#contador-mensaje");
  const listaMensajes = document.querySelector("#lista-mensajes");
  const botonEnviar = formulario.querySelector('[type="submit"]');

  const estadoLista = crearZonaEstado(listaMensajes);
  const estadoEnvio = crearZonaEstado(formulario, "afterend");

  const camposTocados = new Set();
  const campos = [nombre, email, telefono, motivo, mensaje].filter(Boolean);

  /* ---------- Validación ---------- */

  function validarCampo(campo) {
        if (campo === telefono) {
      telefono.setCustomValidity(validarTelefono(telefono.value, llamada.checked) || "");
    }
    if (campo==nombre){
      nombre.setCustomValidity(validarUsuario(nombre.value) || "")
    }
     if (campo === email) {
      email.setCustomValidity(validarEmail(email.value) || "");
    }
    if (campo === motivo) {
      motivo.setCustomValidity(motivo.value === "" ? 'Selecciona un motivo.' : "");
    }
    if (campo === mensaje) {
      const { valido, error } = validarDescripcion(mensaje.value, { min: 10, max: 500 });
      mensaje.setCustomValidity(error || "");
    }
    const valido = campo.checkValidity();
    mostrarError(campo, valido ? "" : campo.validationMessage);
    return valido;
  }

  campos.forEach((campo) => {
    campo.addEventListener("blur", () => {
      camposTocados.add(campo);
      validarCampo(campo);
    });
    campo.addEventListener("input", () => {
      if (camposTocados.has(campo)) validarCampo(campo);
    });
  });

  llamada.addEventListener("change", () => {
    camposTocados.add(telefono);
    validarCampo(telefono);
  });

  mensaje.addEventListener("input", () => {
    const { longitud, error } = validarDescripcion(mensaje.value, { min: 10, max: 500 });
    contador.textContent = `${longitud} / 500 caracteres`;
    if (error) {
      contador.style.color = "var(--color-error, #b3261e)";
    } else {
      contador.style.color = "";
    }
  });

  /* ---------- Mensajes guardados (API) ---------- */

  async function mostrarMensajes() {
    mostrarEstado(estadoLista, "Cargando solicitudes...");
    listaMensajes.replaceChildren();

    let mensajes;
    try {
      mensajes = await obtenerTodos(COLECCION);
    } catch (error) {
      mostrarEstado(estadoLista, `No se pudieron cargar las solicitudes: ${error.message}`, true);
      return;
    }
    mostrarEstado(estadoLista, "");

    if (mensajes.length === 0) {
      listaMensajes.appendChild(
        crearElemento("p", "Todavía no has enviado ninguna solicitud.")
      );
      return;
    }

    const sesion = obtenerSesion();
    mensajes.forEach((m) => {
      const tarjeta = document.createElement("article");
      const boton = crearBoton("Borrar");

      boton.addEventListener("click", async () => {
        if (!obtenerSesion()) {
          mostrarEstado(estadoLista, "Debes iniciar sesión para borrar solicitudes.", true);
          return;
        }
        boton.disabled = true;
        try {
          await borrar(COLECCION, m.id);
          await mostrarMensajes();
        } catch (error) {
          boton.disabled = false;
          mostrarEstado(estadoLista, `No se pudo borrar la solicitud: ${error.message}`, true);
        }
      });

      tarjeta.append(
        crearElemento("h3", m.motivo),
        crearElemento("p", `Nombre: ${m.nombre}`),
        crearElemento("p", `Correo: ${m.email}`),
        crearElemento("p", `Mensaje: ${m.mensaje}`),
        ...(sesion ? [boton] : []) // borrar solo con sesión iniciada
      );
      listaMensajes.appendChild(tarjeta);
    });
  }

  /* ---------- Datos del usuario recordados 30 días (navegador) ---------- */

  function guardarDatosUsuario(nombreUsuario, correoUsuario) {
    guardar(CLAVE_USUARIO, {
      nombre: nombreUsuario,
      email: correoUsuario,
      caducidad: Date.now() + DURACION
    });
  }

  function recuperarDatosUsuario() {
    const datos = leer(CLAVE_USUARIO);
    if (!datos) return;

    if (Date.now() > datos.caducidad) {
      eliminar(CLAVE_USUARIO);
      return;
    }
    nombre.value = datos.nombre;
    email.value = datos.email;
  }

  /* ---------- Envío ---------- */

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    let primerIncorrecto = null;
    campos.forEach((campo) => {
      camposTocados.add(campo);
      if (!validarCampo(campo) && !primerIncorrecto) primerIncorrecto = campo;
    });

    if (primerIncorrecto) {
      primerIncorrecto.focus();
      return;
    }

    const solicitud = {
      nombre: nombre.value.trim(),
      email: email.value.trim(),
      telefono: telefono.value.trim(),
      motivo: motivo.selectedOptions[0].textContent,
      mensaje: mensaje.value.trim(),
      llamada: llamada.checked
    };

    botonEnviar.disabled = true;
    mostrarEstado(estadoEnvio, "Enviando solicitud...");

    try {
      await crear(COLECCION, solicitud);
    } catch (error) {
      // Falla el guardado: no se vacía el formulario, se conserva lo escrito.
      mostrarEstado(estadoEnvio, `No se ha podido enviar la solicitud: ${error.message}`, true);
      botonEnviar.disabled = false;
      return;
    }

    // A partir de aquí el guardado ya ha ido bien.
    guardarDatosUsuario(solicitud.nombre, solicitud.email);

    formulario.reset();
    camposTocados.clear();
    campos.forEach((campo) => {
      mostrarError(campo, "");
      campo.removeAttribute("aria-invalid");
    });
    telefono.setCustomValidity("");
    contador.textContent = "0 / 500 caracteres";
    contador.style.color = "";

    mostrarEstado(estadoEnvio, "Solicitud enviada correctamente.");
    botonEnviar.disabled = false;

    recuperarDatosUsuario();
    await mostrarMensajes();
  });

  alCambiarSesion(() => mostrarMensajes());

  mostrarMensajes();
  recuperarDatosUsuario();
}
 
