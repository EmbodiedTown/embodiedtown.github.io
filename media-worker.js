'use strict';

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

// Only the requesting tab can supply decrypted media. The worker keeps no keys or cache.
async function media(request, clientId, name) {
  const client = clientId && await self.clients.get(clientId);
  if (!client) return new Response(null, {status:403});
  const channel = new MessageChannel();
  const blob = await new Promise(resolve => {
    const timeout = setTimeout(() => resolve(null), 90000);
    channel.port1.onmessage = event => {
      clearTimeout(timeout);
      resolve(event.data);
    };
    client.postMessage({type:'town-media', name}, [channel.port2]);
  });
  channel.port1.close();
  if (!(blob instanceof Blob)) return new Response(null, {status:403});

  const headers = {'Content-Type':blob.type, 'Cache-Control':'no-store', 'Accept-Ranges':'bytes'};
  const range = request.headers.get('range');
  if (!range) return new Response(blob, {headers});
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  const start = match?.[1] ? Number(match[1]) : Math.max(0, blob.size - Number(match?.[2]));
  const end = match?.[1] && match[2] ? Math.min(blob.size-1,Number(match[2])) : blob.size-1;
  if (!match || start > end) {
    return new Response(null, {status:416, headers:{'Content-Range':`bytes */${blob.size}`}});
  }
  headers['Content-Range'] = `bytes ${start}-${end}/${blob.size}`;
  headers['Content-Length'] = String(end-start+1);
  return new Response(blob.slice(start,end+1), {status:206,headers});
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const match = /^\/media\/([\w.-]+)$/.exec(url.pathname);
  if (url.origin === self.location.origin && match) {
    event.respondWith(media(event.request,event.clientId,match[1]));
  }
});
