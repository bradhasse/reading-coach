/* Reading Coach sync — the whole server.
 *
 * Two routes, no dependencies, no accounts, and nothing readable stored.
 *
 * The client sends a 64-character hex id that is SHA-256 of the family
 * code, and a body that is already AES-GCM ciphertext. The code itself
 * never leaves the device, so this Worker — and anyone who ever gets a
 * copy of the database — can tell how many families exist and when they
 * last read a lesson, and nothing else at all.
 *
 * Deploy:  npx wrangler deploy        (see README.md in this folder)
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400'
};

const MAX_BODY = 512 * 1024;   // a very large family is a few tens of KB

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json' }, CORS)
  });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    const id = new URL(request.url).pathname.replace(/^\/+/, '');
    if (!/^[a-f0-9]{64}$/.test(id)) return json({ error: 'bad id' }, 400);

    try {
      if (request.method === 'GET') {
        const row = await env.DB
          .prepare('SELECT body, updated FROM blobs WHERE id = ?1')
          .bind(id).first();
        return json(row ? { body: row.body, updated: row.updated } : { body: null, updated: 0 });
      }

      if (request.method === 'PUT') {
        const body = await request.text();
        if (!body) return json({ error: 'empty' }, 400);
        if (body.length > MAX_BODY) return json({ error: 'too big' }, 413);
        const now = Date.now();
        await env.DB.prepare(
          'INSERT INTO blobs (id, body, updated) VALUES (?1, ?2, ?3) ' +
          'ON CONFLICT(id) DO UPDATE SET body = excluded.body, updated = excluded.updated'
        ).bind(id, body, now).run();
        return json({ ok: true, updated: now });
      }
    } catch (err) {
      /* The app treats every failure as "no sync this time" and carries on
         from local storage, so a bad day here is never a lost lesson. */
      return json({ error: 'server' }, 500);
    }

    return json({ error: 'method' }, 405);
  }
};
