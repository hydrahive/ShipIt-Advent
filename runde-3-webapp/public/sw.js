const build = '__BUILD__';
const scope = self.registration.scope;
const prefix = `wb3:${scope}:`;
const name = prefix + build;
const local = path => new URL(path, scope).href;

self.addEventListener('install', event => event.waitUntil((async () => {
  const response = await fetch(local('sw-manifest.json'), {cache:'no-store'});
  const manifest = await response.json();
  if (manifest.build !== build) throw new Error('Uneinheitlicher Build');
  const cache = await caches.open(name);
  await cache.addAll(manifest.shell.map(path => new Request(local(path), {cache:'reload'})));
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== name).map(k => caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('message', event => {
  if (event.data === 'aktualisieren') event.waitUntil(self.skipWaiting());
});

// MP3: Ganze Datei speichern, auch wenn der Player nur einen Bereich anfordert.
async function ausschnitt(response, range) {
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match || response.status !== 200) return response;
  const blob = await response.blob();
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), blob.size-1) : blob.size-1;
  if (start > end) return new Response(null, {status:416, headers:{'Content-Range':`bytes */${blob.size}`}});
  return new Response(blob.slice(start,end+1,blob.type), {status:206, headers:{
    'Content-Range':`bytes ${start}-${end}/${blob.size}`, 'Accept-Ranges':'bytes', 'Content-Length':String(end-start+1),
  }});
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(scope)) return;
  const path = req.url.slice(scope.length);
  const navigation = req.mode === 'navigate';
  const media = /^(bilder|audio)\//.test(path);
  if (!navigation && !media && !/^(assets\/|manifest\.webmanifest$|index\.html$|favicon\.png$)/.test(path)) return;
  const url = navigation ? local('index.html') : req.url;
  const cache = caches.open(name);
  const hit = cache.then(c => c.match(url));
  // Bei Medien den Treffer sofort liefern, Aktualisierung unabhängig abschließen.
  const fresh = hit.then(async old => {
    if (old && !media) return old;
    const response = await fetch(url);
    if (response.status === 200 && !response.headers.get('Content-Type')?.includes('text/html')) {
      await (await cache).put(url, response.clone()).catch(() => {});
    }
    return response;
  });
  event.waitUntil(fresh.catch(() => {}));
  event.respondWith(hit.then(async old => {
    const response = old || await fresh;
    return req.headers.has('Range') ? ausschnitt(response, req.headers.get('Range')) : response;
  }));
});
