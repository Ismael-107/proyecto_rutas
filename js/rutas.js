// rutas.js
// Lógica pura sobre las rutas: no toca el DOM ni localStorage.
import { tipo } from "./datos.js";

// Devuelve el tipo de una ruta; si no existe, "Tipo inexistente" (id 0).
export function obtenerTipo(tipoId) {
  return tipo.find((t) => t.id === tipoId) ?? tipo[0];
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
