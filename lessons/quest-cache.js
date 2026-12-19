// One complete response per file. A video element's normal byte-range requests
// cannot be used as evidence that the whole movie is available offline.
(() => {
  'use strict';
  const revision = '1';
  const base = new URL('./', location.href);
  const scope = new URL('day-quest.html', base);
  const worker = new URL('quest-sw.js?v=' + revision, base);
  const prefix = 'lera:' + scope.pathname + ':';
  const cacheName = prefix + 'media:' + revision;
  const shellName = prefix + 'shell:' + revision;
  const path = (i, ext) => 'media/day/' + i + '.' + ext;
  const files = Array.from({length:5}, (_, i) => [path(i, 'webp'), path(i, 'mp4')]).flat();
  const loaded = new Map();
  let busy, offline = false;

  async function shellAvailable() {
    const reg = await navigator.serviceWorker.getRegistration(scope.href);
    if (reg?.scope !== scope.href || reg.active?.scriptURL !== worker.href) return false;
    if (!(await caches.has(shellName))) return false;
    const cache = await caches.open(shellName);
    return (await cache.keys()).length === 7;
  }

  async function ensureShell(download) {
    if (!isSecureContext || !('serviceWorker' in navigator)) return false;
    if (!download) return shellAvailable();
    const reg = await navigator.serviceWorker.register(worker.href, {
      scope: scope.href, updateViaCache:'none'
    });
    const sw = reg.installing || reg.waiting || reg.active;
    if (!sw || sw.scriptURL !== worker.href) return false;
    if (sw.state !== 'activated') {
      await new Promise(resolve => {
        function changed() {
          if (sw.state !== 'activated' && sw.state !== 'redundant') return;
          sw.removeEventListener('statechange', changed);
          resolve();
        }
        sw.addEventListener('statechange', changed);
        changed();
      });
    }
    if (sw.state !== 'activated') return false;
    if (await shellAvailable()) return true;
    // The browser may have evicted the shell without uninstalling the worker.
    const channel = new MessageChannel();
    return new Promise(resolve => {
      channel.port1.onmessage = event => {
        channel.port1.close();
        resolve(event.data === true);
      };
      sw.postMessage('repair-shell', [channel.port2]);
    });
  }

  async function read(response, file, progress) {
    if (response.status !== 200) throw Error('HTTP ' + response.status);
    const length = response.headers.get('content-encoding') ? 0 : Number(response.headers.get('content-length'));
    const chunks = [];
    if (response.body && progress && length) {
      const reader = response.body.getReader();
      let total = 0;
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.byteLength;
        progress(Math.min(total / length, .99));
      }
    } else chunks.push(await response.blob());
    const video = file.endsWith('.mp4');
    const blob = new Blob(chunks, {type: video ? 'video/mp4' : 'image/webp'});
    const header = String.fromCharCode(...new Uint8Array(await blob.slice(0, 12).arrayBuffer()));
    const valid = video ? header.slice(4,8) === 'ftyp' :
      header.startsWith('RIFF') && header.slice(8) === 'WEBP';
    if (!valid || (length && length !== blob.size)) throw Error('Incomplete file');
    return blob;
  }

  async function run(job) {
    const parts = files.map(file => loaded.has(file) ? 1 : 0);
    function update(i, value) {
      parts[i] = value;
      // MP4s account for most of the download. Reserve the last 2% for the shell.
      job.fraction = .98 * parts.reduce((sum, n, k) => sum + n * (k % 2 ? .18 : .02), 0);
      job.listeners.forEach(fn => fn(job.fraction));
    }
    let cache;
    try {
      if (job.download || await caches.has(cacheName)) cache = await caches.open(cacheName);
    } catch { /* Storage denied or full. Object URLs still work in this tab. */ }
    if (!cache && !job.download) return loaded.size === files.length;
    let timer;
    const shell = cache && Promise.race([
      ensureShell(job.download).catch(() => false),
      new Promise(resolve => {timer = setTimeout(() => resolve(false), 45000)})
    ]);
    let next = 0, failed;
    async function consume() {
      while (next < files.length && !failed) {
        const i = next++, file = files[i], url = new URL(file, base).href;
        let item = loaded.get(file);
        if (!item && cache) {
          try {
            const hit = await cache.match(url);
            if (hit) item = {blob: await read(hit, file), stored:true};
          } catch { /* A damaged entry will be replaced by a full fetch. */ }
        }
        if (!item && job.download) {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 120000);
          try {
            const response = await fetch(url, {cache:'reload', signal:controller.signal});
            item = {blob: await read(response, file, value => update(i, value)), stored:false};
          } catch {
            failed = Error('Не удалось загрузить сцену ' + (Math.floor(i / 2) + 1) + '. Проверь соединение и повтори.');
          } finally { clearTimeout(timeout); }
        }
        if (!item) continue;
        if (!item.stored && cache && job.download) {
          try {
            await cache.put(url, new Response(item.blob, {headers:{
              'Content-Type':item.blob.type, 'Content-Length':String(item.blob.size)
            }}));
            item.stored = true;
          } catch { /* Quota exceeded. Retain the complete movie in memory. */ }
        }
        if (!item.url) item.url = URL.createObjectURL(item.blob);
        loaded.set(file, item);
        update(i, 1);
      }
    }
    await Promise.all([consume(), consume()]);
    if (failed) { clearTimeout(timer); throw failed; }
    offline = !!(await shell) && files.every(file => loaded.get(file)?.stored);
    clearTimeout(timer);
    if (loaded.size !== files.length) return false;
    job.fraction = 1;
    job.listeners.forEach(fn => fn(1));
    return true;
  }

  function start(download, onProgress) {
    if (busy && download && !busy.download) {
      return busy.promise.then(() => start(true, onProgress));
    }
    if (!busy) {
      const job = {download, listeners:new Set(), fraction:0};
      busy = job;
      job.promise = run(job).finally(() => {busy = null});
    }
    if (typeof onProgress === 'function') {
      busy.listeners.add(onProgress);
      onProgress(busy.fraction);
    }
    return busy.promise;
  }

  window.questMedia = {
    get ready() { return loaded.size === files.length },
    get offline() { return offline },
    url(i, ext) {
      const file = path(i, ext);
      return loaded.get(file)?.url || file;
    },
    prepare: fn => start(true, fn),
    restore: fn => start(false, fn).catch(() => false)
  };
})();
