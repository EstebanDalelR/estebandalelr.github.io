// Cloudflare Pages Function: serve /batteries/audio/* from an R2 bucket binding
// (AUDIO_BUCKET -> `ghost` bucket, keys under `batteries/audio/...`).
// Keeps the rest of the bucket private while serving audio on the same origin
// with HTTP Range support, ETag/304, and immutable caching for MP3s.

function parseRange(rangeHeader, size) {
  if (!rangeHeader || !rangeHeader.startsWith('bytes=')) return null;
  const spec = rangeHeader.slice(6).split(',')[0].trim();
  const [startStr, endStr] = spec.split('-');

  let start;
  let end;
  if (startStr === '') {
    const suffix = Number(endStr);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(startStr);
    end = endStr === '' ? size - 1 : Number(endStr);
  }

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end >= size ||
    start > end
  ) {
    return { invalid: true };
  }
  return { offset: start, length: end - start + 1, start, end };
}

function defaultContentType(key) {
  if (key.endsWith('.mp3')) return 'audio/mpeg';
  if (key.endsWith('.json')) return 'application/json; charset=utf-8';
  return 'application/octet-stream';
}

function defaultCacheControl(key) {
  if (key.endsWith('.mp3')) return 'public, max-age=31536000, immutable';
  if (key.endsWith('.json')) return 'public, max-age=3600';
  return 'public, max-age=86400';
}

export async function onRequest({ request, env, params }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  // Fallback to static Pages assets when AUDIO_BUCKET is not bound (e.g. local or pre-binding).
  const bucket = env.AUDIO_BUCKET;
  if (!bucket) {
    return env.ASSETS.fetch(request);
  }

  const rawPath = Array.isArray(params.path) ? params.path.join('/') : params.path || '';
  if (!rawPath || rawPath.includes('..')) {
    return new Response('Bad Request', { status: 400 });
  }

  const key = `batteries/audio/${rawPath}`;
  const rangeHeader = request.headers.get('Range');

  if (request.method === 'HEAD') {
    const head = await bucket.head(key);
    if (!head) return new Response('Not Found', { status: 404 });
    const headers = new Headers();
    head.writeHttpMetadata(headers);
    headers.set('ETag', head.httpEtag);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Content-Length', String(head.size));
    if (!headers.has('Content-Type')) headers.set('Content-Type', defaultContentType(key));
    if (!headers.has('Cache-Control')) headers.set('Cache-Control', defaultCacheControl(key));
    headers.set('Access-Control-Allow-Origin', '*');
    return new Response(null, { status: 200, headers });
  }

  if (rangeHeader) {
    const head = await bucket.head(key);
    if (!head) return new Response('Not Found', { status: 404 });

    const parsed = parseRange(rangeHeader, head.size);
    if (parsed && parsed.invalid) {
      return new Response('Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${head.size}` },
      });
    }

    if (parsed) {
      const obj = await bucket.get(key, {
        range: { offset: parsed.offset, length: parsed.length },
      });
      if (!obj) return new Response('Not Found', { status: 404 });

      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set('ETag', obj.httpEtag);
      headers.set('Accept-Ranges', 'bytes');
      headers.set('Content-Range', `bytes ${parsed.start}-${parsed.end}/${head.size}`);
      headers.set('Content-Length', String(parsed.length));
      if (!headers.has('Content-Type')) headers.set('Content-Type', defaultContentType(key));
      if (!headers.has('Cache-Control')) headers.set('Cache-Control', defaultCacheControl(key));
      headers.set('Access-Control-Allow-Origin', '*');
      return new Response(obj.body, { status: 206, headers });
    }
  }

  const ifNoneMatch = request.headers.get('If-None-Match');
  const obj = await bucket.get(key, ifNoneMatch ? { onlyIf: { etagDoesNotMatch: ifNoneMatch } } : undefined);
  if (!obj) return new Response('Not Found', { status: 404 });

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('ETag', obj.httpEtag);
  headers.set('Accept-Ranges', 'bytes');
  if (!headers.has('Content-Type')) headers.set('Content-Type', defaultContentType(key));
  if (!headers.has('Cache-Control')) headers.set('Cache-Control', defaultCacheControl(key));
  headers.set('Access-Control-Allow-Origin', '*');

  if (!('body' in obj) || obj.body === null) {
    return new Response(null, { status: 304, headers });
  }

  headers.set('Content-Length', String(obj.size));
  return new Response(obj.body, { status: 200, headers });
}
