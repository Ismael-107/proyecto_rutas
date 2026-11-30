import { tipo, rutas } from "./datos.js";
document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('theme-toggle');
  const html = document.documentElement;

  // 1. Cargar tema guardado si existe
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    html.setAttribute('data-theme', savedTheme);
  }

  // 2. Alternar entre light y dark al hacer clic
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const currentTheme = html.getAttribute('data-theme') || (isSystemDark ? 'dark' : 'light');
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';

      html.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
    });
  } else {
    console.warn('No se encontró el botón con id="theme-toggle"');
  }
});



const articulos = document.querySelectorAll(
    ".rutas_recientes .ruta1, .rutas_recientes .ruta2, .rutas_recomendadas .ruta1, .rutas_recomendadas .ruta2"
);
const contenedor = document.querySelector("#listado-rutas");
const boton_filtro = document.querySelector("#boton_filtro")

function crearBotonesFiltro(){
    if (!boton_filtro) return;
    const btnTodas = document.createElement("button")
    btnTodas.textContent = "Todas"
    btnTodas.addEventListener("click",() => {resumen(mostrarRutas(rutas));
    });
    boton_filtro.appendChild(btnTodas);

    tipo.forEach(t => {
        const btn = document.createElement("button");
        btn.textContent = t.nombre;

        btn.addEventListener("click",()=>{
            const categoriaSeleccionada = t.id;
            filtrarRutas(categoriaSeleccionada);
        });
        boton_filtro.appendChild(btn);
    });
}

function filtrarRutas(idCategoria){
    const rutasFiltradas = rutas.filter(ruta => ruta.tipoId === idCategoria);
    resumen(mostrarRutas(rutasFiltradas))
}
articulos.forEach((articulo, busca) => {
    const boton = articulo.querySelector("button");
    const ruta = rutas[busca];

    boton.addEventListener("click", () => {
        const detalles = articulo.querySelector(".detalles");
        if (detalles) {

            detalles.remove();
            boton.textContent = "Ver más";
        } else {

            let categoria = tipo.find(t => t.id === ruta.tipoId);
            if(!categoria){categoria = tipo[0]}
            const nuevoDetalle = document.createElement("div");
            nuevoDetalle.classList.add("detalles");

            nuevoDetalle.innerHTML = `
                <p>Nombre: ${ruta.nombre}</p>
                <p>Tipo: ${categoria.nombre}</p>
                <p>Distancia: ${ruta.distancia} km</p>
                <p>Duración: ${ruta.tiempo} horas</p>
                <p>Dificultad: ${ruta.dificultad}/3</p>
            `;

            articulo.appendChild(nuevoDetalle);
            boton.textContent = "Ocultar";
        }
    });
});
function mostrarRutas(listaRutas){
    const datosResumen = {rutas:0,km:0}
    if (!contenedor) {return;}
        contenedor.innerHTML = "";
    if(listaRutas.length === 0){
        contenedor.innerHTML = "<p> Ninguna ruta tiene esa categoría.</p>"
        return datosResumen;
    }   
    
        listaRutas.forEach(ruta => {

            let categoria = tipo.find(t => t.id === ruta.tipoId);
            if (!categoria){categoria = tipo[0]}

            const tarjeta = document.createElement("article");
            tarjeta.classList.add("tarjeta");

            tarjeta.innerHTML = `
                <h2>${ruta.nombre}</h2>
                <p><strong>Tipo:</strong> ${categoria.nombre}</p>
                <p><strong>Distancia:</strong> ${ruta.distancia} km</p>
                <p><strong>Duración:</strong> ${ruta.tiempo} horas</p>
                <p><strong>Dificultad:</strong> ${ruta.dificultad}/3</p>
            `;
            resumen.km += ruta.distancia
            resumen.rutas += 1
            contenedor.appendChild(tarjeta);
        });
        return datosResumen
}

function resumen(a){
    const html = `<p>Rutas: ${a.rutas} / Km: ${a.km} </p>`
        contenedor.innerHTML += html
}
crearBotonesFiltro();
resumen(mostrarRutas(rutas));
