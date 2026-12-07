// contacto.js
// Formulario "solicitud de ruta" (antes estaba al final de validacion.js).
import { validarTelefono } from "./validacion.js";
import { leer, guardar, eliminar } from "./almacen.js";
import { mostrarError, crearElemento, crearBoton } from "./ui.js";

const CLAVE_MENSAJES = "mensajesRutas";
const CLAVE_USUARIO = "usuarioRuta";
const DURACION = 30 * 24 * 60 * 60 * 1000; // 30 días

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

  const camposTocados = new Set();
  const campos = [nombre, email, telefono, motivo, mensaje].filter(Boolean);

  /* ---------- Validación ---------- */

  function validarCampo(campo) {
    if (campo === telefono) {
      telefono.setCustomValidity(validarTelefono(telefono.value, llamada.checked) || "");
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
    contador.textContent = `${mensaje.value.length} / 500 caracteres`;
  });

  /* ---------- Mensajes guardados ---------- */

  const obtenerMensajes = () => {
    const datos = leer(CLAVE_MENSAJES, []);
    return Array.isArray(datos) ? datos : [];
  };

  function mostrarMensajes() {
    const mensajes = obtenerMensajes();
    listaMensajes.replaceChildren();

    if (mensajes.length === 0) {
      listaMensajes.appendChild(
        crearElemento("p", "Todavía no has enviado ninguna solicitud.")
      );
      return;
    }

    mensajes.forEach((m, indice) => {
      const tarjeta = document.createElement("article");
      const boton = crearBoton("Borrar");

      boton.addEventListener("click", () => {
        const actualizados = obtenerMensajes();
        actualizados.splice(indice, 1);
        guardar(CLAVE_MENSAJES, actualizados);
        mostrarMensajes();
      });

      tarjeta.append(
        crearElemento("h3", m.motivo),
        crearElemento("p", `Nombre: ${m.nombre}`),
        crearElemento("p", `Correo: ${m.email}`),
        crearElemento("p", `Mensaje: ${m.mensaje}`),
        boton
      );
      listaMensajes.appendChild(tarjeta);
    });
  }

  /* ---------- Datos del usuario recordados 30 días ---------- */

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

  formulario.addEventListener("submit", (evento) => {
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

    const mensajes = obtenerMensajes();
    mensajes.push(solicitud);
    guardarDatosUsuario(solicitud.nombre, solicitud.email);
    guardar(CLAVE_MENSAJES, mensajes);

    formulario.reset();
    camposTocados.clear();
    campos.forEach((campo) => {
      campo.removeAttribute("aria-invalid");
      mostrarError(campo, "");
      campo.removeAttribute("aria-invalid");
    });
    telefono.setCustomValidity("");
    contador.textContent = "0 / 500 caracteres";

    mostrarMensajes();
    recuperarDatosUsuario();
  });

  mostrarMensajes();
  recuperarDatosUsuario();
}
