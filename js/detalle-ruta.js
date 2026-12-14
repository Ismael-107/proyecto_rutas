// detalle-ruta.js
// Renderiza la vista de detalle de una ruta obteniendo sus datos de la API (db.json).
import { obtenerPorId } from "./almacen.js";

const IMAGEN_DIFICULTAD = {
  "1": { src: "img/facil.png", alt: "Dificultad fácil" },
  "2": { src: "img/intermedio.png", alt: "Dificultad intermedio" },
  "3": { src: "img/complejo.png", alt: "Dificultad compleja" }
};

const IMAGEN_ACCESIBILIDAD = {
  ciclistas: { src: "img/ciclistas.png", alt: "Apta para bicicleta" },
  infantes: { src: "img/infantes.png", alt: "Apta para infantes / niños" },
  movilidad_reducida: { src: "img/movilidad_reducida.png", alt: "Apta para movilidad reducida" }
};

const seccion = document.getElementById("vista-ruta-detalle");

// Elementos del detalle
const elImg = document.getElementById("detalle-img");
const elTitulo = document.getElementById("detalle-titulo");
const elNivel = document.getElementById("detalle-nivel");
const elIntro = document.getElementById("detalle-intro");
const elTramos = document.getElementById("detalle-tramos");
const elIconos = document.getElementById("detalle-iconos");
const elDistancia = document.getElementById("detalle-distancia");
const elTiempo = document.getElementById("detalle-tiempo");

function limpiarDetalle() {
  if (elTitulo) elTitulo.textContent = "";
  if (elNivel) { elNivel.src = ""; elNivel.alt = ""; elNivel.hidden = true; }
  if (elIntro) elIntro.textContent = "";
  if (elTramos) elTramos.innerHTML = "";
  if (elIconos) elIconos.innerHTML = "";
  if (elDistancia) elDistancia.textContent = "";
  if (elTiempo) elTiempo.textContent = "";
  if (elImg) { elImg.src = ""; elImg.alt = ""; }
}

function crearTramo(tramo) {
  const li = document.createElement("li");
  li.className = "tramo";
  li.innerHTML = `
    <h2 class="tramo__titulo">${tramo.titulo || "Parte"}</h2>
    ${tramo.distancia ? `<p class="tramo__distancia">${tramo.distancia}</p>` : ""}
    <p class="tramo__texto">${tramo.texto || ""}</p>
  `;
  return li;
}

function crearIcono(clave) {
  const info = IMAGEN_ACCESIBILIDAD[clave];
  if (!info) return null;
  const li = document.createElement("li");
  const img = document.createElement("img");
  img.className = "detalle__icono";
  img.src = info.src;
  img.alt = info.alt;
  img.width = 56;
  img.height = 56;
  li.appendChild(img);
  return li;
}

async function renderizarDetalle(id) {
  limpiarDetalle();
  if (!elTitulo) return;

  try {
    const ruta = await obtenerPorId("rutas", id);

    if (elImg) {
      elImg.src = ruta.imagen || "";
      elImg.alt = ruta.nombre || "Ruta";
    }
    if (elTitulo) elTitulo.textContent = ruta.nombre || "Ruta sin nombre";

    const dif = IMAGEN_DIFICULTAD[String(ruta.dificultad)];
    if (elNivel && dif) {
      elNivel.src = dif.src;
      elNivel.alt = dif.alt;
      elNivel.hidden = false;
    }

    if (elIntro) elIntro.textContent = ruta.descripcion || "";

    if (elTramos && Array.isArray(ruta.tramos)) {
      ruta.tramos.forEach((tramo) => elTramos.appendChild(crearTramo(tramo)));
      if (ruta.tramos.length === 0) {
        elTramos.innerHTML = "<li class='tramo'><p class='tramo__texto'>Sin partes definidas.</p></li>";
      }
    }

    if (elIconos && Array.isArray(ruta.iconos)) {
      ruta.iconos.forEach((clave) => {
        const li = crearIcono(clave);
        if (li) elIconos.appendChild(li);
      });
      if (ruta.iconos.length === 0) {
        elIconos.hidden = true;
      }
    }

    if (elDistancia) elDistancia.textContent = (ruta.distancia != null ? `${ruta.distancia} km` : "");
    if (elTiempo) elTiempo.textContent = (ruta.tiempo != null ? `${ruta.tiempo} h` : "");
  } catch (error) {
    if (elTitulo) elTitulo.textContent = "Ruta no encontrada";
    if (elIntro) elIntro.textContent = `No se pudo cargar la ruta: ${error.message}`;
    console.error(error);
  }
}

function idDeRutaEnURL() {
  const pathname = window.location.pathname;
  const coincidencia = pathname.match(/^\/ruta\/([^/]+)$/);
  return coincidencia ? coincidencia[1] : null;
}

export function iniciarDetalleRuta() {
  if (!seccion) return;

  window.addEventListener("rutas:vistacambiada", (evento) => {
    if (evento.detail.idVista === "vista-ruta-detalle") {
      const id = idDeRutaEnURL();
      if (id) renderizarDetalle(id);
    }
  });

  // Render inicial si se carga directo en una URL de detalle.
  const idInicial = idDeRutaEnURL();
  if (document.body.dataset.vista === "vista-ruta-detalle" && idInicial) {
    renderizarDetalle(idInicial);
  }
}

export default { iniciarDetalleRuta };
