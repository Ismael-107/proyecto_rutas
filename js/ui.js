// ui.js
// Todo lo que crea o modifica elementos del DOM de forma reutilizable.
import { leerTexto, guardarTexto } from "./preferencias.js";
import { obtenerTipo } from "./rutas.js";
 
/* ---------- Tema claro / oscuro ---------- */
 
export function iniciarTema() {
  const toggleBtn = document.getElementById("theme-toggle");
  const html = document.documentElement;
 
  const temaGuardado = leerTexto("theme");
  if (temaGuardado) {
    html.setAttribute("data-theme", temaGuardado);
  } else {
    // Por defecto la aplicación arranca en modo claro
    html.setAttribute("data-theme", "light");
    guardarTexto("theme", "light");
  }
 
  if (!toggleBtn) {
    console.warn('No se encontró el botón con id="theme-toggle"');
    return;
  }
 
  toggleBtn.addEventListener("click", () => {
    const actual = html.getAttribute("data-theme") || "light";
    const nuevo = actual === "light" ? "dark" : "light";
 
    html.setAttribute("data-theme", nuevo);
    guardarTexto("theme", nuevo);
  });
}
 
/* ---------- Helpers genéricos ---------- */
 
export function crearElemento(etiqueta, texto = "") {
  const nodo = document.createElement(etiqueta);
  nodo.textContent = texto;
  return nodo;
}
 
export function crearBoton(texto, accion, id) {
  const boton = crearElemento("button", texto);
  boton.type = "button";
  if (accion) boton.dataset.accion = accion;
  if (id !== undefined) boton.dataset.id = id;
  return boton;
}
 
// Muestra (o limpia) el error de un campo de formulario.
export function mostrarError(campo, texto) {
  campo.setAttribute("aria-invalid", texto ? "true" : "false");
  const caja = document.querySelector(`#${campo.id}-error`);
  if (caja) caja.textContent = texto || "";
}

// Retrasa una función hasta que pasen `ms` sin nuevas llamadas.
// Sirve para no lanzar una petición por cada tecla pulsada.
export function retrasar(funcion, ms = 300) {
  let temporizador;
  return (...args) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => funcion(...args), ms);
  };
}

/* ---------- Estados: cargando / error / vacío ---------- */
 
// Crea un <p> oculto junto a un elemento de referencia donde se mostrarán los estados.
export function crearZonaEstado(referencia, posicion = "beforebegin") {
  const zona = document.createElement("p");
  zona.hidden = true;
  referencia.insertAdjacentElement(posicion, zona);
  return zona;
}
 
// Texto vacío = ocultar la zona. esError = true -> role="alert" y data-estado="error".
export function mostrarEstado(zona, texto = "", esError = false) {
  zona.textContent = texto;
  zona.hidden = !texto;
  zona.setAttribute("role", esError ? "alert" : "status");
  zona.dataset.estado = esError ? "error" : "info";
}
 
/* ---------- Rutas ---------- */
 
export function pintarRutas(contenedor, listaRutas, tipos, mensajeVacio = "No hay rutas que mostrar.") {
  if (!contenedor) return;
  contenedor.innerHTML = "";
 
  if (listaRutas.length === 0) {
    contenedor.append(crearElemento("p", mensajeVacio));
    return;
  }
 
  listaRutas.forEach((ruta) => {
    const categoria = obtenerTipo(tipos, ruta.tipoId);
    const tarjeta = document.createElement("article");
    tarjeta.classList.add("tarjeta");
    tarjeta.innerHTML = `
      <h2>${ruta.nombre}</h2>
      <p><strong>Tipo:</strong> ${categoria.nombre}</p>
      <p><strong>Distancia:</strong> ${ruta.distancia} km</p>
      <p><strong>Duración:</strong> ${ruta.tiempo} horas</p>
      <p><strong>Dificultad:</strong> ${ruta.dificultad}/3</p>
    `;
    const enlace = crearElemento("a", "Ver detalle");
      enlace.href = `/ruta/${ruta.id}`;
      enlace.className = "button";
      if (document.getElementById(`vista-ruta-detalle-${ruta.id}`)) tarjeta.append(enlace);
    contenedor.appendChild(tarjeta);
  });
}
 
export function pintarResumen(contenedor, datos) {
  if (!contenedor) return;
  contenedor.replaceChildren(
    crearElemento("p", `Rutas: ${datos.rutas} / Km: ${datos.km}`)
  );
}
 
// Botones de filtro por tipo. alFiltrar recibe el id del tipo, o null para "Todas".
export function crearBotonesFiltro(contenedor, tipos, alFiltrar) {
  if (!contenedor) return;
  contenedor.replaceChildren();

  [{ id: null, nombre: "Todas" }, ...tipos].forEach((opcion) => {
    const btn = crearBoton(opcion.nombre);
    btn.dataset.tipo = opcion.id ?? "";
    btn.addEventListener("click", () => alFiltrar(opcion.id));
    contenedor.appendChild(btn);
  });
  marcarFiltroActivo(contenedor, null);
}

// Marca con aria-pressed el botón del filtro que está activo.
export function marcarFiltroActivo(contenedor, idTipo) {
  if (!contenedor) return;
  const activo = idTipo === null ? "" : String(idTipo);
  contenedor.querySelectorAll("button").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.tipo === activo));
  });
}
 
// Botón "Ver más / Ocultar" de las rutas ya escritas en el HTML.
export function activarDetallesRutas(articulos, listaRutas, tipos) {
  articulos.forEach((articulo, indice) => {
    const boton = articulo.querySelector("button");
    const ruta = listaRutas[indice];
    if (!boton || !ruta) return;
 
    boton.addEventListener("click", () => {
      const detalles = articulo.querySelector(".detalles");
 
      if (detalles) {
        detalles.remove();
        boton.textContent = "Ver más";
        return;
      }
 
      const categoria = obtenerTipo(tipos, ruta.tipoId);
      const nuevo = document.createElement("div");
      nuevo.classList.add("detalles");
      nuevo.innerHTML = `
        <p>Nombre: ${ruta.nombre}</p>
        <p>Tipo: ${categoria.nombre}</p>
        <p>Distancia: ${ruta.distancia} km</p>
        <p>Duración: ${ruta.tiempo} horas</p>
        <p>Dificultad: ${ruta.dificultad}/3</p>
      `;
      articulo.appendChild(nuevo);
      boton.textContent = "Ocultar";
    });
  });
}

/* ---------- Cabecera de sesión ---------- */
export function pintarCabeceraSesion(sesion) {
  const nombre = document.querySelector("#sesion-nombre");
  const salir = document.querySelector("#cerrar-sesion");
  const enlace = document.querySelector("#enlace-acceso");

  if (nombre) {
    nombre.textContent = sesion ? `Hola, ${sesion.usuario}` : "";
    nombre.hidden = !sesion;
  }
  if (salir) salir.hidden = !sesion;
  if (enlace) enlace.hidden = Boolean(sesion);
}