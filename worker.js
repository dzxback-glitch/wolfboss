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
</style>
</head>
<body>
<div class="card"><div id="name">...</div><div id="points" class="gold">0</div><small id="level">المستوى 1</small></div>

<section class="page on" id="home">
  <svg class="scene" viewBox="0 0 200 220" role="img" aria-label="ذئب بالكوستيم">
    <rect width="200" height="220" fill="#151b35"/>
    <circle cx="165" cy="38" r="20" fill="#f4e7b0"/>
    <path d="M0 220V120H22V90H44V140H60V105H78V160H125V100H145V130H165V80H185V115H200V220Z" fill="#232b4d"/>
    <path d="M8 130h5v6h-5zM30 102h5v6h-5zM30 120h5v6h-5zM66 118h5v6h-5zM132 112h5v6h-5zM172 94h5v6h-5zM172 112h5v6h-5zM188 130h5v6h-5z" fill="#d4af37"/>
    <path d="M25 220Q32 148 78 136L100 150L122 136Q168 148 175 220Z" fill="#0b0d14"/>
    <path d="M76 138L100 205L124 138Z" fill="#fff"/>
    <path d="M94 148H106L110 190L100 204L90 190Z" fill="#b3202a"/>
    <path d="M92 172h16v4h-16z" fill="#d4af37"/>
    <path d="M76 138L100 205L66 176L74 168L64 158ZM124 138L100 205L134 176L126 168L136 158Z" fill="#1c2030"/>
    <path d="M138 180l8-9 5 7 7-5v9z" fill="#b3202a"/>
    <path d="M52 72L44 12L88 40ZM148 72L156 12L112 40Z" fill="#6f7787"/>
    <path d="M55 52L51 25L73 40ZM145 52L149 25L127 40Z" fill="#c9a4a4"/>
    <path d="M47 76Q50 34 100 34Q150 34 153 76L170 94L154 96L166 110L142 108Q126 142 100 148Q74 142 58 108L34 110L46 96L30 94Z" fill="#8b93a3"/>
    <path d="M100 38L90 66L100 90L110 66Z" fill="#6f7787"/>
    <path d="M65 104Q100 80 135 104Q120 140 100 146Q80 140 65 104Z" fill="#e4e7ee"/>
    <path d="M56 68H96L93 82Q78 90 62 82ZM104 68H144L138 82Q122 90 107 82Z" fill="#0b0d14" stroke="#d4af37" stroke-width="2"/>
    <path d="M95 71H105M66 72l10 0M114 72l10 0" stroke="#d4af37" stroke-width="2"/>
    <path d="M88 101H112L100 114Z" fill="#14161d"/>
    <path d="M84 122Q100 132 119 117" stroke="#14161d" stroke-width="3" fill="none"/>
    <path d="M108 125l4 8 3-10z" fill="#fff"/>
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
