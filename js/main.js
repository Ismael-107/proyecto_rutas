// main.js
// Punto de entrada: solo importa los módulos y los pone en marcha.
import { tipo, rutas } from "./datos.js";
import { filtrarPorTipo, calcularResumen } from "./rutas.js";
import {
  iniciarTema,
  pintarRutas,
  pintarResumen,
  crearBotonesFiltro,
  activarDetallesRutas
} from "./ui.js";
import { iniciarRegistro } from "./registro.js";
import { iniciarContacto } from "./contacto.js";

let tipos = [];
let rutas = [];

const contenedor = document.querySelector("#listado-rutas");
const botonesFiltro = document.querySelector("#boton_filtro");
const resumenArticle = document.querySelector("#resumen-rutas");
const articulos = document.querySelectorAll(
  ".rutas_recientes .ruta1, .rutas_recientes .ruta2, .rutas_recomendadas .ruta1, .rutas_recomendadas .ruta2"
);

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
}

// Muestra una lista de rutas y actualiza el resumen.
function mostrar(listaRutas) {
  pintarRutas(contenedor, listaRutas);
  pintarResumen(resumenArticle, calcularResumen(listaRutas));
}

// idTipo === null -> "Todas"
function alFiltrar(idTipo) {
  mostrar(idTipo === null ? rutas : filtrarPorTipo(rutas, idTipo));
}

iniciarTema();
activarDetallesRutas(articulos, rutas);
crearBotonesFiltro(botonesFiltro, tipo, alFiltrar);
if (contenedor) mostrar(rutas);

iniciarRegistro();
iniciarContacto();
