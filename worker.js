/**
 * Cloudflare Worker backend for Royal Wedding Invitation Paid SaaS (₹299)
 * & Protected Admin Dashboard (Free Card Creation & Management).
 */

const ADMIN_USER_SHA256 = '0946b11bd9903a52f1e900f075b69ddfe6bd05f5443ddece51584805fff447ad';
const ADMIN_PASS_SHA256 = 'f1960a995368fe38e38ac76039bb2487189f67bfdf5333e119a0023bfbf0ef12';
const FALLBACK_SESSION_SECRET = 'rw-shahi-patra-edge-hmac-key-2026-v1';
const ADMIN_COOKIE_NAME = 'royal_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const MAX_IMAGE_BYTES = 3.5 * 1024 * 1024;
const MAX_AUDIO_BYTES = 8.5 * 1024 * 1024;

const encoder = new TextEncoder();

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(str) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(str || '')));
  return toHex(digest);
}

function timingSafeEqualStr(a, b) {
  const s1 = String(a || '');
  const s2 = String(b || '');
  if (s1.length !== s2.length) return false;
  let diff = 0;
  for (let i = 0; i < s1.length; i++) {
    diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
  }
  return diff === 0;
}

function b64UrlEncode(bytes) {
  let bin = '';
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlDecodeToBytes(str) {
  const padLen = (4 - (str.length % 4)) % 4;
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function getHmacKey(env) {
  const secret = String((env && env.SESSION_SECRET) || FALLBACK_SESSION_SECRET);
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function createAdminToken(username, env) {
  const payload = b64UrlEncode(
    encoder.encode(JSON.stringify({ u: username, exp: Date.now() + SESSION_TTL_MS }))
  );
  const key = await getHmacKey(env);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return payload + '.' + b64UrlEncode(sig);
}

async function verifyAdminToken(token, env) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 2) return null;
    const [payload, sigB64] = parts;
    const key = await getHmacKey(env);
    const sigBytes = b64UrlDecodeToBytes(sigB64);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(payload));
    if (!valid) return null;
    const data = JSON.parse(new TextDecoder().decode(b64UrlDecodeToBytes(payload)));
    if (!data || !data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

function getCookie(request, name) {
  const raw = request.headers.get('Cookie') || '';
  const pairs = raw.split(';');
  for (let i = 0; i < pairs.length; i++) {
    const idx = pairs[i].indexOf('=');
    if (idx === -1) continue;
    const k = pairs[i].slice(0, idx).trim();
    if (k === name) return decodeURIComponent(pairs[i].slice(idx + 1).trim());
  }
  return '';
}

async function isAdminAuthorized(request, env) {
  const token = getCookie(request, ADMIN_COOKIE_NAME);
  if (!token) return false;
  const parsed = await verifyAdminToken(token, env);
  return Boolean(parsed && parsed.u);
}

function buildCookieHeader(value, maxAgeSec, requestUrl) {
  const isHttps = String(requestUrl || '').startsWith('https://');
  return (
    ADMIN_COOKIE_NAME + '=' + encodeURIComponent(value) +
    '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAgeSec +
    (isHttps ? '; Secure' : '')
  );
}

function randomId(len = 8) {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < len; i++) out += chars[bytes[i] % chars.length];
  return out;
}

function slugifyCouple(cfg) {
  const bride = String((cfg && cfg.brideName) || '').trim();
  const groom = String((cfg && cfg.groomName) || '').trim();
  const base = [groom, bride]
    .filter(Boolean)
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return (base || 'royal-nikah') + '-' + randomId(4);
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

async function readIndexList(kv) {
  try {
    const raw = await kv.get('invites:index');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function upsertIndexEntry(kv, entry) {
  const list = await readIndexList(kv);
  const idx = list.findIndex((item) => item && item.id === entry.id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...entry };
  } else {
    list.unshift(entry);
  }
  await kv.put('invites:index', JSON.stringify(list));
}

async function removeIndexEntry(kv, id) {
  const list = await readIndexList(kv);
  const next = list.filter((item) => item && item.id !== id);
  await kv.put('invites:index', JSON.stringify(next));
}

async function handleHealth(env) {
  return json({ ok: true, kvBound: Boolean(env && env.INVITES_KV) });
}

async function handleAdminLogin(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'INVALID_JSON' }, 400);
  }

  const username = String((body && body.username) || '').trim();
  const password = String((body && body.password) || '');
  if (!username || !password) {
    return json({ ok: false, error: 'MISSING_CREDENTIALS' }, 400);
  }

  let valid = false;
  if (env && env.ADMIN_USER && env.ADMIN_PASS) {
    valid = timingSafeEqualStr(username, env.ADMIN_USER) && timingSafeEqualStr(password, env.ADMIN_PASS);
  } else {
    const [uHash, pHash] = await Promise.all([sha256Hex(username), sha256Hex(password)]);
    valid = timingSafeEqualStr(uHash, ADMIN_USER_SHA256) && timingSafeEqualStr(pHash, ADMIN_PASS_SHA256);
  }

  if (!valid) {
    return json({ ok: false, error: 'INVALID_CREDENTIALS' }, 401);
  }

  const token = await createAdminToken(username, env);
  return json(
    { ok: true, username },
    200,
    { 'Set-Cookie': buildCookieHeader(token, Math.floor(SESSION_TTL_MS / 1000), request.url) }
  );
}

