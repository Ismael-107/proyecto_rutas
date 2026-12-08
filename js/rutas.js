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
