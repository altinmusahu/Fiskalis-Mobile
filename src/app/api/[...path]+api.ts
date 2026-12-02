import appJson from '../../../app.json';

/**
 * Same-origin proxy to the Fiskalis API, used by the WEB build only.
 *
 * Browsers block direct calls from http://localhost:8081 to https://fiskalis.ch
 * (CORS). On web the app calls `/api/...` on its own server instead, and this
 * route forwards the request server-side, where CORS does not apply.
 * Native apps (Expo Go, dev and store builds) call fiskalis.ch directly.
 */

const UPSTREAM = appJson.expo.extra.apiUrl.replace(/\/+$/, '');
const USER_AGENT = `FiskalisApp/${appJson.expo.version} (Web)`;

/** Request headers the API cares about. Everything else (cookies, origin…) stays behind. */
const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'authorization',
  'content-type',
  'x-fiskalis-client',
  'x-fiskalis-year',
];

/** Response headers that must not be copied: the body is re-sent already decoded. */
const DROPPED_RESPONSE_HEADERS = new Set([
  'connection',
  'content-encoding',
  'content-length',
  'keep-alive',
  'set-cookie',
  'transfer-encoding',
]);

async function proxy(request: Request): Promise<Response> {
  const { pathname, search } = new URL(request.url);

  const headers = new Headers({ 'user-agent': USER_AGENT });
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  let upstream: Response;
  try {
    upstream = await fetch(`${UPSTREAM}${pathname}${search}`, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
    });
  } catch {
    return Response.json(
      { error: { code: 'SERVICE_UNAVAILABLE', message: 'Could not reach the Fiskalis API' } },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, name) => {
    if (!DROPPED_RESPONSE_HEADERS.has(name.toLowerCase())) responseHeaders.set(name, value);
  });

  const noBody = upstream.status === 204 || upstream.status === 304 || request.method === 'HEAD';
  return new Response(noBody ? null : await upstream.arrayBuffer(), {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export { proxy as DELETE, proxy as GET, proxy as PATCH, proxy as POST, proxy as PUT };