async function handleAdminLogout(request) {
  return json(
    { ok: true },
    200,
    { 'Set-Cookie': buildCookieHeader('', 0, request.url) }
  );
}

async function handleAdminSession(request, env) {
  const authed = await isAdminAuthorized(request, env);
  return json({ ok: true, authenticated: authed });
}

async function handleUploadImage(request, env) {
  if (!env || !env.INVITES_KV) {
    return json({ ok: false, error: 'KV_NOT_CONFIGURED' }, 503);
  }
  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'INVALID_FORM' }, 400);
  }
  const file = form.get('image');
  if (!file || typeof file.arrayBuffer !== 'function') {
    return json({ ok: false, error: 'MISSING_IMAGE' }, 400);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return json({ ok: false, error: 'IMAGE_TOO_LARGE' }, 413);
  }
  const type = file.type && /^image\/(jpeg|jpg|png|webp)$/i.test(file.type) ? file.type : 'image/jpeg';
  const buf = await file.arrayBuffer();
  const id = randomId(12);
  await env.INVITES_KV.put('photo:' + id, buf, {
    metadata: { contentType: type, createdAt: Date.now() },
  });
  return json({ ok: true, id, url: '/api/photo/' + id });
}

async function handleGetMedia(prefix, id, env, fallbackType) {
  if (!env || !env.INVITES_KV) {
    return new Response('Storage not configured', { status: 503 });
  }
  const cleanId = String(id || '').replace(/[^a-z0-9_-]/gi, '');
  if (!cleanId) return new Response('Not found', { status: 404 });

  const { value, metadata } = await env.INVITES_KV.getWithMetadata(prefix + ':' + cleanId, {
    type: 'arrayBuffer',
  });
  if (!value) return new Response('Not found', { status: 404 });

  const contentType = (metadata && metadata.contentType) || fallbackType;
  return new Response(value, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

async function handleUploadAudio(request, env) {
  if (!env || !env.INVITES_KV) {
    return json({ ok: false, error: 'KV_NOT_CONFIGURED' }, 503);
  }
  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'INVALID_FORM' }, 400);
  }
  const file = form.get('audio');
  if (!file || typeof file.arrayBuffer !== 'function') {
    return json({ ok: false, error: 'MISSING_AUDIO' }, 400);
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return json({ ok: false, error: 'AUDIO_TOO_LARGE' }, 413);
  }
  const type = file.type && /^audio\//i.test(file.type) ? file.type : 'audio/mpeg';
  const buf = await file.arrayBuffer();
  const id = randomId(12);
  await env.INVITES_KV.put('audio:' + id, buf, {
    metadata: { contentType: type, createdAt: Date.now() },
  });
  return json({ ok: true, id, url: '/api/audio/' + id });
}

