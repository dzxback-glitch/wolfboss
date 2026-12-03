// Wolf Boss - المرحلة 1 (Cloudflare Worker + D1)
// المطلوب: Secret اسمو BOT_TOKEN و D1 binding اسمو DB

const WAIT = 2 * 60 * 60; // مدة الحفر بالثواني
const REWARD = 10;        // النقاط في كل دورة
const enc = new TextEncoder();

async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

// التأكد باللي الطلب جاي من تلقرام صح
async function getUser(initData, token) {
  const p = new URLSearchParams(initData);
  const hash = p.get("hash");
  p.delete("hash");
  const text = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const secret = await hmac(enc.encode("WebAppData"), token);
  if (hex(await hmac(secret, text)) !== hash) return null;
  if (Date.now() / 1000 - Number(p.get("auth_date")) > 86400) return null;
  return JSON.parse(p.get("user"));
}

const tg = (env, method, body) =>
  fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const hookSecret = hex(await hmac(enc.encode(env.BOT_TOKEN), "webhook"));

    // افتح هاد الرابط مرة وحدة: ينشئ الجدول ويربط البوت
    if (url.pathname === "/setup") {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT, points INTEGER DEFAULT 0, started INTEGER DEFAULT 0)"
      ).run();
      const r = await tg(env, "setWebhook", { url: `${url.origin}/hook`, secret_token: hookSecret });
      return new Response(await r.text());
    }

    if (url.pathname === "/hook" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== hookSecret)
        return new Response("no", { status: 403 });
      const update = await req.json();
      const msg = update.message;
      if (msg?.text?.startsWith("/start")) {
        await tg(env, "sendMessage", {
          chat_id: msg.chat.id,
          text: "مرحبا بيك في Wolf Boss 🐺",
          reply_markup: { inline_keyboard: [[{ text: "🎮 العب", web_app: { url: url.origin } }]] },
        });
      }
      return new Response("ok");
    }

    if (url.pathname === "/api" && req.method === "POST") {
      const { initData, action } = await req.json();
      const user = await getUser(initData || "", env.BOT_TOKEN);
      if (!user) return new Response("unauthorized", { status: 401 });
      const now = Math.floor(Date.now() / 1000);

      await env.DB.prepare("INSERT OR IGNORE INTO users (id, name) VALUES (?, ?)")
        .bind(user.id, user.first_name).run();

      if (action === "mine") {
        // نحسبو المكافأة إذا كمل الوقت (مرة وحدة برك)
        const claim = await env.DB.prepare(
          "UPDATE users SET points = points + ?, started = 0 WHERE id = ? AND started > 0 AND started <= ?"
        ).bind(REWARD, user.id, now - WAIT).run();
        // وإلا نبداو دورة جديدة
        if (!claim.meta.changes) {
          await env.DB.prepare("UPDATE users SET started = ? WHERE id = ? AND started = 0")
            .bind(now, user.id).run();
        }
      }

      const row = await env.DB.prepare("SELECT name, points, started FROM users WHERE id = ?")
        .bind(user.id).first();
      const left = row.started ? Math.max(0, row.started + WAIT - now) : 0;
      return Response.json({ ...row, left });
    }

    return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8" } });
  },
};

const PAGE = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Wolf Boss</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<style>
body{margin:0;padding:16px;background:#12141c;color:#fff;font-family:sans-serif;text-align:center}
.card{background:#222636;border:1px solid #d4af37;border-radius:16px;padding:12px;margin:10px 0}
#points{font-size:34px;color:#d4af37;font-weight:bold}
svg{width:230px;max-width:80%}
button{width:100%;padding:18px;font-size:20px;font-weight:bold;border:0;border-radius:16px;background:#d4af37;color:#111}
button:disabled{opacity:.5}
</style>
</head>
<body>
<h2>🐺 Wolf Boss</h2>
<div class="card"><div id="name">...</div><div id="points">0</div><div id="level">المستوى 1</div></div>
<svg viewBox="0 0 200 220" aria-label="ذئب بالكوستيم">
  <path d="M30 220 Q35 140 100 135 Q165 140 170 220Z" fill="#252a3d"/>
  <path d="M75 140 L100 200 L125 140Z" fill="#fff"/>
  <path d="M94 145 H106 L110 185 L100 198 L90 185Z" fill="#b3202a"/>
  <path d="M75 140 L100 200 L70 175Z M125 140 L100 200 L130 175Z" fill="#171b2a"/>
  <path d="M50 70 L45 10 L85 40Z M150 70 L155 10 L115 40Z" fill="#6f7787"/>
  <path d="M45 75 Q50 35 100 35 Q150 35 155 75 L165 100 L140 105 Q125 140 100 145 Q75 140 60 105 L35 100Z" fill="#8b93a3"/>
  <path d="M65 100 Q100 75 135 100 Q120 138 100 142 Q80 138 65 100Z" fill="#e4e7ee"/>
  <path d="M62 68 L88 76 L68 82Z M138 68 L112 76 L132 82Z" fill="#f2c230"/>
  <path d="M88 98 H112 L100 112Z" fill="#14161d"/>
  <path d="M84 120 Q100 130 118 116" stroke="#14161d" stroke-width="3" fill="none"/>
</svg>
<p id="status">...</p>
<button id="btn" disabled>...</button>
<script>
const app = window.Telegram.WebApp;
app.ready(); app.expand();
const $ = (id) => document.getElementById(id);
let end = 0, mining = false, busy = false;

async function call(action) {
  busy = true; draw();
  try {
    const r = await fetch("/api", { method: "POST", body: JSON.stringify({ initData: app.initData, action }) });
    if (!r.ok) throw 0;
    const d = await r.json();
    $("name").textContent = d.name;
    $("points").textContent = d.points;
    $("level").textContent = "المستوى " + (1 + Math.floor(d.points / 500));
    mining = d.started > 0;
    end = Date.now() + d.left * 1000;
    busy = false; draw();
  } catch (e) {
    $("status").textContent = "كاين مشكل، عاود حل اللعبة من البوت";
  }
}

function draw() {
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  const t = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((n) => String(n).padStart(2, "0")).join(":");
  $("btn").disabled = busy || (mining && left > 0);
  $("btn").textContent = !mining ? "⛏️ ابدا الحفر" : left > 0 ? t : "🎁 اقبض ${REWARD} نقاط";
  $("status").textContent = !mining ? "الذئب واجد" : left > 0 ? "الذئب راه يحفر..." : "كمل الحفر!";
}

$("btn").onclick = () => call("mine");
call();
setInterval(() => { if (!busy) draw(); }, 1000);
</script>
</body>
</html>`;
