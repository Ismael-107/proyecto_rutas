// main.js
// Punto de entrada: solo importa los módulos y los pone en marcha.
import { obtenerTodos, obtenerTexto } from "./almacen.js";
import { filtrarPorTipo, calcularResumen } from "./rutas.js";
import {
  iniciarTema,
  pintarRutas,
  pintarResumen,
  crearBotonesFiltro,
  activarDetallesRutas,
  crearZonaEstado,
  mostrarEstado
} from "./ui.js";
import { iniciarRegistro } from "./registro.js";
import { iniciarContacto } from "./contacto.js";
 
const contenedor = document.querySelector("#listado-rutas");
const botonesFiltro = document.querySelector("#boton_filtro");
const resumenArticle = document.querySelector("#resumen-rutas");
const articulos = document.querySelectorAll(
  ".rutas_recientes .ruta1, .rutas_recientes .ruta2, .rutas_recomendadas .ruta1, .rutas_recomendadas .ruta2"
);
 
let tipos = [];
let rutas = [];
 
function mostrar(listaRutas) {
  pintarRutas(contenedor, listaRutas, tipos);
  pintarResumen(resumenArticle, calcularResumen(listaRutas));
}
 
// idTipo === null -> "Todas"
function alFiltrar(idTipo) {
  mostrar(idTipo === null ? rutas : filtrarPorTipo(rutas, idTipo));
}
 
async function iniciarRutas() {
  const referencia = contenedor ?? botonesFiltro ?? articulos[0];
  if (!referencia) return; // esta página no usa rutas
 
  const zona = crearZonaEstado(referencia);
  mostrarEstado(zona, "Cargando rutas...");
 
  try {
    // Las dos peticiones salen a la vez y esperamos a que lleguen ambas.
    [tipos, rutas] = await Promise.all([
      obtenerTodos("tipos"),
      obtenerTodos("rutas")
    ]);
  } catch (error) {
    mostrarEstado(zona, `No se pudieron cargar las rutas: ${error.message}`, true);
    return;
  }
  mostrarEstado(zona, "");
 
  activarDetallesRutas(articulos, rutas, tipos);
  crearBotonesFiltro(botonesFiltro, tipos, alFiltrar);
  if (contenedor) mostrar(rutas);
}
 
// Fichero de texto leído con response.text()
async function cargarAyuda() {
  const caja = document.querySelector("#ayuda-texto");
  if (!caja) return;
 
  const zona = crearZonaEstado(caja);
  mostrarEstado(zona, "Cargando ayuda...");
  try {
    caja.textContent = await obtenerTexto("ayuda.txt");
    mostrarEstado(zona, "");
  } catch (error) {
    mostrarEstado(zona, `No se pudo cargar la ayuda: ${error.message}`, true);
  }
}
 
iniciarTema();
iniciarRutas();
cargarAyuda();
iniciarRegistro();
iniciarContacto();
 
