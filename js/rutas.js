// rutas.js
// Lógica pura sobre las rutas: no toca el DOM ni localStorage.

const TIPO_INEXISTENTE = { id: 0, nombre: "Tipo inexistente" };

export function obtenerTipo(tipos, tipoId) {
  return tipos.find((t) => t.id === tipoId) ?? TIPO_INEXISTENTE;
}

export function filtrarPorTipo(listaRutas, idTipo) {
  return listaRutas.filter((ruta) => ruta.tipoId === idTipo);
}

export function calcularResumen(listaRutas) {
  return {
    rutas: listaRutas.length,
    km: listaRutas.reduce((total, ruta) => total + ruta.distancia, 0)
  };
}

export function construirParametros({ texto = "", tipoId = null, orden = "" } = {}) {
  const parametros = new URLSearchParams();

  const busqueda = texto.trim();
  if (busqueda) parametros.set("q", busqueda); // busca en todos los campos

  // OJO: tipoId 0 es válido, por eso se compara con null y no con "if (tipoId)".
  if (tipoId !== null) parametros.set("tipoId", tipoId);

  if (orden) {
    const [campo, sentido] = orden.split(":");
    parametros.set("_sort", campo);
    parametros.set("_order", sentido);
  }
  return parametros;
}