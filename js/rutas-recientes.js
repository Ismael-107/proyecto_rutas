// rutas-recientes.js
// Carga las rutas desde la API (db.json) y las renderiza en la sección
// "Rutas recientes" de forma acumulativa: 6 a la vez, sin borrar las previas.
import { obtenerTodos } from "./almacen.js";

const LIMITE_POR_PAGINA = 6;

const lista = document.getElementById("lista-rutas-recientes");
const zonaVerMas = document.getElementById("zona-ver-mas-rutas");
const btnVerMas = document.getElementById("btn-ver-mas-rutas");

let todasLasRutas = [];
let mostradas = 0; // cuántas rutas ya se han insertado en el DOM

function crearTarjeta(ruta) {
  const li = document.createElement("li");
  li.className = "rutas-recientes__item";

  const nivel = {
    "1": { src: "img/facil.png", alt: "Nivel fácil" },
    "2": { src: "img/intermedio.png", alt: "Nivel intermedio" },
    "3": { src: "img/complejo.png", alt: "Nivel complejo" }
  }[String(ruta.dificultad)] || { src: "img/facil.png", alt: "Nivel fácil" };

  const iconosHtml = (ruta.iconos || [])
    .map((clave) => {
      const info = {
        ciclistas: { src: "img/ciclistas.png", alt: "Apta para bicicleta" },
        infantes: { src: "img/infantes.png", alt: "Apta para niños" },
        movilidad_reducida: { src: "img/movilidad_reducida.png", alt: "Apta para movilidad reducida" }
      }[clave];
      return info ? `<li><img class="ruta__icono" src="${info.src}" alt="${info.alt}" width="48" height="48"></li>` : "";
    })
    .join("");

  li.innerHTML = `
    <article class="ruta">
      <img class="ruta__img" src="${ruta.imagen || "img/ruta1.png"}" alt="${ruta.nombre}" width="400" height="400">
      <section class="ruta__cuerpo">
        <h3 class="ruta__titulo"><a class="ruta__enlace" href="/ruta/${ruta.id}">${ruta.nombre}</a></h3>
        <img class="ruta__nivel" src="${nivel.src}" alt="${nivel.alt}" width="64" height="64">
        <p class="ruta__descripcion">${ruta.descripcion || ""}</p>
        <ul class="ruta__iconos">${iconosHtml}</ul>
        <p class="ruta__datos">
          <span class="ruta__distancia">${ruta.distancia != null ? ruta.distancia + " km" : ""}</span>
          <span class="ruta__tiempo">${ruta.tiempo != null ? ruta.tiempo + " h" : ""}</span>
        </p>
      </section>
    </article>
  `;
  return li;
}

function renderizarSiguientes() {
  if (!lista) return;

  // Si aún no se ha mostrado nada, limpiamos la lista.
  if (mostradas === 0) {
    lista.innerHTML = "";
  }

  const siguiente = todasLasRutas.slice(mostradas, mostradas + LIMITE_POR_PAGINA);

  if (siguiente.length === 0) {
    if (mostradas === 0) {
      const aviso = document.createElement("p");
      aviso.textContent = "No hay rutas que mostrar.";
      lista.appendChild(aviso);
    }
    if (zonaVerMas) zonaVerMas.hidden = true;
    return;
  }

  siguiente.forEach((ruta) => lista.appendChild(crearTarjeta(ruta)));
  mostradas += siguiente.length;

  const hayMas = mostradas < todasLasRutas.length;
  if (zonaVerMas) zonaVerMas.hidden = !hayMas;
}

async function cargarRutas() {
  if (!lista) return;
  try {
    todasLasRutas = await obtenerTodos("rutas");
    // Las más recientes (id mayor) primero.
    todasLasRutas.sort((a, b) => (b.id || 0) - (a.id || 0));
    mostradas = 0;
    renderizarSiguientes();
  } catch (error) {
    console.error("No se pudieron cargar las rutas recientes:", error);
    lista.innerHTML = "";
    const aviso = document.createElement("p");
    aviso.textContent = "No se pudieron cargar las rutas recientes.";
    lista.appendChild(aviso);
    if (zonaVerMas) zonaVerMas.hidden = true;
  }
}

function anadirRutaAlInicio(ruta) {
  todasLasRutas.unshift(ruta);
  mostradas = 0;
  renderizarSiguientes();
}

export function iniciarRutasRecientes() {
  if (!lista) return; // esta vista no existe en el HTML

  // Cargar al entrar a la vista.
  window.addEventListener("rutas:vistacambiada", (evento) => {
    if (evento.detail.idVista === "vista-rutas-recientes") {
      cargarRutas();
    }
  });

  // Carga inicial si ya estamos en la vista.
  if (document.body.dataset.vista === "vista-rutas-recientes") {
    cargarRutas();
  }

  // Botón Ver más: añade las siguientes 6 sin borrar las ya mostradas.
  btnVerMas?.addEventListener("click", () => {
    renderizarSiguientes();
  });

  // Cuando se crea una ruta nueva, la insertamos al principio y volvemos a renderizar.
  window.addEventListener("rutas:creada", (evento) => {
    if (evento.detail && evento.detail.ruta) {
      anadirRutaAlInicio(evento.detail.ruta);
    }
  });
}

export default { iniciarRutasRecientes };
