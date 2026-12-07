// almacen.js
// Única capa que toca localStorage. El resto de archivos usan estas funciones.

/* ---------- Utilidades de bajo nivel (clave -> valor) ---------- */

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

export function generarId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/* ---------- CRUD de colecciones (listas de objetos con id) ---------- */

export function obtenerTodos(coleccion) {
  const datos = leer(coleccion, []);
  return Array.isArray(datos) ? datos : [];
}

export function obtenerPorId(coleccion, id) {
  return obtenerTodos(coleccion).find((item) => item.id === id) ?? null;
}

export function crear(coleccion, dato) {
  const lista = obtenerTodos(coleccion);
  const nuevo = { ...dato, id: dato.id ?? generarId() };
  lista.push(nuevo);
  guardar(coleccion, lista);
  return nuevo;
}

export function actualizar(coleccion, id, dato) {
  const lista = obtenerTodos(coleccion);
  const indice = lista.findIndex((item) => item.id === id);
  if (indice === -1) return null;
  lista[indice] = { ...lista[indice], ...dato, id };
  guardar(coleccion, lista);
  return lista[indice];
}

export function borrar(coleccion, id) {
  const lista = obtenerTodos(coleccion).filter((item) => item.id !== id);
  guardar(coleccion, lista);
}