async function handleSaveInvite(request, env, origin) {
  if (!env || !env.INVITES_KV) {
    return json({
      ok: false,
      error: 'KV_NOT_CONFIGURED',
      message: 'Cloudflare KV Namespace (INVITES_KV) is not bound yet.',
    }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'INVALID_JSON' }, 400);
  }

  const config = body && body.config;
  if (!config || typeof config !== 'object') {
    return json({ ok: false, error: 'MISSING_CONFIG' }, 400);
  }

  const isAdmin = await isAdminAuthorized(request, env);
  const payment = body.payment && typeof body.payment === 'object' ? body.payment : {};
  const utr = String(payment.utr || '').trim();
  const payerName = String(payment.payerName || '').trim();
  const payerPhone = String(payment.payerPhone || '').trim();

  const existingId = String(body.editInviteId || '').trim().replace(/[^a-z0-9-]/gi, '');
  const existingEditKey = String(body.editKey || '').trim();

  if (existingId && (isAdmin || existingEditKey)) {
    const rawExisting = await env.INVITES_KV.get('invite:' + existingId);
    if (rawExisting) {
      const existing = JSON.parse(rawExisting);
      if (isAdmin || existing.editToken === existingEditKey) {
        const updated = {
          ...existing,
          config: { ...config, finalized: true },
          updatedAt: new Date().toISOString(),
        };
        await env.INVITES_KV.put('invite:' + existingId, JSON.stringify(updated));
        await upsertIndexEntry(env.INVITES_KV, {
          id: existingId,
          title: updated.config.title || ((updated.config.groomName || '') + ' & ' + (updated.config.brideName || '')),
          eventISO: updated.config.eventISO || '',
          status: updated.status,
          updatedAt: updated.updatedAt,
        });
        return json({
          ok: true,
          id: existingId,
          editToken: existing.editToken,
          url: origin + '/?invite=' + existingId,
          shortUrl: origin + '/i/' + existingId,
          updated: true,
        });
      }
    }
  }

  if (!isAdmin && utr.length < 8) {
    return json({
      ok: false,
      error: 'PAYMENT_REQUIRED',
      message: 'Valid UPI Transaction / UTR number is required to publish.',
    }, 402);
  }

  let id = slugifyCouple(config);
  for (let attempt = 0; attempt < 5; attempt++) {
    const exists = await env.INVITES_KV.get('invite:' + id);
    if (!exists) break;
    id = slugifyCouple(config);
  }

  const editToken = randomId(16);
  const now = new Date().toISOString();

  let proofUrl = '';
  if (!isAdmin && typeof payment.proofDataUrl === 'string' && payment.proofDataUrl.startsWith('data:image/')) {
    try {
      const [header, b64] = payment.proofDataUrl.split(',');
      const mimeMatch = /data:(image\/[a-z0-9+.-]+);base64/i.exec(header);
      const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      const binStr = atob(b64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const proofId = 'proof_' + randomId(10);
      await env.INVITES_KV.put('photo:' + proofId, bytes.buffer, {
        metadata: { contentType: mime, createdAt: Date.now() },
      });
      proofUrl = '/api/photo/' + proofId;
    } catch {
      // ignore screenshot error
    }
  }

  const isFreeAdminOrder = isAdmin && !utr;
  const finalAmount = isFreeAdminOrder ? 0 : 299;
  const finalUtr = isFreeAdminOrder ? 'ADMIN-FREE' : utr;
  const finalPayerName = payerName || (isFreeAdminOrder ? 'Admin Free Order' : 'Customer');

  const record = {
    id,
    editToken,
    status: 'active',
    payment: {
      amount: finalAmount,
      currency: 'INR',
      method: isFreeAdminOrder ? 'admin_free' : 'upi_qr',
      utr: finalUtr,
      payerName: finalPayerName,
      payerPhone,
      proofUrl,
      paidAt: payment.paidAt || now,
    },
    config: {
      ...config,
      finalized: true,
    },
    createdAt: now,
    updatedAt: now,
  };

  await env.INVITES_KV.put('invite:' + id, JSON.stringify(record));
  await upsertIndexEntry(env.INVITES_KV, {
    id,
    title: record.config.title || ((record.config.groomName || '') + ' & ' + (record.config.brideName || '')),
    eventISO: record.config.eventISO || '',
    status: record.status,
    amount: finalAmount,
    method: record.payment.method,
    utr: finalUtr,
    payerName: finalPayerName,
    payerPhone,
    proofUrl,
    createdAt: now,
    updatedAt: now,
  });

  return json({
    ok: true,
    id,
    editToken,
    adminFree: isFreeAdminOrder,
    url: origin + '/?invite=' + id,
    shortUrl: origin + '/i/' + id,
  });
}

