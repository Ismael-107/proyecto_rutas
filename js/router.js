// router.js
// Enrutador propio de la SPA, escrito como una clase.
// Lee la URL, muestra la sección que le corresponde y mantiene la URL
// sincronizada sin recargar la página. Las vistas que piden sesión
// redirigen al inicio de sesión si no la hay.

import { obtenerSesion } from "./sesion.js";

// path → { vista: id de la <section> que la representa, title, sesionRequerida }
// path puede usar "/:id" para rutas con parámetros, por ejemplo "/ruta/1".
const RUTAS = [
  { path: "/", vista: "vista-inicio", title: "Rutas" },
  { path: "/inicio-sesion", vista: "vista-inicio-sesion", title: "Iniciar sesión · Rutas" },
  { path: "/crear-cuenta", vista: "vista-crear-cuenta", title: "Crear cuenta · Rutas" },
  { path: "/contacto", vista: "vista-contacto", title: "Ruta de la semana · Rutas" },
  { path: "/rutas-recientes", vista: "vista-rutas-recientes", title: "Rutas recientes · Rutas" },
  { path: "/rutas-recomendadas", vista: "vista-rutas-recomendadas", title: "Rutas recomendadas · Rutas" },
  { path: "/mapa", vista: "vista-mapa", title: "Mapa de rutas · Rutas" },
  { path: "/componentes", vista: "vista-componentes", title: "Componentes · Rutas" },
  { path: "/ruta/:id", vista: "vista-ruta-detalle-:id", title: "Detalle de ruta · Rutas", sesionRequerida: false }
];

const VISTA_LOGIN = "/inicio-sesion";

function pathARex(path) {
  if (path === "/") {
    return "^/$";
  }
  return "^" + path.replace("/:id", "([^/]+)") + "$";
}

// Calcula el id real de la sección para una ruta (resuelve "/ruta/:id").
function idVistaPara(ruta) {
  if (ruta.path === "/ruta/:id") {
    return `vista-ruta-detalle-${ruta.params.id}`;
  }
  return ruta.vista;
}

function enlaceEsInterno(href) {
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return false;
  }
  try {
    const url = new URL(href, window.location.origin);
    return url.origin === window.location.origin;
  } catch {
    return false;
  }
}

export default class Router {
  constructor({ vistaLogin = VISTA_LOGIN } = {}) {
    // Estado propio de la instancia (encapsulado con this).
    this.vistaLogin = vistaLogin;
    this.rutaDestino = null; // a dónde volver tras iniciar sesión

    this.app = document.querySelector("#app");
    // Solo las secciones de nivel superior son vistas (hijas directas de #app).
    // Las secciones anidadas dentro de cada vista no las toca el enrutador,
    // para no ocultar formularios, listas u otros contenidos de la vista activa.
    this.secciones = this.app
      ? Array.from(this.app.children).filter((hijo) => hijo.tagName === "SECTION")
      : [];
  }

  // Guarda la ruta que el usuario quería visitar antes de ser enviado al login.
  recordarDestino(path) {
    this.rutaDestino = path;
  }

  // Devuelve y borra la ruta guardada para volver tras iniciar sesión.
  consumirDestino() {
    const destino = this.rutaDestino;
    this.rutaDestino = null;
    return destino;
  }

  // Busca la ruta que coincide con la ruta de la URL.
  // Devuelve también los parámetros (por ejemplo { id: "1" } para /ruta/1).
  encontrarRuta(pathname) {
    for (const ruta of RUTAS) {
      const coincidencia = new RegExp(pathARex(ruta.path)).exec(pathname);
      if (coincidencia) {
        const params = {};
        if (ruta.path.includes(":id")) {
          params.id = coincidencia[1];
        }
        return { ...ruta, params };
      }
    }
    return null;
  }

  // Navega a `path` sin recargar: actualiza la URL con history.pushState y pinta la vista.
  navegar(path, reemplazar = false) {
    const ruta = this.encontrarRuta(path);
    if (!ruta) {
      this.navegar("/");
      return;
    }

    // Si se accede al login con sesión ya iniciada, se vuelve al inicio.
    if (ruta.path === this.vistaLogin && obtenerSesion()) {
      this.navegar("/");
      return;
    }

    // Las vistas que piden sesión redirigen al login si no la hay.
    if (ruta.sesionRequerida && !obtenerSesion()) {
      this.recordarDestino(path);
      history.replaceState(null, "", this.vistaLogin);
      this.render(this.vistaLogin);
      return;
    }

    const url = ruta.path.startsWith("/ruta/") ? `/ruta/${ruta.params.id}` : ruta.path;
    if (reemplazar) {
      history.replaceState(null, "", url);
    } else {
      history.pushState(null, "", url);
    }
    this.render(url);
  }

  // Muestra la sección que corresponde a la ruta y oculta el resto.
  render(pathname) {
    const ruta = this.encontrarRuta(pathname);
    if (!ruta) {
      this.render("/");
      return;
    }

    const idVista = idVistaPara(ruta);
    const vista = document.getElementById(idVista);
    if (!vista) {
      // La ruta existe pero su sección no (por ejemplo /ruta/99): ir al inicio.
      this.navegar("/");
      return;
    }

    document.title = ruta.title;
    document.body.dataset.vista = idVista;

    this.secciones.forEach((seccion) => seccion.setAttribute("hidden", ""));
    vista.removeAttribute("hidden");

    // El mapa de Leaflet se inicializa solo cuando su vista es visible.
    if (idVista === "vista-mapa") {
      window.iniciarMapaRutas?.();
    }

    // Avisa a la app de que se mostró una nueva vista (para montar sus módulos JS).
    window.dispatchEvent(
      new CustomEvent("vista-cambiada", { detail: { id: idVista } })
    );

    window.scrollTo(0, 0);
  }

  // Pone en marcha el enrutador: enlaces internos, botones atrás/adelante y pantalla inicial.
  iniciar() {
    // Intercepta los clics en enlaces internos para navegar sin recargar.
    document.documentElement.addEventListener("click", (evento) => {
      const enlace = evento.target.closest("a");
      if (!enlace) {
        return;
      }
      const href = enlace.getAttribute("href");
      if (!enlaceEsInterno(href)) {
        return;
      }
      evento.preventDefault();
      const url = new URL(href, window.location.origin);
      this.navegar(url.pathname + url.search);
    });

    // Botones atrás / adelante del navegador.
    window.addEventListener("popstate", () => this.render(window.location.pathname));

    // Pantalla inicial: si el servidor estático sirvió el 404 para una ruta
    // desconocida, restauramos la ruta que se intentó visitar.
    const rutaGuardada = sessionStorage.getItem("ruta-spa");
    if (rutaGuardada) {
      sessionStorage.removeItem("ruta-spa");
      this.navegar(rutaGuardada);
    } else {
      this.render(window.location.pathname);
    }
  }
}
