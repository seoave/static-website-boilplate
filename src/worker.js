const consentVersion = 'demo-1';
const maxBodyBytes = 32_768;

function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

async function readSubmission(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;

  const decoder = new TextDecoder();
  let bytes = 0;
  let body = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBodyBytes) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
  return new URLSearchParams(body + decoder.decode());
}

async function verifyTurnstile(env, token) {
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error('Turnstile verification is unavailable');

  const result = await response.json();
  return result.success && result.hostname === env.TURNSTILE_HOSTNAME;
}

async function notify(env, id) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `contact/${id}`,
        },
        body: JSON.stringify({
          from: env.CONTACT_FROM,
          to: [env.CONTACT_TO],
          subject: 'New Lumafern Bio demo submission',
          text: `A test submission was saved in D1. Reference: ${id}`,
        }),
        signal: AbortSignal.timeout(5_000),
      });
      if (response.ok) {
        const result = await response.json();
        return typeof result.id === 'string' ? result.id : null;
      }
      if (response.status < 500 && response.status !== 429) return null;
    } catch {
      // Repeat transient failures with the same provider idempotency key.
    }
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contact') return new Response('Not found', { status: 404 });

    if (!['GET', 'POST'].includes(request.method)) {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, POST' } });
    }

    if (!env.CONTACT_DB || !env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY ||
        !env.TURNSTILE_HOSTNAME || !env.RESEND_API_KEY || !env.CONTACT_FROM || !env.CONTACT_TO) {
      return json({ error: 'The demo form is currently unavailable.' }, 503);
    }

    if (request.method === 'GET') return json({ siteKey: env.TURNSTILE_SITE_KEY });
    if (request.headers.get('Origin') !== url.origin) return json({ error: 'Invalid origin.' }, 403);
    if (request.headers.get('Content-Type')?.split(';', 1)[0] !== 'application/x-www-form-urlencoded') {
      return json({ error: 'Unsupported submission format.' }, 415);
    }

    let form;
    try {
      form = await readSubmission(request);
    } catch {
      return json({ error: 'The submission could not be read.' }, 400);
    }
    if (!form) return json({ error: 'The submission is too large or empty.' }, 400);

    const name = form.get('name')?.trim();
    const email = form.get('email')?.trim();
    const message = form.get('message')?.trim();
    const token = form.get('cf-turnstile-response');

    if (!name || name.length > 100 || !email || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 3_000 ||
        form.get('consent') !== 'yes') {
      return json({ error: 'Check the name, email, message and consent fields.' }, 400);
    }
    if (!token || token.length > 2_048) return json({ error: 'Complete the spam check.' }, 403);

    try {
      if (!await verifyTurnstile(env, token)) return json({ error: 'The spam check expired or failed. Try again.' }, 403);
    } catch {
      return json({ error: 'The spam check is temporarily unavailable. Try again.' }, 503);
    }

    const id = crypto.randomUUID();
    try {
      await env.CONTACT_DB.prepare(`
        INSERT INTO contact_submissions (id, name, email, message, consent_version)
        VALUES (?, ?, ?, ?, ?)
      `).bind(id, name, email, message, consentVersion).run();
    } catch {
      return json({ error: 'The application could not save the submission. Try again.' }, 503);
    }

    const notificationId = await notify(env, id);
    try {
      await env.CONTACT_DB.prepare(`
        UPDATE contact_submissions SET notification_status = ?, notification_id = ? WHERE id = ?
      `).bind(notificationId ? 'sent' : 'failed', notificationId, id).run();
    } catch {
      console.error('Could not record contact notification status', id);
    }
    return json({ id, notificationAccepted: Boolean(notificationId) }, 201);
  },
};