async function handleGetPublicInvite(id, env) {
  if (!env || !env.INVITES_KV) {
    return json({ ok: false, error: 'KV_NOT_CONFIGURED' }, 503);
  }
  const cleanId = String(id || '').replace(/[^a-z0-9-]/gi, '');
  if (!cleanId) return json({ ok: false, error: 'NOT_FOUND' }, 404);

  const raw = await env.INVITES_KV.get('invite:' + cleanId);
  if (!raw) return json({ ok: false, error: 'NOT_FOUND' }, 404);
  const rec = JSON.parse(raw);
  return json({
    ok: true,
    id: rec.id,
    status: rec.status,
    config: rec.status === 'active' ? rec.config : null,
  });
}

async function handleAdminList(request, env) {
  if (!(await isAdminAuthorized(request, env))) {
    return json({ ok: false, error: 'UNAUTHORIZED' }, 401);
  }
  if (!env || !env.INVITES_KV) {
    return json({ ok: true, kvBound: false, invites: [] }, 200);
  }
  const invites = await readIndexList(env.INVITES_KV);
  return json({ ok: true, kvBound: true, invites });
}

async function handleAdminUpdate(request, env, id) {
  if (!(await isAdminAuthorized(request, env))) {
    return json({ ok: false, error: 'UNAUTHORIZED' }, 401);
  }
  if (!env || !env.INVITES_KV) {
    return json({ ok: false, error: 'KV_NOT_CONFIGURED' }, 503);
  }
  const cleanId = String(id || '').replace(/[^a-z0-9-]/gi, '');
  const raw = await env.INVITES_KV.get('invite:' + cleanId);
  if (!raw) return json({ ok: false, error: 'NOT_FOUND' }, 404);

  if (request.method === 'DELETE') {
    await env.INVITES_KV.delete('invite:' + cleanId);
    await removeIndexEntry(env.INVITES_KV, cleanId);
    return json({ ok: true, deleted: cleanId });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'INVALID_JSON' }, 400);
  }

  const rec = JSON.parse(raw);
  const nextStatus = body.status === 'disabled' ? 'disabled' : 'active';
  rec.status = nextStatus;
  rec.updatedAt = new Date().toISOString();
  await env.INVITES_KV.put('invite:' + cleanId, JSON.stringify(rec));
  await upsertIndexEntry(env.INVITES_KV, {
    id: cleanId,
    status: nextStatus,
    updatedAt: rec.updatedAt,
  });

  return json({ ok: true, id: cleanId, status: nextStatus });
}

