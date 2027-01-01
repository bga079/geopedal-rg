const CACHE_NAME = 'geopedal-rg-v4';
 
const URLS_PARA_CACHE = [
  './',
  './index.html',
  './mapa.html',
  './images/logo_capa.webp',
  './images/mosaico_rio_grande.webp',
  './images/geo_pedal_rg.webp',
  './data/PERFILALTIMTRICO_2.png',
 
  // CSS
  './css/leaflet.css',
  './css/L.Control.Layers.Tree.css',
  './css/L.Control.Locate.min.css',
  './css/qgis2web.css',
  './css/fontawesome-all.min.css',
  './css/leaflet.photon.css',
 
  // JS
  './js/qgis2web_expressions.js',
  './js/leaflet.js',
  './js/L.Control.Layers.Tree.min.js',
  './js/L.Control.Locate.min.js',
  './js/multi-style-layer.js',
  './js/leaflet.rotatedMarker.js',
  './js/leaflet.pattern.js',
  './js/leaflet-hash.js',
  './js/Autolinker.min.js',
  './js/rbush.min.js',
  './js/labelgun.min.js',
  './js/labels.js',
  './js/leaflet.photon.js',
 
  // Camadas em /data/
  './data/AtraesRurais_3.js',
  './data/AtraesUrbanas_4.js',
  './data/LojasOficinas_5.js',
  './data/SeguranaEmergncia_6.js',
  './data/COMPARTILHADO_7.js',
  './data/CICLOVIAS_8.js',
  './data/CICLOFAIXAS_9.js',
  './data/PistasBMXDIRTYPARK_10.js',
  './data/CassinoxBarraChuFaixalitornea_11.js',
  './data/VoltaLagunadosPatos_12.js',
  './data/VoltaLagoaMirim_13.js',
  './data/Veldromos_14.js',
  './data/RedeViriaPavimentada_15.js',
  './data/Rota5MTBGRAVEL_16.js',
  './data/Rota4MTBGRAVEL_17.js',
  './data/Rota3MTBGRAVEL_18.js',
  './data/Rota2MTBGRAVEL_19.js',
  './data/Rota1MTBGRAVEL_20.js',
  './data/Rota5MTBGRAVEL_21.js',
  './data/Rota4MTBGRAVEL_22.js',
  './data/Rota3MTBGRAVELROAD_23.js',
  './data/Rota2MTBGRAVELROAD_24.js',
  './data/Rota1MTBGRAVEL_25.js',
  './data/Rota6MTBGRAVELROAD_26.js',
  './data/Rota5MTBGRAVEL_27.js',
  './data/Rota4MTBGRAVELROAD_28.js',
  './data/Rota3MTBGRAVELROAD_29.js',
  './data/Rota2MTBGRAVEL_30.js',
  './data/Rota1MTBGRAVEL_31.js',
  './data/Rota7MTBGRAVEL_32.js',
  './data/Rota6MTBGRAVEL_33.js',
  './data/Rota5MTBGRAVEL_34.js',
  './data/Rota4MTBGRAVEL_35.js',
  './data/Rota3MTBGRAVEL_36.js',
  './data/Rota2MTBGRAVELROAD_37.js',
  './data/Rota1MTBGRAVEL_38.js',
  './data/Rota6_39.js',
  './data/Rota5_40.js',
  './data/Rota4_41.js',
  './data/Rota3_42.js',
  './data/Rota2_43.js',
  './data/Rota1_44.js',
  './data/Rota7_45.js'
];
 
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        URLS_PARA_CACHE.map((url) =>
          cache.add(url).catch((err) => {
            console.warn('Falha ao colocar em cache:', url, err);
          })
        )
      );
    }).then(() => self.skipWaiting())
  );
});
 
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});
 
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
 
  const url = new URL(event.request.url);
  // Evita interferir em chamadas externas (Google Maps, YouTube, Nominatim)
  if (url.origin !== self.location.origin) return;
 
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request, { ignoreSearch: true });
        if (cached) return cached;
 
        // Se for navegação para página (ex.: ./ ou ./mapa.html), tenta fallback coerente
        if (event.request.mode === 'navigate') {
          if (url.pathname.endsWith('mapa.html')) {
            return (await caches.match('./mapa.html')) || (await caches.match('./index.html'));
          }
          return await caches.match('./index.html');
        }
        return Response.error();
      })
  );
});