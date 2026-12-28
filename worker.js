import { handleAuth, handleSessionStart, handleAiEnsemble } from './ai-ensemble-handler.js';

const ALLOWED_ORIGINS = new Set([
  'https://me9875.github.io',
  'https://lime9875.github.io'
]);

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : '';
  const headers = {
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400'
  };
  if (allowOrigin) headers['Access-Control-Allow-Origin'] = allowOrigin;
  return headers;
}

function withCors(resp, request) {
  const next = new Response(resp.body, resp);
  const extra = corsHeaders(request);
  for (const [k, v] of Object.entries(extra)) next.headers.set(k, v);
  return next;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    if (url.pathname === '/api/auth') {
      if (request.method === 'POST') return withCors(await handleAuth({ request, env }), request);
      return withCors(new Response('Method Not Allowed', { status: 405 }), request);
    }

    if (url.pathname === '/api/sessions/start') {
      if (request.method === 'POST') return withCors(await handleSessionStart({ request, env }), request);
      return withCors(new Response('Method Not Allowed', { status: 405 }), request);
    }

    if (url.pathname === '/api/ai-ensemble' || url.pathname === '/api/claude-analyze') {
      if (request.method === 'POST') return withCors(await handleAiEnsemble({ request, env }), request);
      return withCors(new Response('Method Not Allowed', { status: 405 }), request);
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      const resp = await env.ASSETS.fetch(request);
      const next = new Response(resp.body, resp);
      next.headers.set('X-Frame-Options', 'DENY');
      next.headers.set('X-Content-Type-Options', 'nosniff');
      next.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      next.headers.set('Content-Security-Policy', "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self' https:;");
      return next;
    }

    return new Response('Not Found', { status: 404 });
  }
};
