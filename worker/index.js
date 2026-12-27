/**
 * Worker entry point.
 *
 * Cloudflare deployed this project as a Worker with static assets rather than
 * a Pages project, so the Pages `functions/` convention never gets wired up.
 * This routes the two API paths to those same handlers and hands anything else
 * to the static asset server.
 */

import { onRequestPost as contact } from '../functions/api/contact.js';
import { onRequestGet as subscribers } from '../functions/api/subscribers.js';

// Noor's site lives in its own Worker on a different account. /noor/ proxies
// it so the address bar stays on tayyabkhan.com. Safe to proxy because every
// path inside it is relative -- there are no root-absolute references to break.
const NOOR_ORIGIN = 'https://tiny-river-e0cd.tayyabkhanfilmz.workers.dev';

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // one canonical host: www -> apex, permanently
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }

    // the editing page moved from /youtube-video-editing/ to /edit; keep old
    // links (outreach emails, referrals, search results) working, permanently
    if (url.pathname === '/youtube-video-editing' || url.pathname === '/youtube-video-editing/') {
      return Response.redirect(new URL('/edit' + url.search, url).toString(), 301);
    }

    // /noor -> /noor/ so the relative links inside it resolve correctly
    if (url.pathname === '/noor') {
      return Response.redirect(new URL('/noor/', url).toString(), 301);
    }

    if (url.pathname.startsWith('/noor/')) {
      const target = new URL(url.pathname.slice('/noor'.length) + url.search, NOOR_ORIGIN);
      const upstream = await fetch(target, {
        method: request.method,
        headers: request.headers,
        body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
        redirect: 'manual',
      });
      const out = new Response(upstream.body, upstream);

      // That site strips .html and answers with root-relative redirects like
      // "/bored". Left alone the browser resolves those against tayyabkhan.com
      // and lands outside /noor entirely, so re-point them back under the path.
      const loc = upstream.headers.get('location');
      if (loc) {
        if (loc.startsWith('/')) out.headers.set('location', '/noor' + loc);
        else if (loc.startsWith(NOOR_ORIGIN)) out.headers.set('location', '/noor' + loc.slice(NOOR_ORIGIN.length));
      }

      // personal page: reachable if he sends the link, invisible to search
      out.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return out;
    }

    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') return methodNotAllowed('POST');
      return contact({ request, env });
    }

    if (url.pathname === '/api/subscribers') {
      if (request.method !== 'GET') return methodNotAllowed('GET');
      return subscribers({ request, env });
    }

    // the site itself, plus headers the static server does not set
    const res = await part(request, await env.ASSETS.fetch(request));
    const out = new Response(res.body, res);
    // ?v= is the file's own fingerprint (bump-assets.sh), so that address never changes what it
    // holds and a browser can keep it. pages themselves are still checked every time
    if (url.searchParams.has('v') && url.pathname.startsWith('/assets/') && (res.ok || res.status === 304))
      out.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) out.headers.set(k, v);
    return out;
  },
};

/**
 * "just this bit of the file, please". A browser asks for that to skip around in
 * a video, and the static server always answers with the whole file, which sends
 * Chrome back to the beginning. So the bit is cut out here.
 */
async function part(request, res) {
  const want = request.headers.get('Range');
  if (!want || request.method !== 'GET' || res.status !== 200 || res.headers.get('Content-Encoding')) return res;
  const m = /^bytes=(\d*)-(\d*)$/.exec(want.trim());
  if (!m || (!m[1] && !m[2])) return res;                    // several bits at once: the whole file is a fair answer
  const since = request.headers.get('If-Range');             // they hold an older copy: they need all of it
  if (since && since !== res.headers.get('ETag')) return res;

  let body = res.body;
  let size = Number(res.headers.get('Content-Length'));
  if (!size) { body = await res.arrayBuffer(); size = body.byteLength; }

  const from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));      // "-500" is the last 500
  const to = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  const headers = new Headers(res.headers);
  headers.set('Accept-Ranges', 'bytes');
  if (from > to) {
    if (body && body.cancel) await body.cancel();
    headers.set('Content-Range', `bytes */${size}`);
    headers.set('Content-Length', '0');
    return new Response(null, { status: 416, headers });
  }

  // from the very start to the very end is what a video asks for first. that goes straight through
  if (from > 0 || to < size - 1) {
    if (!(body instanceof ArrayBuffer)) body = await res.arrayBuffer();
    body = body.slice(from, to + 1);
  }
  headers.set('Content-Range', `bytes ${from}-${to}/${size}`);
  headers.set('Content-Length', String(to - from + 1));
  return new Response(body, { status: 206, headers });
}

function methodNotAllowed(allowed) {
  return new Response(JSON.stringify({ error: 'method not allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json', Allow: allowed },
  });
}
