// crear-ruta.js
// Formulario para crear una ruta detallada y guardarla en db.json (json-server).
import { crear } from "./almacen.js";
import { validarDescripcion } from "./validacion.js";
import Router from "./router.js";

const router = new Router();

const form = document.getElementById("form-crear-ruta");
const tramosLista = document.getElementById("crear-tramos-lista");
const btnAnadir = document.getElementById("crear-anadir-tramo");
const btnCancelar = document.getElementById("crear-cancelar");
const radiosDificultad = document.querySelectorAll('#crear-dificultad input[name="dificultad"]');
const aviso = document.getElementById("crear-aviso");
const descripcionInput = document.getElementById("crear-descripcion");
const contadorDescripcion = document.getElementById("contador-descripcion");

let contadorTramo = 0;

function limpiarAviso() {
  if (aviso) {
    aviso.textContent = "";
    aviso.hidden = true;
  }
}

function mostrarAviso(texto, esError = false) {
  if (!aviso) return;
  aviso.textContent = texto;
  aviso.hidden = false;
  aviso.setAttribute("role", esError ? "alert" : "status");
  aviso.dataset.estado = esError ? "error" : "info";
}

function ocultarAviso() {
  if (!aviso) return;
  aviso.hidden = true;
  aviso.textContent = "";
}

/* ---------- Dificultad: feedback visual al elegir la carita ---------- */

function actualizarDificultadSeleccionada() {
  radiosDificultad.forEach((radio) => {
    const label = document.querySelector(`label[for="${radio.id}"]`);
    if (label) {
      if (radio.checked) {
        label.classList.add("dificultad-opcion--seleccionada");
      } else {
        label.classList.remove("dificultad-opcion--seleccionada");
      }
    }
  });
}

radiosDificultad.forEach((radio) => {
  radio.addEventListener("change", actualizarDificultadSeleccionada);
});
actualizarDificultadSeleccionada();

/* ---------- Tramos (partes de la ruta): añadir / eliminar ---------- */

function crearTramoHTML(indice) {
  const wrapper = document.createElement("div");
  wrapper.className = "campo tramo-bloque";
  wrapper.dataset.indice = indice;
  wrapper.innerHTML = `
    <label class="campo__etiqueta">Parte ${indice + 1}</label>
    <div class="tramo__campos">
      <p class="campo">
        <label class="campo__etiqueta">Título de la parte:</label>
        <input class="campo__input" name="tramo-${indice}-titulo" type="text"
               placeholder="Ej. 1.ª parte" required
               aria-describedby="tramo-${indice}-titulo-error">
        <span class="error campo__error" id="tramo-${indice}-titulo-error"></span>
      </p>
      <p class="campo">
        <label class="campo__etiqueta">Distancia de la parte:</label>
        <input class="campo__input" name="tramo-${indice}-distancia" type="number"
               min="0.1" step="0.1" placeholder="Ej. 4 km" required
               aria-describedby="tramo-${indice}-distancia-error">
        <span class="error campo__error" id="tramo-${indice}-distancia-error"></span>
      </p>
      <p class="campo">
        <label class="campo__etiqueta">Texto de la parte:</label>
        <textarea class="campo__input" name="tramo-${indice}-texto" required
                  minlength="3" maxlength="200"
                  placeholder="Qué se ve en esta parte de la ruta..."
                  aria-describedby="tramo-${indice}-texto-error"></textarea>
        <span class="error campo__error" id="tramo-${indice}-texto-error"></span>
      </p>
      <button type="button" class="button button--secundario tramo__eliminar">Eliminar parte</button>
    </div>
  `;

  wrapper.querySelector(".tramo__eliminar").addEventListener("click", () => {
    wrapper.remove();
    renumerarTramos();
  });

  return wrapper;
}

function renumerarTramos() {
  Array.from(tramosLista.children).forEach((wrapper, indice) => {
    wrapper.dataset.indice = indice;
    const tituloLabel = wrapper.querySelector("label.campo__etiqueta");
    if (tituloLabel) tituloLabel.textContent = `Parte ${indice + 1}`;

    const prefijoViejo = `tramo-${wrapper.dataset.indiceOriginal ?? indice}`;
    // Reasignar name e ids según el nuevo índice.
    const inputs = wrapper.querySelectorAll("input, textarea");
    inputs.forEach((input) => {
      const name = input.getAttribute("name") || "";
      const nuevoName = name.replace(/tramo-\d+-(titulo|distancia|texto)$/, `tramo-${indice}-$1`);
      input.setAttribute("name", nuevoName);

      const aria = input.getAttribute("aria-describedby") || "";
      const nuevoAria = aria.replace(/tramo-\d+-(titulo|distancia|texto)-error$/, `tramo-${indice}-$1-error`);
      input.setAttribute("aria-describedby", nuevoAria);

      const errorSpan = document.getElementById(aria.split(" ")[0]);
      // Los spans de error se buscan por id; los volvemos a poner coherentes más abajo al renderizar.
    });

    // Actualizar ids de los spans de error dentro del bloque.
    const errorSpans = wrapper.querySelectorAll(".campo__error");
    errorSpans.forEach((span) => {
      const idViejo = span.getAttribute("id") || "";
      const nuevoId = idViejo.replace(/tramo-\d+-(titulo|distancia|texto)-error$/, `tramo-${indice}-$1-error`);
      span.setAttribute("id", nuevoId);
      // Actualizar el aria-describedby de los inputs que apuntaban a este span.
      const inputs2 = wrapper.querySelectorAll("input, textarea");
      inputs2.forEach((input) => {
        const desc = input.getAttribute("aria-describedby") || "";
        if (desc.includes(idViejo)) {
          input.setAttribute("aria-describedby", desc.replace(idViejo, nuevoId));
        }
      });
    });
  });
}

