// Wolf Boss - المرحلة 2 (Cloudflare Worker + D1)
// المطلوب: Secret اسمو BOT_TOKEN و D1 binding اسمو DB

const WAIT = 8 * 60 * 60; // مدة الحفر بالثواني
const REWARD = 40;        // النقاط في كل دورة
const REF_REWARD = 50;    // مكافأة كل صاحب نشيط
const REF_MAX = 50;       // أقصى عدد أصحاب يتخلصو
const DAILY = 5;          // المكافأة اليومية
// المهام اللي تتقبض مرة وحدة (col = العداد المطلوب)
const TASKS = {
  mine5: { bit: 1, col: "cycles", goal: 5, reward: 30 },
  friends3: { bit: 2, col: "friends", goal: 3, reward: 50 },
};
const ICON = "https://raw.githubusercontent.com/dzxback-glitch/wolfboss/main/icon.png";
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
          text: "Welcome to Wolf Boss 🐺",
          reply_markup: { inline_keyboard: [[{ text: "🎮 Play", web_app: { url: url.origin } }]] },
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
        { id: "daily", reward: DAILY, have: 1, goal: 1, done: row.daily >= today() },
        ...Object.entries(TASKS).map(([id, t]) => ({
          id, reward: t.reward, goal: t.goal,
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

    // ملف التعريف اللي تقراه المحفظة (TON Connect)
    if (url.pathname === "/tonconnect-manifest.json")
      return Response.json(
        { url: url.origin, name: "Wolf Boss", iconUrl: ICON },
        { headers: { "access-control-allow-origin": "*" } }
      );

    return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8" } });
  },
};

const PAGE = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Wolf Boss</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300;400;500;600;700&display=swap">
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
.row{display:flex;align-items:center;gap:10px;text-align:left}
.row .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row button{width:auto;padding:10px 14px;font-size:15px}
small{color:#a9afc4}
#link{direction:ltr;word-break:break-all;font-size:13px;margin:10px 0}
.page{display:none}
.page.on{display:block}
nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:#161a2c;border-top:1px solid #d4af37;padding:6px}
nav button{background:none;color:#a9afc4;font-size:13px;padding:6px 0}
nav button.on{color:#d4af37;background:#262c46}
/* ستيل سينمائي غامق */
body{background:#050609;color:#d9dde6}
.card{background:linear-gradient(160deg,#12151d,#090a0f);border-color:#262a35;box-shadow:0 6px 16px #000a}
.gold{color:#c9a65c}
.scene{max-height:50vh;margin:0 auto}
button{background:linear-gradient(180deg,#8e1d27,#4d0b12);color:#fff;border:1px solid #b3333d;box-shadow:0 8px 18px #000a}
nav{background:#07080c;border-top:1px solid #262a35}
nav button{background:none;border:0;box-shadow:none;color:#6f7585}
nav button.on{background:#14161f;color:#fff}
h3{color:#d9dde6;letter-spacing:1px}
/* الأزرار */
html[lang=ar] button,html[lang=ar] h3{letter-spacing:0!important;text-transform:none}
html[lang=ar] :is(p,h3,small,span,div,button,b){unicode-bidi:plaintext}
button{position:relative;overflow:hidden;cursor:pointer;letter-spacing:.5px;-webkit-tap-highlight-color:transparent;transition:transform .12s,filter .12s}
button:active:not(:disabled){transform:scale(.96);filter:brightness(1.35)}
#btn,#share{display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;text-transform:uppercase;border-radius:8px;
  background:linear-gradient(180deg,#a3222e,#5c0d15 55%,#350509);border:1px solid #d0414c;
  box-shadow:inset 0 1px 0 #ffffff40,inset 0 -3px 8px #0009,0 0 22px #b3262f55}
#btn:not(:disabled)::after,#share::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;
  background:linear-gradient(100deg,transparent,#ffffff38,transparent);animation:shine 2.8s infinite}
@keyframes shine{55%,100%{left:130%}}
#btn:disabled{opacity:1;background:#10121a;border-color:#2c303b;color:#aab1c2;box-shadow:inset 0 0 18px #000;font-variant-numeric:tabular-nums}
.row button{border-radius:8px;min-width:76px}
.top{position:relative}
.tool{position:absolute;top:10px;width:auto;min-width:44px;height:36px;padding:0 10px;font-size:13px;border-radius:8px;
  background:#0b0d13;border:1px solid #333847;box-shadow:none;color:#d9dde6;display:flex;align-items:center;justify-content:center}
.tool svg,nav svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#mute.off{color:#6f7585}
#mute.off .waves{display:none}
#mute:not(.off) .cross{display:none}
nav{gap:6px;padding:8px}
nav button{display:flex;flex-direction:column;align-items:center;gap:3px;border-radius:10px;font-size:12px;border:1px solid transparent}
nav button.on{border-color:#7d1d26;background:linear-gradient(180deg,#2a0d13,#11090d);box-shadow:0 0 14px #b3262f55}
nav button.on svg{color:#e0525d}
#name{padding:0 56px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* بطاقة اللاعب */
.profile{padding:12px;margin-top:0;border-color:#3a1a22;background:linear-gradient(135deg,#1a1d27,#0b0c11 55%,#21090e)}
.who{display:flex;align-items:center;gap:10px;text-align:left}
.avatar{position:relative;flex:none;width:56px;height:56px;border-radius:50%;padding:2px;background:linear-gradient(135deg,#8fb0d8,#1d212a 50%,#d0414c);box-shadow:0 0 14px #b3262f66}
.avatar span,.avatar img{display:block;width:100%;height:100%;border-radius:50%;background:#0b0d13;object-fit:cover}
.avatar span{line-height:52px;text-align:center;font-size:24px;font-weight:bold}
.avatar img{position:absolute;inset:2px;width:52px;height:52px}
.avatar img[hidden]{display:none}
.info{flex:1;min-width:0}
#name{padding:0;font-size:18px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.badge{display:inline-block;margin-top:4px;padding:2px 10px;font-size:12px;border-radius:20px;border:1px solid #7d1d26;background:#2a0d13;color:#ff9aa2}
.tool{position:static;flex:none}
.stats{display:flex;align-items:flex-end;gap:16px;margin-top:10px;padding-top:8px;border-top:1px solid #ffffff12;text-align:left}
#points{font-size:30px;line-height:1.1;font-variant-numeric:tabular-nums}
.progress{flex:1;text-align:right}
.bar{height:7px;margin:6px 0 4px;border-radius:7px;background:#ffffff12;overflow:hidden}
.bar i{display:block;height:100%;width:0;border-radius:7px;background:linear-gradient(90deg,#5c0d15,#e0525d);transition:width .6s}
.scene{max-height:46vh}
/* التنفس */
.breathe{transform-origin:150px 340px;animation:breathe 4s ease-in-out infinite}
@keyframes breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.028)}}
/* مقاسات التيليفون: كل شي في شاشة وحدة */
html,body{height:100%;overflow:hidden;overscroll-behavior:none;user-select:none;-webkit-user-select:none}
body{display:flex;flex-direction:column;height:var(--tg-viewport-stable-height,100dvh);max-width:480px;margin:0 auto;padding:8px 12px 0}
.profile{flex:none;margin:0 0 8px;padding:10px}
.stats{margin-top:8px;padding-top:6px}
.page.on{flex:1;min-height:0;overflow-y:auto;padding-bottom:8px}
#home.on{display:flex;flex-direction:column;overflow:hidden}
#home .scene{flex:1;min-height:0;width:100%;height:100%;max-height:none}
#status{flex:none;margin:8px 0}
#btn{flex:none}
h3{margin:10px 0}
nav{position:static;flex:none;margin:0 -12px;padding:8px 8px calc(8px + env(safe-area-inset-bottom))}
/* شاشة الترحيب والتحميل */
#splash{position:fixed;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;
  background:radial-gradient(circle at 50% 35%,#2a0d13,#050609 65%);transition:opacity .6s}
#splash.hide{opacity:0;pointer-events:none}
#art{width:min(70vw,260px);max-height:42vh}
#art svg{display:block;width:100%;height:100%;max-height:42vh}
#splash h1{margin:0;font-size:34px;letter-spacing:8px;color:#fff;text-shadow:0 0 18px #b3262f}
#splash small{letter-spacing:2px}
#loader{width:min(70vw,260px)}
#loadFill{transition:width .15s linear}
#enter{width:min(70vw,260px);visibility:hidden;text-transform:uppercase;letter-spacing:4px;border-radius:8px;border:1px solid #d0414c;
  background:linear-gradient(180deg,#a3222e,#4d0b12);box-shadow:0 0 22px #b3262f66}
#splash.ready #enter{visibility:visible}
#splash.ready #loader{visibility:hidden}
/* خط عصري */
body,button{font-family:"Readex Pro",sans-serif}
/* المحفظة */
#wallet{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:42px;padding:8px;margin:0 0 8px;font-size:14px;border-radius:8px;
  background:#0b0f18;border:1px solid #2d5078;box-shadow:0 0 14px #2d507844;color:#cfe0ff}
#wallet svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}
#wallet.linked{border-color:#2f7d55;color:#9be5bd}
</style>
</head>
<body>
<div id="splash">
  <div id="art"></div>
  <h1>WOLF BOSS</h1>
  <small data-t="welcome"></small>
  <div id="loader"><div class="bar"><i id="loadFill"></i></div><small id="percent">0%</small></div>
  <button id="enter" data-t="enter"></button>
</div>
<header class="card profile">
  <div class="who">
    <div class="avatar"><span id="initial">🐺</span><img id="photo" alt="" referrerpolicy="no-referrer" hidden></div>
    <div class="info"><div id="name">...</div><span class="badge" id="level"></span></div>
    <button class="tool" id="mute" aria-label="Sound"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="waves" d="M16 9q2 3 0 6M19 6q4 6 0 12"/><path class="cross" d="M16 9l5 6M21 9l-5 6"/></svg></button>
    <button class="tool" id="lang">العربية</button>
  </div>
  <div class="stats">
    <div><small data-t="balance"></small><div id="points" class="gold">0</div></div>
    <div class="progress"><small><span data-t="next"></span> <bdi id="step">0 / 500</bdi></small><div class="bar"><i id="fill"></i></div></div>
  </div>
</header>

<section class="page on" id="home">
  <svg class="scene" viewBox="0 0 300 340" role="img" aria-label="ذئب بكوستيم أسود ونظارات سوداء">
    <defs>
      <clipPath id="frame"><rect width="300" height="340" rx="18"/></clipPath>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030407"/><stop offset=".6" stop-color="#0d1420"/><stop offset="1" stop-color="#05070b"/></linearGradient>
      <radialGradient id="cold" cx=".08" cy=".35" r=".6"><stop offset="0" stop-color="#2d5078" stop-opacity=".75"/><stop offset="1" stop-color="#2d5078" stop-opacity="0"/></radialGradient>
      <radialGradient id="hot" cx=".95" cy=".5" r=".6"><stop offset="0" stop-color="#7d141d" stop-opacity=".8"/><stop offset="1" stop-color="#7d141d" stop-opacity="0"/></radialGradient>
      <linearGradient id="furDark" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="170" y2="230"><stop offset="0" stop-color="#4b5364"/><stop offset=".5" stop-color="#1d212a"/><stop offset="1" stop-color="#0b0d12"/></linearGradient>
      <linearGradient id="muzzle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232832"/><stop offset=".55" stop-color="#6b7281"/><stop offset="1" stop-color="#2b303b"/></linearGradient>
      <linearGradient id="lens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2230"/><stop offset=".45" stop-color="#000"/><stop offset="1" stop-color="#150507"/></linearGradient>
      <linearGradient id="suit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151820"/><stop offset="1" stop-color="#020203"/></linearGradient>
      <linearGradient id="lapel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2f3b"/><stop offset=".5" stop-color="#07080b"/><stop offset="1" stop-color="#171a22"/></linearGradient>
      <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></linearGradient>
    </defs>
    <g clip-path="url(#frame)">
      <rect width="300" height="340" fill="url(#sky)"/>
      <path d="M0 340V170H26V132H50V196H66V150H92V210H210V158H232V118H256V176H274V142H300V340Z" fill="#070a10"/>
      <path d="M9 190h4v7h-4zM34 146h4v7h-4zM34 168h4v7h-4zM74 166h4v7h-4zM216 178h4v7h-4zM240 136h4v7h-4zM240 160h4v7h-4zM284 158h4v7h-4zM284 196h4v7h-4z" fill="#a8803a" opacity=".55"/>
      <rect width="300" height="340" fill="url(#cold)"/><rect width="300" height="340" fill="url(#hot)"/>
      <path d="M0 0l-6 20M47 83l-6 20M94 166l-6 20M141 249l-6 20M188 32l-6 20M235 115l-6 20M282 198l-6 20M29 281l-6 20M76 64l-6 20M123 147l-6 20M170 230l-6 20M217 13l-6 20M264 96l-6 20M11 179l-6 20M58 262l-6 20M105 45l-6 20M152 128l-6 20M199 211l-6 20M246 294l-6 20M293 77l-6 20M40 160l-6 20M87 243l-6 20M134 26l-6 20M181 109l-6 20M228 192l-6 20M275 275l-6 20M22 58l-6 20M69 141l-6 20M116 224l-6 20M163 7l-6 20M210 90l-6 20M257 173l-6 20M4 256l-6 20M51 39l-6 20M98 122l-6 20M145 205l-6 20M192 288l-6 20M239 71l-6 20" stroke="#9fb6d6" stroke-width=".7" opacity=".16"/>
      <g class="breathe"><path d="M116 200L150 340L184 200Z" fill="#0e1015"/>
      <path d="M0 340V300Q8 258 58 240L112 214L150 340Z" fill="url(#suit)"/><path d="M112 212L150 330L120 292L96 262L108 254L90 240Z" fill="url(#lapel)"/><path d="M116 208L150 238L132 260L108 222Z" fill="#181b22"/><g transform="translate(300 0) scale(-1 1)"><path d="M0 340V300Q8 258 58 240L112 214L150 340Z" fill="url(#suit)"/><path d="M112 212L150 330L120 292L96 262L108 254L90 240Z" fill="url(#lapel)"/><path d="M116 208L150 238L132 260L108 222Z" fill="#181b22"/></g>
      <path d="M140 232L160 232L156 248L144 248Z" fill="#2b2f3a"/>
      <path d="M144 248L156 248L166 318L150 340L134 318Z" fill="#05060a" stroke="#2f3441" stroke-width="1"/>
      <path d="M137 288L163 282V287L137 293Z" fill="#8d939f"/>
      <path d="M90 112L66 18L92 38L128 74Z" fill="url(#furDark)"/><path d="M90 92L76 42L110 76Z" fill="#07080b"/><g transform="translate(300 0) scale(-1 1)"><path d="M90 112L66 18L92 38L128 74Z" fill="url(#furDark)"/><path d="M90 92L76 42L110 76Z" fill="#07080b"/></g>
      <path d="M150 58L118 64L90 90L82 130L62 156L80 156L56 184L84 180L72 208L100 198L102 220L124 214L150 238Z" fill="url(#furDark)"/><path d="M150 62L126 78L112 112L132 122L150 116Z" fill="#2a2f3a"/><path d="M92 118L72 154L96 148L68 180L102 170L94 196L124 188L132 160L112 138Z" fill="#353b48"/><path d="M86 178L96 196L116 194L104 212L130 206L150 228V200L120 176Z" fill="#4a505e" opacity=".65"/><path d="M150 126L136 132L130 164L110 188L122 210L150 222Z" fill="url(#muzzle)"/><path d="M88 116L147 136L146 143L94 134Z" fill="#05060a"/><path d="M96 112L128 114L146 132Z" fill="#444b5a"/><g transform="translate(300 0) scale(-1 1)"><path d="M150 58L118 64L90 90L82 130L62 156L80 156L56 184L84 180L72 208L100 198L102 220L124 214L150 238Z" fill="url(#furDark)"/><path d="M150 62L126 78L112 112L132 122L150 116Z" fill="#2a2f3a"/><path d="M92 118L72 154L96 148L68 180L102 170L94 196L124 188L132 160L112 138Z" fill="#353b48"/><path d="M86 178L96 196L116 194L104 212L130 206L150 228V200L120 176Z" fill="#4a505e" opacity=".65"/><path d="M150 126L136 132L130 164L110 188L122 210L150 222Z" fill="url(#muzzle)"/><path d="M88 116L147 136L146 143L94 134Z" fill="#05060a"/><path d="M96 112L128 114L146 132Z" fill="#444b5a"/></g>
      <path d="M138 190Q150 183 162 190Q161 202 150 207Q139 202 138 190Z" fill="#020203"/>
      <ellipse cx="144" cy="190" rx="5" ry="2" fill="#b9c8e0" opacity=".45"/>
      <path d="M150 207V214M122 215L136 213L150 214L166 212L181 206" fill="none" stroke="#020203" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M92 134L145 141L140 158Q132 170 116 167Q99 163 94 148Z" fill="url(#lens)" stroke="#5d6472" stroke-width="1.4" stroke-linejoin="round"/><path d="M101 139L118 142L103 157Z" fill="#cfe0ff" opacity=".16"/><path d="M92 136L78 130" fill="none" stroke="#2c303a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(300 0) scale(-1 1)"><path d="M92 134L145 141L140 158Q132 170 116 167Q99 163 94 148Z" fill="url(#lens)" stroke="#5d6472" stroke-width="1.4" stroke-linejoin="round"/><path d="M101 139L118 142L103 157Z" fill="#cfe0ff" opacity=".16"/><path d="M92 136L78 130" fill="none" stroke="#2c303a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
      <path d="M144 143Q150 139 156 143" fill="none" stroke="#5d6472" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M66 20L92 38L126 72M90 112L66 20M90 91L82 130L62 156L80 156L56 184L84 180L72 208L100 198" fill="none" stroke="#8fb0d8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M58 241Q10 258 1 298M58 241L106 218M116 236L96 262L120 292" fill="none" stroke="#8fb0d8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M234 20L208 38L174 72M210 112L234 20M210 91L218 130L238 156L220 156L244 184L216 180L228 208L200 198" fill="none" stroke="#b3262f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M242 241Q290 258 299 298M242 241L194 218M184 236L204 262L180 292" fill="none" stroke="#b3262f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M205 270L222 263L228 268L236 264L233 275Z" fill="#7d141d"/>
      </g><rect width="300" height="340" fill="url(#shade)"/>
    </g>
    <rect x=".5" y=".5" width="299" height="339" rx="18" fill="none" stroke="#2c303b"/>
  </svg>
  <p id="status">...</p>
  <button id="wallet"><svg viewBox="0 0 24 24"><path d="M3 7h16v13H3zM3 7l13-3v3M15 13.500h4"/></svg><span id="walletText"></span></button>
  <button id="btn" disabled>...</button>
</section>

<section class="page" id="tasks"><h3 data-t="tasksTitle"></h3><div id="taskList"></div></section>

<section class="page" id="friends">
  <h3 data-t="inviteTitle"></h3>
  <div class="card"><span data-t="inviteText"></span><br><small data-t="inviteCap"></small></div>
  <div class="card"><span data-t="activeFriends"></span><div class="gold" id="count">0</div></div>
  <div class="card" id="link">...</div>
  <button id="share" data-t="share"></button>
</section>

<section class="page" id="top"><h3 data-t="topTitle"></h3><div class="card" id="rank">...</div><div id="topList"></div></section>

<nav>
  <button data-page="home" class="on"><svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/></svg><span data-t="home"></span></button>
  <button data-page="tasks"><svg viewBox="0 0 24 24"><path d="M9 4h6v3H9zM9 5H5v16h14V5h-4M8 13l3 3 5-6"/></svg><span data-t="tasks"></span></button>
  <button data-page="friends"><svg viewBox="0 0 24 24"><path d="M9 11a4 4 0 100-8 4 4 0 000 8zM2 21q1-7 7-7t7 7M17 4q4 3 0 7M19 14q3 2 3 7"/></svg><span data-t="friends"></span></button>
  <button data-page="top"><svg viewBox="0 0 24 24"><path d="M7 4h10v6a5 5 0 01-10 0zM7 6H3q0 5 4 5M17 6h4q0 5-4 5M12 15v5M8 21h8"/></svg><span data-t="top"></span></button>
</nav>
<script>
const app = window.Telegram.WebApp;
app.ready(); app.expand();
const $ = (id) => document.getElementById(id);
let end = 0, mining = false, busy = false, link = "", data = null, failed = false;

const TEXT = {
  en: {
    other: "العربية", welcome: "Welcome to the pack", connect: "Connect Tonkeeper", disconnect: "Disconnect wallet?", walletWait: "Wallet is loading, try again", enter: "Enter", level: "Level ", balance: "POINTS", next: "Next level", home: "Home", tasks: "Tasks", friends: "Friends", top: "Ranking",
    tasksTitle: "TASKS", inviteTitle: "INVITE YOUR CREW", topTitle: "TOP PLAYERS",
    inviteText: "Each new friend who finishes a first dig gives you ${REF_REWARD} points",
    inviteCap: "Limit: ${REF_MAX} friends", activeFriends: "Your active friends", share: "Send invite",
    shareText: "Come play Wolf Boss with me 🐺", points: " points", claim: "Claim", rank: "Your rank: ",
    start: "Start digging", collect: "Claim ${REWARD} points", ready: "The boss is ready",
    digging: "The wolf is digging...", finished: "Digging complete!", error: "Something went wrong. Reopen the game from the bot",
    task: { daily: "Daily reward", mine5: "Finish 5 digs", friends3: "Bring 3 active friends" },
  },
  ar: {
    other: "English", welcome: "مرحبا بك في القطيع", connect: "اربط محفظة Tonkeeper", disconnect: "هل تريد فصل المحفظة؟", walletWait: "المحفظة قيد التحميل، أعد المحاولة", enter: "ادخل", level: "المستوى ", balance: "النقاط", next: "المستوى التالي", home: "الرئيسية", tasks: "المهام", friends: "الأصحاب", top: "الترتيب",
    tasksTitle: "المهام", inviteTitle: "ادع أصدقاءك", topTitle: "أفضل اللاعبين",
    inviteText: "كل صديق جديد يكمل أول حفر يمنحك ${REF_REWARD} نقطة",
    inviteCap: "الحد الأقصى: ${REF_MAX} صديقا", activeFriends: "أصدقاؤك النشطون", share: "إرسال الدعوة",
    shareText: "تعال العب معي Wolf Boss 🐺", points: " نقطة", claim: "استلم", rank: "ترتيبك: ",
    start: "ابدأ الحفر", collect: "استلم ${REWARD} نقاط", ready: "الزعيم جاهز",
    digging: "الذئب يحفر...", finished: "اكتمل الحفر!", error: "حدث خطأ، أعد فتح اللعبة من البوت",
    task: { daily: "المكافأة اليومية", mine5: "أكمل الحفر 5 مرات", friends3: "ادع 3 أصدقاء نشطين" },
  },
};
// الحفظ في المتصفح (ممكن ما يخدمش في بعض الحالات)
const load = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let lang = load("lang") === "ar" ? "ar" : "en";
const T = () => TEXT[lang];

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = T()[e.dataset.t]; });
  $("lang").textContent = T().other;
  drawWallet();
  $("level").textContent = T().level + "1";
  if (data) render(data);
  draw();
}

// ربط المحفظة: قراءة العنوان برك، بلا أي دفع
let ton = null, address = "";

function drawWallet() {
  $("walletText").textContent = address ? "✓ " + address.slice(0, 6) + "..." + address.slice(-4) : T().connect;
  $("wallet").classList.toggle("linked", !!address);
}

function loadWallet() {
  const script = document.createElement("script");
  script.src = "https://unpkg.com/@tonconnect/ui@6.2.1/dist/tonconnect-ui.min.js";
  script.onload = () => {
    ton = new window.TON_CONNECT_UI.TonConnectUI({ manifestUrl: location.origin + "/tonconnect-manifest.json" });
    ton.onStatusChange((w) => {
      const raw = w ? w.account.address : "";
      address = raw && window.TON_CONNECT_UI.toUserFriendlyAddress ? window.TON_CONNECT_UI.toUserFriendlyAddress(raw) : raw;
      drawWallet();
    });
  };
  script.onerror = () => script.remove();
  document.head.append(script);
}

async function walletClick() {
  if (!ton) {
    $("status").textContent = T().walletWait;
    if (!document.querySelector("script[src*=tonconnect]")) loadWallet();
    return;
  }
  if (address) {
    const off = () => ton.disconnect();
    if (app.showConfirm) app.showConfirm(T().disconnect, (ok) => { if (ok) off(); });
    else off();
    return;
  }
  // باش ترجع للبوت بعد الموافقة في المحفظة
  if (link) ton.uiOptions = { actionsConfiguration: { twaReturnUrl: link.split("?")[0] } };
  try {
    await ton.openSingleWalletModal("tonkeeper");
  } catch (e) {
    ton.openModal();
  }
}

// الأصوات مصنوعة بالكود (بلا ملفات)
let ac = null, master = null, muted = load("muted") === "1";

function tone(freq, endFreq, length, volume, type, delay) {
  const t = ac.currentTime + (delay || 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(endFreq, t + length);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + length + 0.05);
}

function startAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || muted) return;
  if (ac) { ac.resume(); return; }
  ac = new Ctx();
  master = ac.createGain();
  master.gain.value = 0.3; // قوة الصوت العامة
  master.connect(ac.destination);

  // خلفية غامقة مستمرة
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  filter.connect(master);
  [55, 82.4, 110.5, 130.8].forEach((f) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sawtooth";
    o.frequency.value = f;
    g.gain.value = 0.028;
    o.connect(g).connect(filter);
    o.start();
  });
  const wave = ac.createOscillator(), depth = ac.createGain();
  wave.frequency.value = 0.08;
  depth.gain.value = 180;
  wave.connect(depth).connect(filter.frequency);
  wave.start();

  // صوت المطر
  const buffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const rain = ac.createBufferSource(), band = ac.createBiquadFilter(), level = ac.createGain();
  rain.buffer = buffer;
  rain.loop = true;
  band.type = "bandpass";
  band.frequency.value = 2500;
  level.gain.value = 0.012;
  rain.connect(band).connect(level).connect(master);
  rain.start();

  // صوت البداية
  tone(120, 32, 1.8, 0.55, "sine");
  tone(220, 219, 1.4, 0.07, "sawtooth", 0.1);
  tone(330, 329, 1.6, 0.05, "triangle", 0.35);
}

function clickSound() {
  if (!ac || muted) return;
  tone(900, 180, 0.09, 0.25, "square");
  tone(150, 60, 0.15, 0.3, "sine");
}

// المتصفح ما يخليش الصوت يبدا بلا لمسة
document.addEventListener("pointerdown", startAudio);
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  startAudio();
  clickSound();
}, true);
document.addEventListener("visibilitychange", () => {
  if (!ac) return;
  if (document.hidden || muted) ac.suspend();
  else ac.resume();
});

// الأسماء تتكتب بـ textContent برك (حماية)
function el(tag, cls, text) {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

async function call(action) {
  busy = true; failed = false; draw();
  try {
    const r = await fetch("/api", { method: "POST", body: JSON.stringify({ initData: app.initData, action }) });
    if (!r.ok) throw 0;
    render(await r.json());
    busy = false; draw();
  } catch (e) {
    busy = false; draw();
    failed = true;
    $("status").textContent = T().error;
  }
}

function render(d) {
  data = d;
  $("name").textContent = d.name;
  if ($("initial").textContent === "🐺" && d.name) $("initial").textContent = Array.from(d.name)[0];
  $("step").textContent = (d.points % 500) + " / 500";
  $("fill").style.width = (d.points % 500) / 5 + "%";
  $("points").textContent = d.points;
  $("level").textContent = T().level + (1 + Math.floor(d.points / 500));
  mining = d.started > 0;
  end = Date.now() + d.left * 1000;
  link = d.link;
  $("link").textContent = link;
  $("count").textContent = d.friends;

  $("taskList").replaceChildren(...d.tasks.map((t) => {
    const row = el("div", "card row");
    const info = el("div", "grow");
    info.append(el("div", "", T().task[t.id]), el("small", "", "+" + t.reward + T().points + (t.goal > 1 ? " | " + t.have + "/" + t.goal : "")));
    const b = el("button", "", t.done ? "✓" : T().claim);
    b.disabled = t.done || t.have < t.goal;
    b.onclick = () => { b.disabled = true; call(t.id); };
    row.append(info, b);
    return row;
  }));

  if (d.top) {
    $("rank").textContent = T().rank + d.rank;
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
  $("btn").textContent = !mining ? T().start : left > 0 ? t : T().collect;
  if (!failed) $("status").textContent = !mining ? T().ready : left > 0 ? T().digging : T().finished;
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
  if (link) app.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(T().shareText));
};
$("btn").onclick = () => call("mine");
$("lang").onclick = () => {
  lang = lang === "en" ? "ar" : "en";
  save("lang", lang);
  applyLang();
};
$("mute").onclick = () => {
  muted = !muted;
  save("muted", muted ? "1" : "0");
  $("mute").classList.toggle("off", muted);
  if (muted) { if (ac) ac.suspend(); }
  else startAudio();
};
$("mute").classList.toggle("off", muted);
// صورة تلقرام (إذا ما كانتش يبان أول حرف من الاسم)
const photo = app.initDataUnsafe && app.initDataUnsafe.user && app.initDataUnsafe.user.photo_url;
if (photo) {
  $("photo").onload = () => { $("photo").hidden = false; };
  $("photo").src = photo;
}
applyLang();
if (app.disableVerticalSwipes) app.disableVerticalSwipes();
if (app.setHeaderColor) app.setHeaderColor("#050609");

// شاشة التحميل: تكمل كي توصل بيانات اللاعب
$("art").append(document.querySelector("#home .scene").cloneNode(true));
let loaded = 0, arrived = false;
const loading = setInterval(() => {
  loaded = Math.min(arrived ? 100 : 90, loaded + 4);
  $("loadFill").style.width = loaded + "%";
  $("percent").textContent = loaded + "%";
  if (loaded === 100) {
    clearInterval(loading);
    $("splash").classList.add("ready");
  }
}, 70);
$("enter").onclick = () => {
  $("splash").classList.add("hide");
  setTimeout(() => $("splash").remove(), 700);
};
call().finally(() => { arrived = true; });
$("wallet").onclick = walletClick;
loadWallet();
setInterval(() => { if (!busy) draw(); }, 1000);
</script>
</body>
</html>`;
