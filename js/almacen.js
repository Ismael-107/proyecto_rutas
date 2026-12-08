const URL_API = 'http://localhost:3000';
const CABECERAS_JSON = { 'Content-Type': 'application/json' };
 
// Hace la petición y lanza un Error si falla (red caída o respuesta no "ok").
async function pedir(ruta, opciones, accion) {
  let respuesta;
  try {
    respuesta = await fetch(`${URL_API}/${ruta}`, opciones);
  } catch {
    // fetch solo rechaza la promesa cuando no hay conexión con el servidor.
    throw new Error('No se pudo conectar con el servidor. ¿Está encendida la API?');
  }
 
  // Un 404 o un 500 NO hacen fallar a fetch: hay que comprobarlo a mano.
  if (!respuesta.ok) {
    const error = new Error(`Error ${respuesta.status} al ${accion}`);
    error.status = respuesta.status;
    throw error;
  }
  return respuesta;
}
 
// GET /coleccion  (o GET /coleccion?q=flan&tipoId=1&_sort=distancia&_order=desc)
// parametros (opcional): URLSearchParams o un objeto simple con los criterios.
export async function obtenerTodos(coleccion, parametros) {
  const consulta = new URLSearchParams(parametros ?? '').toString();
  const ruta = consulta ? `${coleccion}?${consulta}` : coleccion;
  const respuesta = await pedir(ruta, { method: 'GET' }, `obtener ${coleccion}`);
  return respuesta.json();
}
 
// GET /coleccion/id
export async function obtenerPorId(coleccion, id) {
  const respuesta = await pedir(`${coleccion}/${id}`, { method: 'GET' }, `obtener ${coleccion}/${id}`);
  return respuesta.json();
}
 
// POST /coleccion  (no se envía id: lo genera json-server)
export async function crear(coleccion, dato) {
  const respuesta = await pedir(coleccion, {
    method: 'POST',
    headers: CABECERAS_JSON,
    body: JSON.stringify(dato)
  }, `crear en ${coleccion}`);
  return respuesta.json();
}
 
// PATCH /coleccion/id  (solo cambia los campos enviados; PUT sustituiría todo el registro)
export async function actualizar(coleccion, id, dato) {
  const respuesta = await pedir(`${coleccion}/${id}`, {
    method: 'PATCH',
    headers: CABECERAS_JSON,
    body: JSON.stringify(dato)
  }, `actualizar ${coleccion}/${id}`);
  return respuesta.json();
}
 
// DELETE /coleccion/id
export async function borrar(coleccion, id) {
  await pedir(`${coleccion}/${id}`, { method: 'DELETE' }, `borrar ${coleccion}/${id}`);
}
 
// Fichero de texto del propio proyecto (por ejemplo ayuda.txt). La ruta es relativa a la página.
export async function obtenerTexto(ruta) {
  let respuesta;
  try {
    respuesta = await fetch(ruta);
  } catch {
    throw new Error('No se pudo cargar el fichero.');
  }
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al cargar ${ruta}`);
  return respuesta.text();
}
 
