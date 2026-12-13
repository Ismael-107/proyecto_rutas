// Servidor de desarrollo para la SPA.
// Sirve archivos estáticos y reenvía cualquier ruta desconocida a index.html,
// así que recargar o pegar una dirección (p. ej. /inicio-sesion) mantiene la vista.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 8000;
const PUBLIC = path.join(__dirname);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function archivoExiste(rutaArchivo) {
  try {
    fs.statSync(rutaArchivo);
    return true;
  } catch {
    return false;
  }
}

const server = http.createServer((req, res) => {
  const urlPath = new URL(req.url, `http://localhost:${PORT}`).pathname;
  const rutaArchivo = path.join(PUBLIC, urlPath === "/" ? "index.html" : urlPath.slice(1));

  // Si el archivo existe, lo servimos directamente.
  if (archivoExiste(rutaArchivo)) {
    const ext = path.extname(rutaArchivo);
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(rutaArchivo).pipe(res);
    return;
  }

  // Ruta desconocida de la SPA: servimos index.html y deja que el enrutador
  // del navegador renderice la vista correcta según la URL.
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  fs.createReadStream(path.join(PUBLIC, "index.html")).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Servidor SPA en http://localhost:${PORT}`);
});
