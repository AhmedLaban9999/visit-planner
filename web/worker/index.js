// Password gate in front of the dashboard's static assets.
// Every request (pages AND data/plan.json) passes through here first.
// The password lives in the Worker secret DASHBOARD_PASSWORD (never in git).

const COOKIE = 'vp_auth'
const MAX_AGE = 60 * 60 * 24 * 30 // stay signed in 30 days

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const password = env.DASHBOARD_PASSWORD

    if (!password) {
      return html(page({ env, error: 'لم يتم ضبط كلمة المرور بعد. أضف DASHBOARD_PASSWORD في إعدادات الـ Worker.' }), 503)
    }
    const token = await makeToken(password)

    if (url.pathname === '/__logout') {
      return new Response(null, {
        status: 302,
        headers: { Location: '/', 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` },
      })
    }

    if (url.pathname === '/__login' && request.method === 'POST') {
      const form = await request.formData()
      const given = String(form.get('password') ?? '')
      if (given && timingSafeEqual(await makeToken(given), token)) {
        return new Response(null, {
          status: 303,
          headers: {
            Location: '/',
            'Set-Cookie': `${COOKIE}=${token}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
          },
        })
      }
      await new Promise((r) => setTimeout(r, 800)) // slow down guessing
      return html(page({ env, error: 'كلمة المرور غير صحيحة' }), 401)
    }

    if (timingSafeEqual(readCookie(request, COOKIE) ?? '', token)) {
      const res = await env.ASSETS.fetch(request)
      const out = new Response(res.body, res)
      out.headers.set('X-Robots-Tag', 'noindex, nofollow')
      out.headers.set('Cache-Control', 'private, no-store')
      return out
    }

    const wantsPage = (request.headers.get('Accept') ?? '').includes('text/html')
    return wantsPage ? html(page({ env }), 401) : new Response('Unauthorized', { status: 401 })
  },
}

async function makeToken(password) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('visit-plan-v1'))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

function readCookie(request, name) {
  const raw = request.headers.get('Cookie') ?? ''
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return v.join('=')
  }
  return null
}

function html(body, status) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' },
  })
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// BRANCH_NAME (Arabic or English) is set per branch by the ArcGIS tool's deploy step.
function page({ env, error }) {
  const title = esc('خطة زيارات ' + ((env && env.BRANCH_NAME) || 'العملاء'))
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #161b21; color: #eef1f4;
    font-family: 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif; padding: 16px; }
  .card { width: 100%; max-width: 380px; background: #1e242b; border: 1px solid #343d47; border-radius: 18px; padding: 28px 24px; box-shadow: 0 12px 40px rgba(0,0,0,.35); }
  .logo { width: 44px; height: 44px; border-radius: 12px; background: #0072B2; display: grid; place-items: center; margin-bottom: 14px; }
  h1 { font-size: 20px; margin: 0 0 4px; font-weight: 600; }
  p { color: #9aa5b1; margin: 0 0 20px; font-size: 14px; }
  label { display: block; font-size: 13px; color: #9aa5b1; margin-bottom: 6px; }
  input { width: 100%; height: 46px; border-radius: 11px; border: 1px solid #46515d; background: #161b21; color: #eef1f4; padding: 0 14px; font: inherit; font-size: 16px; outline: none; }
  input:focus { border-color: #5aa9ff; }
  button { width: 100%; height: 46px; margin-top: 14px; border: 0; border-radius: 11px; background: #1f6fd1; color: #fff; font: inherit; font-weight: 600; font-size: 15px; cursor: pointer; }
  button:hover { background: #2a7de0; }
  .err { background: rgba(226,75,74,.15); color: #ff8a89; border-radius: 10px; padding: 9px 12px; font-size: 13px; margin-bottom: 14px; }
  .dots { display: flex; gap: 5px; margin-top: 18px; justify-content: center; }
  .dots span { width: 8px; height: 8px; border-radius: 50%; }
</style>
</head>
<body>
  <form class="card" method="post" action="/__login">
    <div class="logo"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l6 -3l6 3l6 -3v13l-6 3l-6 -3l-6 3v-13M9 4v13M15 7v13"/></svg></div>
    <h1>${title}</h1>
    <p>اكتب كلمة المرور لفتح الداشبورد</p>
    ${error ? `<div class="err">${error}</div>` : ''}
    <label for="pw">كلمة المرور</label>
    <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus />
    <button type="submit">دخول</button>
    <div class="dots">
      <span style="background:#0072B2"></span><span style="background:#E69F00"></span><span style="background:#009E73"></span>
      <span style="background:#D55E00"></span><span style="background:#CC79A7"></span><span style="background:#56B4E9"></span>
    </div>
  </form>
</body>
</html>`
}
