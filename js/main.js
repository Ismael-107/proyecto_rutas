// main.js
// Punto de entrada: solo importa los módulos y los pone en marcha.
import { obtenerTodos } from "./almacen.js";
import { construirParametros, calcularResumen } from "./rutas.js";
import {
  iniciarTema,
  pintarRutas,
  pintarResumen,
  crearBotonesFiltro,
  marcarFiltroActivo,
  activarDetallesRutas,
  crearZonaEstado,
  mostrarEstado,
  retrasar,
  pintarCabeceraSesion
} from "./ui.js";
import { iniciarRegistro } from "./registro.js";
import { iniciarContacto } from "./contacto.js";
import { iniciarLogin } from "./login.js";
import { obtenerSesion, cerrarSesion, alCambiarSesion } from "./sesion.js";
import { iniciarCrearRuta } from "./crear-ruta.js";
import { iniciarDetalleRuta } from "./detalle-ruta.js";
import { iniciarRutasRecientes } from "./rutas-recientes.js";
import Router from "./router.js";
const router = new Router();

const contenedor = document.querySelector("#listado-rutas");
const botonesFiltro = document.querySelector("#boton_filtro");
const resumenArticle = document.querySelector("#resumen-rutas");
const buscador = document.querySelector("#buscador");
const selectorOrden = document.querySelector("#orden");
const botonLimpiar = document.querySelector("#limpiar-filtros");
const articulos = document.querySelectorAll(
  ".rutas_recientes .ruta1, .rutas_recientes .ruta2, .rutas_recomendadas .ruta1, .rutas_recomendadas .ruta2"
);

let tipos = [];
let zona = null;

// Criterios actuales: se combinan y se mandan juntos al servidor.
const criterios = { texto: "", tipoId: null, orden: "" };

// Cada petición tiene un número. Si llega una respuesta vieja cuando ya hay otra
// más reciente en marcha, se descarta (así un resultado lento no pisa a uno nuevo).
let peticionActual = 0;

async function cargarListado() {
  const numero = ++peticionActual;
  mostrarEstado(zona, "Cargando rutas...");

  try {
    const lista = await obtenerTodos("rutas", construirParametros(criterios));
    if (numero !== peticionActual) return;

    mostrarEstado(zona, "");
    const hayCriterios = criterios.texto.trim() || criterios.tipoId !== null;
    pintarRutas(
      contenedor,
      lista,
      tipos,
      hayCriterios ? "Ninguna ruta coincide con la búsqueda." : "No hay rutas que mostrar."
    );
    pintarResumen(resumenArticle, calcularResumen(lista));
  } catch (error) {
    if (numero !== peticionActual) return;
    mostrarEstado(zona, `No se pudieron cargar las rutas: ${error.message}`, true);
  }
}

function conectarControles() {
  // Filtro por tipo
  crearBotonesFiltro(botonesFiltro, tipos, (idTipo) => {
    criterios.tipoId = idTipo;
    marcarFiltroActivo(botonesFiltro, idTipo);
    cargarListado();
  });

  // Búsqueda mientras se escribe (con un pequeño retraso)
  if (buscador) {
    buscador.addEventListener("input", retrasar(() => {
      criterios.texto = buscador.value;
      cargarListado();
    }, 300));
  } else {
    console.warn('No se encontró el buscador con id="buscador"');
  }

  // Ordenación
  if (selectorOrden) {
    selectorOrden.addEventListener("change", () => {
      criterios.orden = selectorOrden.value;
      cargarListado();
    });
  } else {
    console.warn('No se encontró el selector con id="orden"');
  }

  // Quitar todos los criterios
  if (botonLimpiar) {
    botonLimpiar.addEventListener("click", () => {
      criterios.texto = "";
      criterios.tipoId = null;
      criterios.orden = "";
      if (buscador) buscador.value = "";
      if (selectorOrden) selectorOrden.value = "";
      marcarFiltroActivo(botonesFiltro, null);
      cargarListado();
    });
  }
}

async function iniciarRutas() {
  const referencia = contenedor ?? botonesFiltro ?? articulos[0];
  if (!referencia) return; // esta página no usa rutas

  zona = crearZonaEstado(referencia);
  mostrarEstado(zona, "Cargando rutas...");

  let todasLasRutas;
  try {
    // Los tipos se necesitan siempre. Las rutas completas solo para las tarjetas fijas del HTML.
    [tipos, todasLasRutas] = await Promise.all([
      obtenerTodos("tipos"),
      articulos.length > 0 ? obtenerTodos("rutas") : []
    ]);
  } catch (error) {
    mostrarEstado(zona, `No se pudieron cargar las rutas: ${error.message}`, true);
    return;
  }

  if (articulos.length > 0) activarDetallesRutas(articulos, todasLasRutas, tipos);

  if (contenedor) {
    conectarControles();
    await cargarListado();
  } else {
    mostrarEstado(zona, "");
  }
}

function iniciarCabecera() {
  pintarCabeceraSesion(obtenerSesion());
  alCambiarSesion(() => {
    const sesion = obtenerSesion();
    pintarCabeceraSesion(sesion);

    // Al iniciar sesión se vuelve a la ruta que se intentó visitar (si la hay)
    // o al inicio; al cerrar sesión se vuelve siempre al inicio.
    if (sesion) {
      const destino = router.consumirDestino();
      if (destino) {
        router.navegar(destino);
      }
    } else {
      router.navegar("/");
    }
  });
  document.querySelector("#cerrar-sesion")?.addEventListener("click", (evento) => {
    evento.preventDefault();
    cerrarSesion();
  });
}

// Al arrancar: tema y cabecera son globales. Los módulos de formularios y rutas
// se montan también al inicio; cada uno es defensivo: si sus elementos no están
// en la vista actual (porque está oculta), sale temprano sin hacer nada.
iniciarTema();
iniciarCabecera();
iniciarLogin();
iniciarRegistro();
iniciarContacto();
iniciarCrearRuta();
iniciarDetalleRuta();
iniciarRutasRecientes();
iniciarRutas();

// Luego se pone en marcha el router, que renderiza la vista inicial.
router.iniciar();
