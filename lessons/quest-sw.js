// Registered only for ./day-quest.html. Never cache or rewrite the rest of the site.
'use strict';
const revision = new URL(self.location.href).searchParams.get('v') || '1';
const base = new URL('./', self.location.href);
const page = new URL('day-quest.html', base);
const prefix = 'lera:' + page.pathname + ':';
const shellName = prefix + 'shell:' + revision;
const mediaName = prefix + 'media:' + revision;
const shell = new Set([
  'day-quest.html', 'quest.css', 'quest.js', 'quest-data.js',
  'quest-cache.js', 'quest-report.js', 'quest-report.css'
].map(file => new URL(file, base).href));
const images = new Set(Array.from({length:5}, (_, i) => new URL('media/day/' + i + '.webp', base).href));

async function installShell() {
  const cache = await caches.open(shellName);
  await cache.addAll([...shell].map(url => new Request(url, {cache:'reload'})));
}

self.addEventListener('install', event => {
  event.waitUntil(installShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name =>
      name.startsWith(prefix) && name !== shellName && name !== mediaName
    ).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data !== 'repair-shell' || !event.ports[0]) return;
  event.waitUntil(installShell().then(
    () => event.ports[0].postMessage(true),
    () => event.ports[0].postMessage(false)
  ));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  if (!shell.has(url.href) && !images.has(url.href)) return;
  if (images.has(url.href) && request.cache === 'reload') return;
  // First paint may request an image before restore() has created its blob URL.
  // Videos play from complete blobs; leave live HTTP byte ranges to the browser.
  const cacheName = shell.has(url.href) ? shellName : mediaName;
  event.respondWith((async () => {
    const saved = await caches.match(url.href, {cacheName});
    return saved || fetch(request);
  })());
});
