/* PROVIYA S.A.S · Servicio de PDF temporales
   Sirve los PDF que el sistema abre en  https://proviya-sas.github.io/pdf/<código>/<nombre>.pdf
   El PDF NO está en GitHub: vive solo en este navegador y se borra solo después de 1 hora.
   Si el enlace se abre en otro navegador o en otro equipo, no existe (sale el aviso de enlace temporal). */
var CACHE = 'proviya-pdf-temporal';
var VIDA_MS = 60 * 60 * 1000;   // 1 hora

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

function limpiar(cache) {
  return cache.keys().then(function (reqs) {
    return Promise.all(reqs.map(function (req) {
      return cache.match(req).then(function (r) {
        var t = Number(r && r.headers.get('X-Proviya-Creado')) || 0;
        if (Date.now() - t > VIDA_MS) return cache.delete(req);
      });
    }));
  });
}

function vencido() {
  var html = '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>PROVIYA S.A.S · Enlace temporal</title><style>html,body{margin:0;height:100%;font-family:Arial,Helvetica,sans-serif;background:#f2f8fb;color:#2F3A6B}' +
    '.a{min-height:100%;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}' +
    '.c{max-width:420px;text-align:center;background:#fff;border-radius:18px;padding:30px 26px;box-shadow:0 12px 34px rgba(47,58,107,.12);border-top:5px solid #2F3A6B}' +
    '.c img{height:56px;margin-bottom:14px}.c h1{font-size:19px;margin:0 0 8px}.c p{font-size:14px;color:#64748b;line-height:1.5;margin:0}</style></head>' +
    '<body><div class="a"><div class="c"><img src="https://raw.githubusercontent.com/NUSCATEGUIP12/NEFTLA/main/LOGO%20PROVIYA.png" alt="PROVIYA">' +
    '<h1>Este enlace ya no está disponible</h1><p>Los PDF del sistema PROVIYA se abren con un enlace temporal. Vuelva a generar el documento desde el sistema.</p></div></div></body></html>';
  return new Response(html, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== self.location.origin || u.pathname.indexOf('/pdf/') !== 0) return;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return limpiar(cache).then(function () { return cache.match(u.pathname); }).then(function (r) { return r || vencido(); });
  }));
});
