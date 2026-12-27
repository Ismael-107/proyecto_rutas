import { obtenerSesion } from "./sesion.js";

const RUTAS = [
  { path: "/", vista: "vista-inicio", title: "Rutas" },
  { path: "/inicio-sesion", vista: "vista-inicio-sesion", title: "Iniciar sesión · Rutas" },
  { path: "/crear-cuenta", vista: "vista-crear-cuenta", title: "Crear cuenta · Rutas" },
  { path: "/contacto", vista: "vista-contacto", title: "Ruta de la semana · Rutas", sesionRequerida: true },
  { path: "/rutas-recientes", vista: "vista-rutas-recientes", title: "Rutas recientes · Rutas" },
  { path: "/rutas-recomendadas", vista: "vista-rutas-recomendadas", title: "Rutas recomendadas · Rutas" },
  { path: "/mapa", vista: "vista-mapa", title: "Mapa de rutas · Rutas" },
  { path: "/ruta/:id", vista: "vista-ruta-detalle", title: "Detalle de ruta · Rutas" },
  { path: "/crear-ruta", vista: "vista-crear-ruta", title: "Crear ruta · Rutas" }
];

const VISTA_LOGIN = "/inicio-sesion";
export default class Router {
  constructor(){
    this.rutaDestino =null;
    this.secciones = Array.from(document.querySelectorAll("#app > section"))
  }

  consumirDestino(){
    const destino = this.rutaDestino
    this.rutaDestino = null;
    return destino
  }

  encontrarRuta(pathname){
    for (const ruta of RUTAS){
      const patron = new RegExp("^" + ruta.path.replace(":id","([^/]+)") + "$");
      const coincidencia = patron.exec(pathname);
      if(!coincidencia) continue;

      // Las rutas con parámetro (:id) usan siempre la misma sección dinámica.
      const idVista = ruta.path.includes(":id") ? ruta.vista : ruta.vista.replace(":id", coincidencia[1]);
      return document.getElementById(idVista) ? {...ruta,idVista} : null;
    }
    return null;
  }
  navegar(path, reemplazar = false){
    const url = new URL(path, window.location.origin);
    let destino = url.pathname + url.search + url.hash
    let ruta = this.encontrarRuta(url.pathname)
  
    if(!ruta || (url.pathname === VISTA_LOGIN && obtenerSesion())){
      destino = "/"
      ruta = this.encontrarRuta("/")
      reemplazar = true;
    } else if(ruta.sesionRequerida && !obtenerSesion()){
      this.rutaDestino = destino;
      destino = VISTA_LOGIN;
      ruta = this.encontrarRuta(VISTA_LOGIN);
    } else if(url.pathname !== VISTA_LOGIN && url.pathname !== "/crear-cuenta"){
      this.rutaDestino = null;
    }

    const actual = window.location.pathname + window.location.search + window.location.hash;
    const metodo = reemplazar || destino === actual ? "replaceState" : "pushState";
    history[metodo](null, "", destino);
    this.render(ruta);
  }
  render({ idVista, title}){ 
    document.title = title;
    document.body.dataset.vista = idVista;
    this.secciones.forEach((seccion)=> (seccion.hidden = seccion.id !== idVista));

    if(idVista === "vista-mapa") window.iniciarMapaRutas?.(); 
    window.scroll(0,0);

    window.dispatchEvent(new CustomEvent("rutas:vistacambiada", { detail: { idVista, title } }));
  }
  iniciar(){
    document.addEventListener("click", (evento)=>{
      const enlace = evento.target.closest("a[href]");
      if(!enlace || evento.button !==0 || evento.ctrlKey|| evento.metaKey || evento.shiftKey || evento.altKey || enlace.target === "_blank" ||
          enlace.hasAttribute("download")) return;

      const href = enlace.getAttribute("href");

      if(href.startsWith("#")){
        evento.preventDefault();
        document.getElementById(href.slice(1))?.scrollIntoView();
        return;
      }

      const url = new URL(href, document.baseURI);
      if (url.origin !== window.location.origin) return;

      evento.preventDefault();
      this.navegar(url.pathname + url.search + url.hash);
    });

    window.addEventListener("popstate", () => this.navegar(window.location.pathname + window.location.search, true));

    const guardada = sessionStorage.getItem("ruta-spa");
    sessionStorage.removeItem("ruta-spa");
    this.navegar(guardada ?? window.location.pathname + window.location.search, true)
  }
}