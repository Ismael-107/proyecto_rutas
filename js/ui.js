// ui.js
// Todo lo que crea o modifica elementos del DOM de forma reutilizable.
import { leerTexto, guardarTexto } from "./preferencias.js";
import { obtenerTipo } from "./rutas.js";
 
/* ---------- Tema claro / oscuro ---------- */
 
export function iniciarTema() {
  const toggleBtn = document.getElementById("theme-toggle");
  const html = document.documentElement;
 
  const temaGuardado = leerTexto("theme");
  if (temaGuardado) html.setAttribute("data-theme", temaGuardado);
 
  if (!toggleBtn) {
    console.warn('No se encontró el botón con id="theme-toggle"');
    return;
  }
 
  toggleBtn.addEventListener("click", () => {
    const sistemaOscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const actual = html.getAttribute("data-theme") || (sistemaOscuro ? "dark" : "light");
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
 
export function pintarRutas(contenedor, listaRutas, tipos) {
  if (!contenedor) return;
  contenedor.innerHTML = "";
 
  if (listaRutas.length === 0) {
    contenedor.append(crearElemento("p", "No hay rutas que mostrar."));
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
    contenedor.appendChild(tarjeta);
  });
}
 
export function pintarResumen(contenedor, datos) {
  if (!contenedor) return;
  contenedor.replaceChildren(
    crearElemento("p", `Rutas: ${datos.rutas} / Km: ${datos.km}`)
  );
}
 
export function crearBotonesFiltro(contenedor, tipos, alFiltrar) {
  if (!contenedor) return;
 
  const btnTodas = crearElemento("button", "Todas");
  btnTodas.addEventListener("click", () => alFiltrar(null));
  contenedor.appendChild(btnTodas);
 
  tipos.forEach((t) => {
    const btn = crearElemento("button", t.nombre);
    btn.addEventListener("click", () => alFiltrar(t.id));
    contenedor.appendChild(btn);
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
 
