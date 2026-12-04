// Wolf Boss - المرحلة 2 (Cloudflare Worker + D1)
// المطلوب: Secret اسمو BOT_TOKEN و D1 binding اسمو DB

const WAIT = 2 * 60 * 60; // مدة الحفر بالثواني
const REWARD = 10;        // النقاط في كل دورة
const REF_REWARD = 50;    // مكافأة كل صاحب نشيط
const REF_MAX = 50;       // أقصى عدد أصحاب يتخلصو
const DAILY = 5;          // المكافأة اليومية
// المهام اللي تتقبض مرة وحدة (col = العداد المطلوب)
const TASKS = {
  mine5: { bit: 1, col: "cycles", goal: 5, reward: 30, title: "كمل الحفر 5 مرات" },
  friends3: { bit: 2, col: "friends", goal: 3, reward: 50, title: "جيب 3 أصحاب نشيطين" },
};
const today = () => Math.floor((Date.now() / 1000 + 3600) / 86400); // توقيت الجزائر
let botName; // يوزر البوت (يتجاب مرة وحدة)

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

// صاحبك يتحسب غير كي يكمل أول حفر (باش نقصو الغش)
async function payReferrer(env, id) {
  const first = await env.DB.prepare(
    "UPDATE users SET ref_paid = 1 WHERE id = ? AND ref_paid = 0 AND referrer IS NOT NULL"
  ).bind(id).run();
  if (!first.meta.changes) return;
  await env.DB.prepare(
    "UPDATE users SET points = points + ?, friends = friends + 1 WHERE id = (SELECT referrer FROM users WHERE id = ?) AND friends < ?"
  ).bind(REF_REWARD, id, REF_MAX).run();
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const hookSecret = hex(await hmac(enc.encode(env.BOT_TOKEN), "webhook"));

    // افتح هاد الرابط مرة وحدة: ينشئ الجدول ويربط البوت
    if (url.pathname === "/setup") {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT, points INTEGER DEFAULT 0, started INTEGER DEFAULT 0)"
      ).run();
      for (const col of [
        "referrer INTEGER", "ref_paid INTEGER DEFAULT 0", "friends INTEGER DEFAULT 0",
        "cycles INTEGER DEFAULT 0", "daily INTEGER DEFAULT 0", "done INTEGER DEFAULT 0",
      ]) {
        try {
          await env.DB.prepare(`ALTER TABLE users ADD COLUMN ${col}`).run();
        } catch (e) {
          if (!String(e).includes("duplicate column")) throw e;
        }
      }
      const r = await tg(env, "setWebhook", { url: `${url.origin}/hook`, secret_token: hookSecret });
      return new Response(await r.text());
    }

    if (url.pathname === "/hook" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== hookSecret)
        return new Response("no", { status: 403 });
      const update = await req.json();
      const msg = update.message;
      if (msg?.text?.startsWith("/start") && msg.chat.type === "private") {
        // الدعوة تتحسب غير للاعب الجديد
        const ref = Number((msg.text.split(" ")[1] || "").replace("ref_", ""));
        const valid = Number.isSafeInteger(ref) && ref > 0 && ref !== msg.from.id &&
          (await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(ref).first());
        await env.DB.prepare("INSERT OR IGNORE INTO users (id, name, referrer) VALUES (?, ?, ?)")
          .bind(msg.from.id, msg.from.first_name, valid ? ref : null).run();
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
          "UPDATE users SET points = points + ?, cycles = cycles + 1, started = 0 WHERE id = ? AND started > 0 AND started <= ?"
        ).bind(REWARD, user.id, now - WAIT).run();
        if (claim.meta.changes) {
          await payReferrer(env, user.id);
        } else {
          // وإلا نبداو دورة جديدة
          await env.DB.prepare("UPDATE users SET started = ? WHERE id = ? AND started = 0")
            .bind(now, user.id).run();
        }
      } else if (action === "daily") {
        await env.DB.prepare("UPDATE users SET points = points + ?, daily = ? WHERE id = ? AND daily < ?")
          .bind(DAILY, today(), user.id, today()).run();
      } else if (Object.hasOwn(TASKS, action)) {
        const t = TASKS[action];
        await env.DB.prepare(
          `UPDATE users SET points = points + ?, done = done | ? WHERE id = ? AND (done & ?) = 0 AND ${t.col} >= ?`
        ).bind(t.reward, t.bit, user.id, t.bit, t.goal).run();
      }

      const row = await env.DB.prepare(
        "SELECT name, points, started, friends, cycles, daily, done FROM users WHERE id = ?"
      ).bind(user.id).first();
      const left = row.started ? Math.max(0, row.started + WAIT - now) : 0;
      const tasks = [
        { id: "daily", title: "المكافأة اليومية", reward: DAILY, have: 1, goal: 1, done: row.daily >= today() },
        ...Object.entries(TASKS).map(([id, t]) => ({
          id, title: t.title, reward: t.reward, goal: t.goal,
          have: Math.min(row[t.col], t.goal), done: (row.done & t.bit) !== 0,
        })),
      ];

      if (!botName) botName = (await (await tg(env, "getMe", {})).json()).result?.username;

      let top, rank;
      if (action === "top") {
        // ما نبعثوش الـID تاع اللاعبين
        top = (await env.DB.prepare("SELECT name, points FROM users ORDER BY points DESC, id LIMIT 20").all()).results;
        rank = (await env.DB.prepare(
          "SELECT COUNT(*) + 1 AS r FROM users WHERE points > ? OR (points = ? AND id < ?)"
        ).bind(row.points, row.points, user.id).first()).r;
      }

      return Response.json({
        name: row.name, points: row.points, started: row.started, left,
        friends: row.friends, tasks, top, rank,
        link: botName ? `https://t.me/${botName}?start=ref_${user.id}` : "",
      });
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
*{box-sizing:border-box}
body{margin:0;padding:12px 16px 90px;background:#0d1020;color:#fff;font-family:sans-serif;text-align:center}
.card{background:#1d2237;border:1px solid #d4af37;border-radius:16px;padding:10px;margin:8px 0}
.gold{color:#d4af37;font-weight:bold}
#points{font-size:32px}
.scene{display:block;width:100%;max-height:46vh;border-radius:16px}
button{width:100%;padding:15px;font-size:18px;font-weight:bold;border:0;border-radius:14px;background:#d4af37;color:#111}
button:disabled{opacity:.45}
.row{display:flex;align-items:center;gap:10px;text-align:right}
.row .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row button{width:auto;padding:10px 14px;font-size:15px}
small{color:#a9afc4}
#link{direction:ltr;word-break:break-all;font-size:13px;margin:10px 0}
.page{display:none}
.page.on{display:block}
nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:#161a2c;border-top:1px solid #d4af37;padding:6px}
nav button{background:none;color:#a9afc4;font-size:13px;padding:6px 0}
nav button.on{color:#d4af37;background:#262c46}
nav span{display:block;font-size:22px}
/* ستيل فخم */
body{background:radial-gradient(circle at 50% 0,#33121f,#0a0810 60%) fixed #0a0810}
.card{background:linear-gradient(160deg,#241a2a,#120f1a);box-shadow:inset 0 1px 0 #ffffff14,0 6px 16px #0008;border-color:#b8912f}
.gold{color:#f0cd6a;text-shadow:0 0 12px #e2b84855}
.scene{max-height:50vh;margin:0 auto}
button{background:linear-gradient(180deg,#fff1b8,#e2b848 45%,#a87b24);box-shadow:0 4px 0 #6e4f12,0 8px 18px #0009;color:#251903}
nav{background:#100d17;border-top:2px solid #b8912f}
nav button{background:none;box-shadow:none}
nav button.on{background:linear-gradient(180deg,#4a2030,#241019);color:#f6d77a}
h2,h3{color:#f6d77a;letter-spacing:1px}
</style>
</head>
<body>
<div class="card"><div id="name">...</div><div id="points" class="gold">0</div><small id="level">المستوى 1</small></div>

<section class="page on" id="home">
  <svg class="scene" viewBox="0 0 300 340" role="img" aria-label="ذئب بوس بتوكسيدو وتاج ذهبي">
    <defs>
      <radialGradient id="bg" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#5a1626"/><stop offset=".6" stop-color="#24101f"/><stop offset="1" stop-color="#0a0810"/></radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#e2b848"/><stop offset=".65" stop-color="#9c7220"/><stop offset="1" stop-color="#f6d77a"/></linearGradient>
      <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b1c4"/><stop offset="1" stop-color="#555d73"/></linearGradient>
      <linearGradient id="inner" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2030"/><stop offset="1" stop-color="#b98d96"/></linearGradient>
      <linearGradient id="muzzle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c3c9d8"/></linearGradient>
      <linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05060a"/><stop offset="1" stop-color="#4a3710"/></linearGradient>
      <linearGradient id="suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#232838"/><stop offset="1" stop-color="#07080d"/></linearGradient>
      <linearGradient id="satin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4058"/><stop offset=".5" stop-color="#10121c"/><stop offset="1" stop-color="#2a2f44"/></linearGradient>
      <linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0394a"/><stop offset="1" stop-color="#7a0f1d"/></linearGradient>
    </defs>
    <rect width="300" height="340" rx="22" fill="url(#bg)"/>
    <g fill="#e2b848" opacity=".08"><path d="M150 140L0 0L28 0Z"/><path d="M150 140L70 0L105 0Z"/><path d="M150 140L135 0L165 0Z"/><path d="M150 140L195 0L230 0Z"/><path d="M150 140L272 0L300 0Z"/><path d="M150 140L300 60L300 95Z"/><path d="M150 140L0 95L0 60Z"/><path d="M150 140L300 165L300 200Z"/><path d="M150 140L0 200L0 165Z"/></g>
    <circle cx="150" cy="148" r="122" fill="none" stroke="url(#gold)" stroke-width="3"/>
    <circle cx="150" cy="148" r="131" fill="none" stroke="url(#gold)" stroke-width="1" stroke-dasharray="2 7"/>
    <path d="M30 340Q36 255 84 232L120 214H180L216 232Q264 255 270 340Z" fill="url(#suit)"/>
    <path d="M116 210L150 330L184 210Z" fill="#f7f7fb"/>
    <path d="M30 340Q36 255 84 232L120 218L150 330V340Z" fill="url(#suit)"/>
<path d="M118 218L150 322L104 262L116 252L96 240Z" fill="url(#satin)" stroke="url(#gold)" stroke-width="1.2"/>
<path d="M120 212L146 232L128 244L112 220Z" fill="#fff"/><g transform="translate(300 0) scale(-1 1)"><path d="M30 340Q36 255 84 232L120 218L150 330V340Z" fill="url(#suit)"/>
<path d="M118 218L150 322L104 262L116 252L96 240Z" fill="url(#satin)" stroke="url(#gold)" stroke-width="1.2"/>
<path d="M120 212L146 232L128 244L112 220Z" fill="#fff"/></g>
    <path d="M92 112L62 22Q104 40 128 78Z" fill="url(#fur)"/><path d="M91 94L73 43Q99 56 114 78Z" fill="url(#inner)"/><g transform="translate(300 0) scale(-1 1)"><path d="M92 112L62 22Q104 40 128 78Z" fill="url(#fur)"/><path d="M91 94L73 43Q99 56 114 78Z" fill="url(#inner)"/></g>
    <path d="M150 66Q96 70 90 125Q84 168 112 200Q130 224 150 228Q170 224 188 200Q216 168 210 125Q204 70 150 66Z" fill="url(#fur)"/>
    <path d="M100 105Q78 130 80 155L56 166L80 172L62 190L94 188L88 204L118 198L150 215V105Z" fill="url(#fur)"/>
<path d="M82 168L66 187L98 182L95 198L122 190L150 208V160Z" fill="#dfe3ee" opacity=".55"/><g transform="translate(300 0) scale(-1 1)"><path d="M100 105Q78 130 80 155L56 166L80 172L62 190L94 188L88 204L118 198L150 215V105Z" fill="url(#fur)"/>
<path d="M82 168L66 187L98 182L95 198L122 190L150 208V160Z" fill="#dfe3ee" opacity=".55"/></g>
    <path d="M150 82L134 118L143 146L150 160L157 146L166 118Z" fill="#434a5f"/>
    <path d="M150 150Q134 153 128 170Q104 180 108 188Q128 220 150 226Q172 220 192 188Q196 180 172 170Q166 153 150 150Z" fill="url(#muzzle)"/>
    <path d="M92 120L141 134L139 141L96 131Z" fill="#3a4054"/><g transform="translate(300 0) scale(-1 1)"><path d="M92 120L141 134L139 141L96 131Z" fill="#3a4054"/></g>
    <path d="M98 135H143L138 157Q121 170 104 156Z" fill="url(#lens)" stroke="url(#gold)" stroke-width="3" stroke-linejoin="round"/>
<path d="M106 141L120 141L108 153Z" fill="#fff" opacity=".28"/><path d="M98 138L80 131" stroke="url(#gold)" stroke-width="3"/><g transform="translate(300 0) scale(-1 1)"><path d="M98 135H143L138 157Q121 170 104 156Z" fill="url(#lens)" stroke="url(#gold)" stroke-width="3" stroke-linejoin="round"/>
<path d="M106 141L120 141L108 153Z" fill="#fff" opacity=".28"/><path d="M98 138L80 131" stroke="url(#gold)" stroke-width="3"/></g>
    <path d="M143 139Q150 134 157 139" fill="none" stroke="url(#gold)" stroke-width="3"/>
    <path d="M136 175Q150 168 164 175Q162 186 150 192Q138 186 136 175Z" fill="#0d0f16"/>
    <ellipse cx="144" cy="175" rx="5" ry="2.5" fill="#fff" opacity=".35"/>
    <path d="M150 192V203M124 199Q140 212 150 203Q164 213 182 193" fill="none" stroke="#161922" stroke-width="3" stroke-linecap="round"/>
    <path d="M167 204L171 216L175 201Z" fill="url(#gold)"/>
    <path d="M118 78L112 40L132 56L150 28L168 56L188 40L182 78Q150 68 118 78Z" fill="url(#gold)" stroke="#6e4f12" stroke-width="1.5"/>
    <g fill="url(#gold)"><circle cx="112" cy="38" r="4"/><circle cx="150" cy="26" r="5"/><circle cx="188" cy="38" r="4"/></g>
    <circle cx="150" cy="61" r="6" fill="url(#red)"/><circle cx="129" cy="66" r="3" fill="#7fd6ff"/><circle cx="171" cy="66" r="3" fill="#7fd6ff"/>
    <path d="M141 236L159 236L163 248L150 254L137 248Z" fill="url(#red)"/>
    <path d="M141 252L159 252L171 306L150 328L129 306Z" fill="url(#red)"/>
    <path d="M137 281L164 272L165 278L136 288Z" fill="url(#gold)"/>
    <path d="M110 232Q150 306 190 232" fill="none" stroke="url(#gold)" stroke-width="5" stroke-dasharray="7 2" stroke-linecap="round"/>
    <circle cx="150" cy="269" r="11" fill="url(#gold)" stroke="#6e4f12"/>
    <text x="150" y="273" font-size="11" font-weight="bold" text-anchor="middle" fill="#4a3308">WB</text>
    <path d="M200 276L209 262L215 273L225 266L226 280Z" fill="url(#red)"/><path d="M196 279L232 281" stroke="url(#gold)" stroke-width="2"/>
    <rect x="4" y="4" width="292" height="332" rx="19" fill="none" stroke="url(#gold)" stroke-width="2.5"/>
  </svg>
  <p id="status">...</p>
  <button id="btn" disabled>...</button>
</section>

<section class="page" id="tasks"><h3>المهام</h3><div id="taskList"></div></section>

<section class="page" id="friends">
  <h3>جيب أصحابك</h3>
  <div class="card">كل صاحب جديد يكمل أول حفر يعطيك <b class="gold">${REF_REWARD} نقطة</b><br><small>الحد: ${REF_MAX} صاحب</small></div>
  <div class="card">أصحابك النشيطين<div class="gold" id="count">0</div></div>
  <div class="card" id="link">...</div>
  <button id="share">📨 بعث الدعوة</button>
</section>

<section class="page" id="top"><h3>أحسن اللاعبين</h3><div class="card" id="rank">...</div><div id="topList"></div></section>

<nav>
  <button data-page="home" class="on"><span>🐺</span>الرئيسية</button>
  <button data-page="tasks"><span>📋</span>المهام</button>
  <button data-page="friends"><span>👥</span>الأصحاب</button>
  <button data-page="top"><span>🏆</span>الترتيب</button>
</nav>
<script>
const app = window.Telegram.WebApp;
app.ready(); app.expand();
const $ = (id) => document.getElementById(id);
let end = 0, mining = false, busy = false, link = "";

// الأسماء تتكتب بـ textContent برك (حماية)
function el(tag, cls, text) {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

async function call(action) {
  busy = true; draw();
  try {
    const r = await fetch("/api", { method: "POST", body: JSON.stringify({ initData: app.initData, action }) });
    if (!r.ok) throw 0;
    render(await r.json());
    busy = false; draw();
  } catch (e) {
    busy = false; draw();
    $("status").textContent = "كاين مشكل، عاود حل اللعبة من البوت";
  }
}

function render(d) {
  $("name").textContent = d.name;
  $("points").textContent = d.points;
  $("level").textContent = "المستوى " + (1 + Math.floor(d.points / 500));
  mining = d.started > 0;
  end = Date.now() + d.left * 1000;
  link = d.link;
  $("link").textContent = link;
  $("count").textContent = d.friends;

  $("taskList").replaceChildren(...d.tasks.map((t) => {
    const row = el("div", "card row");
    const info = el("div", "grow");
    info.append(el("div", "", t.title), el("small", "", "+" + t.reward + " نقطة" + (t.goal > 1 ? " | " + t.have + "/" + t.goal : "")));
    const b = el("button", "", t.done ? "✅" : "اقبض");
    b.disabled = t.done || t.have < t.goal;
    b.onclick = () => { b.disabled = true; call(t.id); };
    row.append(info, b);
    return row;
  }));

  if (d.top) {
    $("rank").textContent = "ترتيبك: " + d.rank;
    $("topList").replaceChildren(...d.top.map((u, i) => {
      const row = el("div", "card row");
      row.append(el("b", "gold", ["🥇", "🥈", "🥉"][i] || String(i + 1)), el("div", "grow", u.name), el("b", "gold", u.points));
      return row;
    }));
  }
}

function draw() {
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  const t = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((n) => String(n).padStart(2, "0")).join(":");
  $("btn").disabled = busy || (mining && left > 0);
  $("btn").textContent = !mining ? "⛏️ ابدا الحفر" : left > 0 ? t : "🎁 اقبض ${REWARD} نقاط";
  $("status").textContent = !mining ? "البوس واجد" : left > 0 ? "الذئب راه يحفر..." : "كمل الحفر!";
}

document.querySelectorAll("nav button").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll(".page, nav button").forEach((e) => e.classList.remove("on"));
    b.classList.add("on");
    $(b.dataset.page).classList.add("on");
    call(b.dataset.page === "top" ? "top" : undefined);
  };
});
$("share").onclick = () => {
  if (link) app.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent("أرواح تلعب معايا Wolf Boss 🐺"));
};
$("btn").onclick = () => call("mine");
call();
setInterval(() => { if (!busy) draw(); }, 1000);
</script>
</body>
</html>`;
