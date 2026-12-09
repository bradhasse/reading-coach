/* Exercises server-vercel/api/sync.js against a stand-in PostgREST, so the
   real @supabase/supabase-js code path runs. Touches no real database. */
import http from 'node:http';

const PORT = 8799;
const rows = new Map();

const fake = http.createServer((req, res) => {
  let raw = '';
  req.on('data', c => { raw += c; });
  req.on('end', () => {
    const u = new URL(req.url, 'http://x');
    const single = (req.headers.accept || '').includes('pgrst.object');
    if (req.method === 'GET') {
      const id = (u.searchParams.get('id') || '').replace(/^eq\./, '');
      const row = rows.get(id);
      if (single && !row) {                         // PostgREST's zero-row shape
        res.writeHead(406, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ code: 'PGRST116', message: '0 rows' }));
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(single ? row : (row ? [row] : [])));
    }
    if (req.method === 'POST') {                    // upsert
      var sent = JSON.parse(raw);
      for (const r of (Array.isArray(sent) ? sent : [sent])) rows.set(r.id, r);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      return res.end('');
    }
    res.writeHead(405); res.end();
  });
});
await new Promise(r => fake.listen(PORT, '127.0.0.1', r));

process.env.SUPABASE_URL = 'http://127.0.0.1:' + PORT;
process.env.SUPABASE_SERVICE_KEY = 'test-key-not-real';

const dir = new URL('.', import.meta.url).pathname;
const { default: handler } = await import(dir + 'api/sync.js');

function res$() {
  const r = { code: 0, payload: null, headers: {} };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  r.status = c => { r.code = c; return r; };
  r.json = p => { r.payload = p; return r; };
  r.end = () => r;
  return r;
}
async function call(method, id, body, { asBuffer = false, asStream = false } = {}) {
  const req = { method, query: id === undefined ? {} : { id } };
  if (asStream && body != null) {
    req[Symbol.asyncIterator] = async function* () { yield body; };
  } else if (body != null) {
    req.body = asBuffer ? Buffer.from(body, 'utf8') : body;
  }
  const r = res$();
  await handler(req, r);
  return r;
}

const ID = 'a'.repeat(64);
const out = [];
const t = (name, got, want) =>
  out.push(`${JSON.stringify(got) === JSON.stringify(want) ? 'PASS' : 'FAIL'}  ${name}` +
           (JSON.stringify(got) === JSON.stringify(want) ? '' : `\n        got  ${JSON.stringify(got)}\n        want ${JSON.stringify(want)}`));

let r;
r = await call('OPTIONS', ID);                 t('preflight is 204', r.code, 204);
t('CORS header set', r.headers['Access-Control-Allow-Origin'], '*');
r = await call('GET', 'nope');                 t('bad id rejected', [r.code, r.payload], [400, { error: 'bad id' }]);
r = await call('GET');                         t('missing id rejected', r.code, 400);
r = await call('GET', ID);                     t('GET on empty is an empty answer', [r.code, r.payload], [200, { body: null, updated: 0 }]);
r = await call('PUT', ID, 'ciphertext-as-string');
t('PUT with a string body', [r.code, r.payload.ok], [200, true]);
r = await call('GET', ID);                     t('GET reads it back', [r.code, r.payload.body], [200, 'ciphertext-as-string']);
r = await call('PUT', ID, 'from-a-buffer', { asBuffer: true });
t('PUT with a Buffer body', r.code, 200);
r = await call('GET', ID);                     t('Buffer body round-trips', r.payload.body, 'from-a-buffer');
r = await call('PUT', ID, 'straight-off-the-stream', { asStream: true });
t('PUT with an unread stream', r.code, 200);
r = await call('GET', ID);                     t('stream body round-trips', r.payload.body, 'straight-off-the-stream');
r = await call('PUT', ID, '');                 t('empty PUT rejected', [r.code, r.payload], [400, { error: 'empty' }]);
r = await call('PUT', ID, 'x'.repeat(512 * 1024 + 1));
t('oversized PUT rejected', [r.code, r.payload], [413, { error: 'too big' }]);
r = await call('DELETE', ID);                  t('DELETE not allowed', [r.code, r.payload], [405, { error: 'method' }]);
r = await call('GET', ID);                     t('data survived all that', r.payload.body, 'straight-off-the-stream');

console.log(out.join('\n'));
console.log(out.some(l => l.startsWith('FAIL')) ? '\nSOME FAILED' : '\nall ' + out.length + ' passed');
fake.close();
process.exit(out.some(l => l.startsWith('FAIL')) ? 1 : 0);