async function serveInvitationPage(request, env, inviteSlug) {
  const isAdmin = await isAdminAuthorized(request, env);
  const assetUrl = new URL(request.url);
  assetUrl.pathname = '/index.html';
  const baseRes = await env.ASSETS.fetch(new Request(assetUrl.toString(), {
    method: 'GET',
    headers: request.headers,
  }));

  // Demo or fresh edit/preview page
  if (!inviteSlug) {
    if (!isAdmin) return baseRes;
    let html = await baseRes.text();
    const adminScript = `<script>window.__ROYAL_ADMIN_UNLOCKED__ = true;</script>`;
    html = html.replace(
      '<script src="templates/royale/config.js"></script>',
      adminScript + '\n    <script src="templates/royale/config.js"></script>'
    );
    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const cleanSlug = String(inviteSlug).replace(/[^a-z0-9-]/gi, '');
  if (!cleanSlug || !env || !env.INVITES_KV) {
    return baseRes;
  }

  const raw = await env.INVITES_KV.get('invite:' + cleanSlug);
  let html = await baseRes.text();
  const adminPrefix = isAdmin ? `<script>window.__ROYAL_ADMIN_UNLOCKED__ = true;</script>\n    ` : '';

  if (!raw) {
    const inject = adminPrefix + `<script>window.__ROYAL_INVITE_NOT_FOUND__ = true;</script>`;
    html = html.replace(
      '<script src="templates/royale/config.js"></script>',
      inject + '\n    <script src="templates/royale/config.js"></script>'
    );
    return new Response(html, {
      status: 404,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const rec = JSON.parse(raw);
  const urlObj = new URL(request.url);
  const editKey = urlObj.searchParams.get('editKey') || '';
  const canReEdit = Boolean(isAdmin || (editKey && editKey === rec.editToken));

  if (rec.status !== 'active' && !canReEdit) {
    const inject = adminPrefix + `<script>window.__ROYAL_INVITE_DISABLED__ = true;</script>`;
    html = html.replace(
      '<script src="templates/royale/config.js"></script>',
      inject + '\n    <script src="templates/royale/config.js"></script>'
    );
    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const coupleTitle = rec.config.title || ((rec.config.groomName || '') + ' & ' + (rec.config.brideName || '')) || 'Royal Wedding Invitation';
  const payload = {
    id: rec.id,
    status: rec.status,
    canEdit: canReEdit,
    editKey: isAdmin ? rec.editToken : (canReEdit ? rec.editToken : ''),
    config: rec.config,
  };

  const ogTags =
    `<title>${escapeHtmlAttr(coupleTitle)} - Royal Wedding Invitation</title>\n` +
    `    <meta property="og:title" content="${escapeHtmlAttr(coupleTitle)} — Royal Wedding Invitation" />\n` +
    `    <meta property="og:description" content="${escapeHtmlAttr(rec.config.introNote || 'You are cordially invited to celebrate our joyous wedding ceremonies.')}" />\n` +
    `    <meta property="og:image" content="${escapeHtmlAttr(urlObj.origin + '/templates/royale/media/mandap_dusk.webp')}" />`;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, ogTags);

  const injectScript = adminPrefix + `<script>window.__ROYAL_INVITE_DATA__ = ${safeJsonForScript(payload)};</script>`;
  html = html.replace(
    '<script src="templates/royale/config.js"></script>',
    injectScript + '\n    <script src="templates/royale/config.js"></script>'
  );

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/health' && request.method === 'GET') {
      return handleHealth(env);
    }

    if (pathname === '/api/admin/login' && request.method === 'POST') {
      return handleAdminLogin(request, env);
    }

    if (pathname === '/api/admin/logout' && request.method === 'POST') {
      return handleAdminLogout(request);
    }

    if (pathname === '/api/admin/session' && request.method === 'GET') {
      return handleAdminSession(request, env);
    }

    if (pathname === '/api/upload' && request.method === 'POST') {
      return handleUploadImage(request, env);
    }

    if (pathname === '/api/upload-audio' && request.method === 'POST') {
      return handleUploadAudio(request, env);
    }

    if (pathname.startsWith('/api/photo/') && request.method === 'GET') {
      return handleGetMedia('photo', pathname.slice('/api/photo/'.length), env, 'image/jpeg');
    }

    if (pathname.startsWith('/api/audio/') && request.method === 'GET') {
      return handleGetMedia('audio', pathname.slice('/api/audio/'.length), env, 'audio/mpeg');
    }

    if (pathname === '/api/invites' && request.method === 'POST') {
      return handleSaveInvite(request, env, url.origin);
    }

    if (pathname.startsWith('/api/invites/') && request.method === 'GET') {
      return handleGetPublicInvite(pathname.slice('/api/invites/'.length), env);
    }

    if (pathname === '/api/admin/invites' && request.method === 'GET') {
      return handleAdminList(request, env);
    }

    if (pathname.startsWith('/api/admin/invites/')) {
      const id = pathname.slice('/api/admin/invites/'.length);
      if (request.method === 'POST' || request.method === 'DELETE') {
        return handleAdminUpdate(request, env, id);
      }
    }

    if (pathname.startsWith('/i/')) {
      const slug = pathname.slice('/i/'.length).split('/')[0];
      if (slug) {
        const dest = new URL('/', url.origin);
        dest.searchParams.set('invite', slug);
        url.searchParams.forEach((v, k) => {
          if (k !== 'invite') dest.searchParams.set(k, v);
        });
        return Response.redirect(dest.toString(), 302);
      }
    }

    if (pathname === '/' || pathname === '/index.html') {
      const inviteSlug = url.searchParams.get('invite');
      return serveInvitationPage(request, env, inviteSlug);
    }

    return env.ASSETS.fetch(request);
  },
};