function anadirTramo() {
  const indice = contadorTramo++;
  const bloque = crearTramoHTML(indice);
  tramosLista.appendChild(bloque);
  // Guardar índice original para renumerar después.
  bloque.dataset.indiceOriginal = indice;
}

// Inicializar con un tramo.
anadirTramo();

btnAnadir?.addEventListener("click", anadirTramo);

/* ---------- Contador de caracteres: descripción corta ---------- */

function actualizarContadorDescripcion() {
  if (!descripcionInput || !contadorDescripcion) return;
  const { longitud, error } = validarDescripcion(descripcionInput.value, { min: 10, max: 300 });
  descripcionInput.setCustomValidity(error || "");
  contadorDescripcion.textContent = `${longitud} / 300 caracteres`;
  if (error) {
    contadorDescripcion.style.color = "var(--color-error, #b3261e)";
  } else {
    contadorDescripcion.style.color = "";
  }
}

descripcionInput?.addEventListener("input", actualizarContadorDescripcion);
// Inicializa el contador al cargar el formulario.
actualizarContadorDescripcion();

/* ---------- Recopilar datos del formulario ---------- */

function obtenerTramos() {
  const tramos = [];
  const bloques = tramosLista ? tramosLista.querySelectorAll(".tramo-bloque") : [];
  bloques.forEach((bloque) => {
    const tituloInput = bloque.querySelector(`input[name$="-titulo"]`);
    const distanciaInput = bloque.querySelector(`input[name$="-distancia"]`);
    const textoInput = bloque.querySelector(`textarea[name$="-texto"]`);
    if (tituloInput && distanciaInput && textoInput) {
      tramos.push({
        titulo: tituloInput.value.trim(),
        distancia: distanciaInput.value.trim(),
        texto: textoInput.value.trim()
      });
    }
  });
  return tramos;
}

function obtenerIconos() {
  const checks = document.querySelectorAll('#crear-accesibilidad input[name="iconos"]:checked');
  return Array.from(checks).map((c) => c.value);
}

function obtenerDificultad() {
  const seleccionado = document.querySelector('#crear-dificultad input[name="dificultad"]:checked');
  return seleccionado ? parseInt(seleccionado.value, 10) : 1;
}

/* ---------- Envío del formulario ---------- */

form?.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  ocultarAviso();

  const tramos = obtenerTramos();
  if (tramos.length === 0) {
    mostrarAviso("Añade al menos una parte (tramo) de la ruta.", true);
    return;
  }

  const datos = {
    imagen: document.getElementById("crear-imagen").value,
    dificultad: obtenerDificultad(),
    nombre: document.getElementById("crear-titulo").value.trim(),
    descripcion: document.getElementById("crear-descripcion").value.trim(),
    tramos,
    iconos: obtenerIconos(),
    distancia: parseFloat(document.getElementById("crear-distancia").value),
    tiempo: parseFloat(document.getElementById("crear-tiempo").value)
  };

  // Validaciones sencillas.
  if (!datos.nombre || datos.nombre.length < 3) {
    mostrarAviso("El título debe tener al menos 3 caracteres.", true);
    return;
  }
  if (!datos.descripcion || datos.descripcion.length < 10) {
    mostrarAviso("La descripción corta debe tener al menos 10 caracteres.", true);
    return;
  }
  if (!datos.distancia || datos.distancia <= 0) {
    mostrarAviso("Los kilómetros deben ser mayor que 0.", true);
    return;
  }
  if (!datos.tiempo || datos.tiempo <= 0) {
    mostrarAviso("El tiempo en horas debe ser mayor que 0.", true);
    return;
  }

  const btnGuardar = document.getElementById("crear-guardar");
  const textoOriginal = btnGuardar?.textContent;
  if (btnGuardar) {
    btnGuardar.disabled = true;
    btnGuardar.textContent = "Guardando...";
  }

  try {
    const nueva = await crear("rutas", datos);
    mostrarAviso(`Ruta "${nueva.nombre}" guardada correctamente.`, false);

    // Notificar que se creó una ruta para que Rutas recientes la añada.
    window.dispatchEvent(new CustomEvent("rutas:creada", { detail: { ruta: nueva } }));

    form.reset();
    tramosLista.innerHTML = "";
    contadorTramo = 0;
    anadirTramo();
    actualizarDificultadSeleccionada();
    ocultarAviso();

    // Navegar al detalle de la ruta recién creada.
    setTimeout(() => {
      router.navegar(`/ruta/${nueva.id}`);
    }, 800);
  } catch (error) {
    mostrarAviso(`No se pudo guardar la ruta: ${error.message}`, true);
    console.error(error);
  } finally {
    if (btnGuardar) {
      btnGuardar.disabled = false;
      btnGuardar.textContent = textoOriginal;
    }
  }
});

btnCancelar?.addEventListener("click", () => {
  router.navegar("/rutas-recientes");
});

export function iniciarCrearRuta() {
  // El formulario ya está vinculado arriba; esta función existe por coherencia con los otros módulos.
}

export default { iniciarCrearRuta };
