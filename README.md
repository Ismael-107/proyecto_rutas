# Proyecto entorno cliente

# Backlog
## Registrarse
- Que se pueden registrar las cuentas para guardar los datos
## Ver favoritos
- Puedes ver tus rutas de favoritos para tenerlas guardadas
## Filtrar por ciertas necesidades
- Puedes filtrar las rutas por si tienes alguna necesidad específica

# Mapa de pantallas

## Pantalla inicial
- Sera la pantalla donde estara el(mapa, rutas recientes, rutas favoritas, rutas populares, icono de cuenta)

## Pantalla de la ruta detallada
- Sera la pantalla donde se detallaran las rutas junto a (imagenes, titulo de la ruta, iconos con mas informacion, puntos de la ruta)

## Pantalla del mapa con los puntos de interes
- Sera la pantalal para decidir donde estaran (cada punto de interes junto a su informacion, poner puntos propios, el orden de cada punto, agregar a favoritos la ruta, empezar la ruta)

## Pantalla de favoritos
- Pantalla con las rutas favoritas que se guardaran en tu cuenta 

## Hito 3
# Rutas – SPA en JavaScript
 
Aplicación web de rutas de senderismo. Los datos (rutas, tipos, usuarios y
mensajes) se guardan en una API REST falsa creada con
[json-server](https://github.com/typicode/json-server) (versión 0.17.4).
 
## Puesta en marcha
 
Necesitas tener instalado [Node.js](https://nodejs.org/).
 
1. Instala las dependencias (solo la primera vez):
 
```bash
npm install
```
 
2. Arranca la API falsa en una terminal (se queda escuchando en
   <http://localhost:3000>):
 
```bash
npm run api
```
 
3. Abre la web en **otra** terminal / ventana. Por ejemplo, con la extensión
   *Live Server* de VS Code (clic derecho sobre `index.html` →
   *Open with Live Server*).
 
> La API debe estar encendida mientras uses la web; si no, la aplicación no
> podrá cargar ni guardar datos.
 
## Colecciones de la API
 
| Ruta        | Contenido                                   |
|-------------|---------------------------------------------|
| `/tipos`    | Tipos de ruta (montañoso, playa, ciudad...) |
| `/rutas`    | Rutas de senderismo                         |
| `/usuarios` | Usuarios registrados                        |
| `/mensajes` | Solicitudes enviadas desde el formulario    |
 
Los datos viven en `db.json`; json-server lo modifica cuando se crea, edita o
borra algo.
 
## Estructura de módulos
 
- `main.js`: punto de entrada.
- `almacen.js`: acceso a los datos (comunicación con la API).
- `ui.js`: funciones que pintan el DOM.
- `rutas.js`: lógica de rutas.
- `validacion.js`: validaciones puras.
- `registro.js` y `contacto.js`: formularios.