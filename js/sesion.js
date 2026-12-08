const CLAVE = 'sesion';
const EVENTO = 'sesion-cambiada';

export function obtenerSesion() {
  try {
    const crudo = sessionStorage.getItem(CLAVE);
    return crudo ? JSON.parse(crudo) : null;
  } catch {
    return null;
  }
}

export function iniciarSesion({ id, usuario, email }) {
  sessionStorage.setItem(CLAVE, JSON.stringify({ id, usuario, email }));
  document.dispatchEvent(new CustomEvent(EVENTO));
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE);
  document.dispatchEvent(new CustomEvent(EVENTO));
}

export function alCambiarSesion(callback) {
  document.addEventListener(EVENTO, callback);
}