// Para que los datos se guarden en la api menos el recordar usuarios y cambiar de tema
export function leerTexto(clave) {
  return localStorage.getItem(clave);
}
 
export function guardarTexto(clave, valor) {
  localStorage.setItem(clave, valor);
}
 
export function leer(clave, porDefecto = null) {
  try {
    const crudo = localStorage.getItem(clave);
    return crudo === null ? porDefecto : JSON.parse(crudo);
  } catch {
    return porDefecto;
  }
}
 
export function guardar(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}
 
export function eliminar(clave) {
  localStorage.removeItem(clave);
}
 
