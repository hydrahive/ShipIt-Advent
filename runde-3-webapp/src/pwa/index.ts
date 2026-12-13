import './pwa.css';

function angebot(worker: ServiceWorker) {
  if (document.getElementById('pwa-hinweis')) return;
  const hinweis = document.createElement('aside');
  hinweis.id = 'pwa-hinweis';
  hinweis.setAttribute('role', 'status');
  hinweis.innerHTML = `Neue Rezepte im Ofen – neu laden?
    <button class="knopf gruen">Neu laden</button><button class="chip">Später</button>`;
  const [laden, spaeter] = hinweis.querySelectorAll('button');
  spaeter.onclick = () => hinweis.remove();
  laden.onclick = () => {
    if (worker.state === 'activated') return location.reload();
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {once:true});
    worker.postMessage('aktualisieren');
  };
  document.body.append(hinweis);
}

// Beim ersten Direktaufruf kann das Foto schon vor clients.claim() geladen sein.
function ersteBilder() {
  const bilder = new URL('./bilder/', document.baseURI).href;
  for (const img of document.images) {
    if (img.src.startsWith(bilder)) void fetch(img.src).catch(() => {});
  }
}

export function init() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  if (!sw.controller) sw.addEventListener('controllerchange', ersteBilder, {once:true});
  void sw.register('./sw.js', {scope:'./'}).then(reg => {
    if (reg.waiting && sw.controller) angebot(reg.waiting);
    function beobachten() {
      const worker = reg.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && sw.controller) angebot(worker);
      });
    }
    beobachten();
    reg.addEventListener('updatefound', beobachten);
  }).catch(() => { /* Ohne Speicherzugriff bleibt die Online-Ausgabe bedienbar. */ });
}
