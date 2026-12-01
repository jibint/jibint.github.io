import assert from 'node:assert/strict';
import {
  pagesOrigin,
  trustedPublicOrigin,
  publicCorsHeaders,
  publicJson,
  publicPreflight,
} from '../lib/public-cors.ts';

const backendOrigin = 'https://portfolio-backend.example';
const url = backendOrigin + '/api/contact';
let passed = 0;

function request(origin, extraHeaders = {}, method = 'OPTIONS') {
  return new Request(url, {
    method,
    headers: {
      ...(origin === undefined ? {} : { Origin: origin }),
      ...extraHeaders,
    },
  });
}

function check(label, run) {
  run();
  passed += 1;
  console.log('PASS ' + label);
}

function noBroadAccess(headers) {
  assert.notEqual(headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal(headers.get('Access-Control-Allow-Credentials'), null);
}

check('exact GitHub Pages origin and same-origin contact are allowed', () => {
  assert.equal(pagesOrigin, 'https://jibint.github.io');
  assert.equal(trustedPublicOrigin(request(pagesOrigin)), true);
  assert.equal(trustedPublicOrigin(request(backendOrigin)), true);
  // A cross-site Fetch Metadata value is expected for the approved static site.
  assert.equal(trustedPublicOrigin(request(pagesOrigin, { 'Sec-Fetch-Site': 'cross-site' })), true);
});

check('missing, null, substring, suffix, non-HTTPS and alternate-port origins are rejected', () => {
  for (const origin of [
    undefined,
    'null',
    'https://evil.example',
    'https://jibint.github.io.evil.example',
    'https://evil-jibint.github.io',
    'https://evil.example/?origin=https://jibint.github.io',
    'http://jibint.github.io',
    'https://jibint.github.io:444',
    'https://jibint.github.io/',
  ]) {
    const req = request(origin);
    assert.equal(trustedPublicOrigin(req), false, String(origin));
    const headers = publicCorsHeaders(req);
    assert.equal(headers.get('Access-Control-Allow-Origin'), null, String(origin));
    noBroadAccess(headers);
  }
});

for (const method of ['GET', 'POST']) {
  check(method + ' preflight permits the exact origin and only the requested method', () => {
    const response = publicPreflight(request(pagesOrigin, {
      'Access-Control-Request-Method': method,
      'Access-Control-Request-Headers': 'Content-Type',
    }), method);
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), pagesOrigin);
    assert.equal(response.headers.get('Access-Control-Allow-Methods'), method);
    assert.equal(response.headers.get('Access-Control-Allow-Headers'), 'Content-Type');
    assert.equal(response.headers.get('Access-Control-Max-Age'), '600');
    assert.equal(response.headers.get('Vary'), 'Origin');
    noBroadAccess(response.headers);
  });
}

check('simple GET preflight and case-insensitive Content-Type are accepted', () => {
  assert.equal(publicPreflight(request(pagesOrigin, {
    'Access-Control-Request-Method': 'GET',
  }), 'GET').status, 204);
  assert.equal(publicPreflight(request(pagesOrigin, {
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': '  content-TYPE  ',
  }), 'POST').status, 204);
});

check('preflight rejects foreign origins, method escalation and absent requested methods', () => {
  const rejected = [
    publicPreflight(request('https://evil.example', { 'Access-Control-Request-Method': 'POST' }), 'POST'),
    publicPreflight(request(undefined, { 'Access-Control-Request-Method': 'POST' }), 'POST'),
    publicPreflight(request(pagesOrigin, { 'Access-Control-Request-Method': 'DELETE' }), 'POST'),
    publicPreflight(request(pagesOrigin, { 'Access-Control-Request-Method': 'POST' }), 'GET'),
    publicPreflight(request(pagesOrigin), 'POST'),
  ];
  for (const response of rejected) {
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('Access-Control-Allow-Methods'), null);
    noBroadAccess(response.headers);
  }
  assert.equal(rejected[0].headers.get('Access-Control-Allow-Origin'), null);
});

check('preflight rejects unknown headers, including an Authorization request', () => {
  for (const requested of ['Authorization', 'X-Admin', 'Content-Type, X-Owner-Id', 'Content-Type, Authorization']) {
    const response = publicPreflight(request(pagesOrigin, {
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': requested,
    }), 'POST');
    assert.equal(response.status, 403, requested);
    assert.equal(response.headers.get('Access-Control-Allow-Headers'), null);
    noBroadAccess(response.headers);
  }
});

for (const status of [200, 400, 403, 429, 503]) {
  const response = publicJson(request(pagesOrigin), { error: 'Test response' }, status);
  assert.equal(response.status, status);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), pagesOrigin);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(response.headers.get('Vary'), 'Origin');
  assert.deepEqual(await response.json(), { error: 'Test response' });
  noBroadAccess(response.headers);
}
passed += 1;
console.log('PASS success and error JSON responses expose readable CORS responses to GitHub Pages');
console.log(`${passed} public CORS test groups passed`);
