// Wolf Boss - المرحلة 2 (Cloudflare Worker + D1)
// المطلوب: Secret اسمو BOT_TOKEN و D1 binding اسمو DB

import { handleAdmin, runCron, setSetting } from "./admin.js";
import { goldRush } from "./gold-rush.js";
import { GOLD_PAGE } from "./gold-rush-page.js";

const APP_ORIGIN = "https://wolfboss.dpdns.org";
const WAIT = 8 * 60 * 60; // مدة الحفر بالثواني
const REWARD = 40;        // النقاط في كل دورة
const REF_REWARD = 50;    // مكافأة كل صاحب نشيط
const REF_MAX = 50;       // أقصى عدد أصحاب يتخلصو
const WEEK = [5, 10, 15, 20, 25, 30, 50]; // جوائز تسجيل الدخول (7 أيام متتالية)
const WHEEL = [5, 10, 15, 20, 5, 30, 10, 50]; // عجلة الحظ: مجانية مرة في اليوم
// المهام اللي تتقبض مرة وحدة (col = العداد المطلوب)
const TASKS = {
  mine5: { bit: 1, col: "cycles", goal: 5, reward: 30 },
  friends3: { bit: 2, col: "friends", goal: 3, reward: 50 },
  friends5: { bit: 8, col: "friends", goal: 5, reward: 80 },
  friends10: { bit: 16, col: "friends", goal: 10, reward: 150 },
};
const ICON = "https://raw.githubusercontent.com/dzxback-glitch/wolfboss/main/icon.png?v=3";
// المستويات: كل مستوى يطلب ضعف اللي قبلو، والجائزة تتضاعف
const MAX_LEVEL = 10;
const need = (level) => 500 * (2 ** (level - 1) - 1); // 0, 500, 1500, 3500...
const levelReward = (level) => 20 * 2 ** (level - 2); // 20, 40, 80...
// الموسم: 15 يوم، وأول 10 يربحو نقاط
const SEASON_LENGTH = 15 * 86400;
const SEASON_START = Date.UTC(2026, 11, 3, 23) / 1000; // 4 ديسمبر 2026 (توقيت الجزائر)
const PRIZES = [500, 350, 250, 150, 120, 100, 90, 80, 70, 60];
const seasonNow = (now) => Math.max(0, Math.floor((now - SEASON_START) / SEASON_LENGTH));
const GROUP = "wolfbossbots";
const GROUP_REWARD = 20;
const GROUP_BIT = 4;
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
  const date = Number(p.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(date) || date <= 0 || date > now + 60 || now - date > 86400) return null;
  try {
    const user = JSON.parse(p.get("user"));
    return user && Number.isSafeInteger(user.id) && user.id > 0 ? user : null;
  } catch { return null; }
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
    "UPDATE users SET points = points + ?, friends = friends + 1 WHERE id = (SELECT referrer FROM users WHERE id = ?) AND friends < ? AND banned = 0"
  ).bind(REF_REWARD, id, REF_MAX).run();
}

const BANNER = "https://raw.githubusercontent.com/dzxback-glitch/wolfboss/main/banner.png?v=3";

async function welcome(env, msg) {
  const name = String(msg.from.first_name || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const text = [
    `<b>WELCOME TO WOLF BOSS, ${name}</b>`,
    "",
    "The city belongs to the boss. Build your name.",
    "",
    `⛏ <b>Dig</b> every ${WAIT / 3600} hours for ${REWARD} WB`,
    "🗓 <b>Check in</b> daily for bigger rewards",
    "🎡 <b>Spin</b> the free wheel once a day",
    "👥 <b>Invite</b> your crew and climb the ranking",
    "",
    "<i>Free to play.</i>",
  ].join("\n");
  const reply_markup = {
    inline_keyboard: [
      [{ text: "🐺 PLAY NOW", web_app: { url: APP_ORIGIN } }],
      [{ text: "👥 Join the pack", url: "https://t.me/" + GROUP }],
    ],
  };
  const base = { chat_id: msg.chat.id, parse_mode: "HTML", reply_markup };
  const res = await (await tg(env, "sendPhoto", { ...base, photo: BANNER, caption: text })).json();
  // إذا الصورة ما خدمتش نبعثو النص برك
  if (!res.ok) await tg(env, "sendMessage", { ...base, text });
}

// تحديث قاعدة البيانات وحدها: كي تزيد خانة جديدة، زيدها هنا
const COLUMNS = [
  "referrer INTEGER", "ref_paid INTEGER DEFAULT 0", "friends INTEGER DEFAULT 0",
  "cycles INTEGER DEFAULT 0", "daily INTEGER DEFAULT 0", "done INTEGER DEFAULT 0", "lv INTEGER DEFAULT 1",
  "notified INTEGER DEFAULT 0", "banned INTEGER DEFAULT 0", "seen INTEGER DEFAULT 0",
  "streak INTEGER DEFAULT 0", "spun INTEGER DEFAULT 0",
  "season_base INTEGER DEFAULT 0", // نقاط اللاعب في بداية الموسم
  "photo TEXT", // رابط صورة تلقرام باش تبان في الترتيب
  "ad_at INTEGER DEFAULT 0", "ad_day INTEGER DEFAULT 0", "ad_count INTEGER DEFAULT 0",
  "ad_bonus_day INTEGER DEFAULT 0",
];

// إعلانات المكافأة: نقاط قليلة وبحد يومي
const AD_REWARD = 5;
const AD_LIMIT = 10;
const AD_BONUS = 20;
const AD_MIN = 5;    // أقل مدة بالثواني بين بداية الإعلان والمكافأة
const AD_MAX = 600;  // بعدها المحاولة تتلغى

async function migrate(env) {
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT, points INTEGER DEFAULT 0, started INTEGER DEFAULT 0)"
  ).run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)").run();
  const have = new Set((await env.DB.prepare("SELECT name FROM pragma_table_info('users')").all()).results.map((c) => c.name));
  for (const col of COLUMNS) {
    if (have.has(col.split(" ")[0])) continue;
    try {
      await env.DB.prepare(`ALTER TABLE users ADD COLUMN ${col}`).run();
    } catch (e) {
      if (!String(e).includes("duplicate column")) throw e;
    }
  }
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS notices (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL, kind TEXT NOT NULL, message TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER DEFAULT 0)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS notices_uid ON notices(uid,id DESC)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS activity (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, amount INTEGER NOT NULL, created INTEGER NOT NULL)").run();
  // فهارس باش ما نقراوش كل اللاعبين في كل طلب
  for (const index of [
    "idx_users_referrer ON users (referrer)",
    "idx_users_due ON users (started) WHERE started > 0 AND notified != started",
    "idx_users_season ON users (points - season_base DESC, id) WHERE banned = 0",
  ]) {
    await env.DB.prepare(`CREATE INDEX IF NOT EXISTS ${index}`).run();
  }
}

// مرة وحدة لكل نسخة تشتغل من الـWorker
const ready = new WeakMap();
function ensureSchema(env) {
  if (!ready.has(env.DB)) {
    ready.set(env.DB, migrate(env).catch((e) => {
      ready.delete(env.DB);
      throw e;
    }));
  }
  return ready.get(env.DB);
}

// كي يخلص الموسم: نعطيو الجوائز ونبداو من جديد (مرة وحدة، في عملية وحدة)
async function rollSeason(env, now) {
  const current = seasonNow(now);
  const saved = (await env.DB.prepare("SELECT value FROM settings WHERE key = 'season'").first())?.value;
  if (saved === undefined) {
    await env.DB.batch([
      env.DB.prepare("UPDATE users SET season_base = points WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'season')"),
      env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('season', ?)").bind(String(current)),
    ]);
    return;
  }
  if (Number(saved) >= current) return;
  const { results } = await env.DB.prepare(
    "SELECT id, name, points - season_base AS score FROM users WHERE banned = 0 AND points > season_base ORDER BY score DESC, id LIMIT 10"
  ).all();
  const guard = "(SELECT value FROM settings WHERE key = 'season') = ?";
  await env.DB.batch([
    ...results.map((u, i) =>
      env.DB.prepare(`UPDATE users SET points = points + ? WHERE id = ? AND ${guard}`).bind(PRIZES[i], u.id, saved)),
    env.DB.prepare(`UPDATE users SET season_base = points WHERE ${guard}`).bind(saved),
    env.DB.prepare(`INSERT OR REPLACE INTO settings (key, value) SELECT 'winners', ? WHERE ${guard}`)
      .bind(JSON.stringify(results.slice(0, 3).map((u) => u.name)), saved),
    env.DB.prepare("UPDATE settings SET value = ? WHERE key = 'season' AND value = ?").bind(String(current), saved),
  ]);
}

export default {
  // تتنادى كل دقيقة من Cron
  async scheduled(event, env, ctx) {
    ctx.waitUntil(ensureSchema(env)
      .then(() => rollSeason(env, Math.floor(Date.now() / 1000)))
      .then(() => runCron(env, tg, WAIT, REWARD)));
  },
  async fetch(req, env) {
    const url = new URL(req.url);
    const hookSecret = hex(await hmac(enc.encode(env.BOT_TOKEN), "webhook"));

    // افتح هاد الرابط مرة وحدة: ينشئ الجدول ويربط البوت
    if (url.pathname === "/setup") {
      if (req.method !== "POST" || !env.SETUP_SECRET || req.headers.get("Authorization") !== "Bearer " + env.SETUP_SECRET)
        return new Response("forbidden", { status: 403 });
      await migrate(env);
      // بعد أول إعداد، ما يقدر حتى واحد يحول البوت لرابط آخر
      const saved = (await env.DB.prepare("SELECT value FROM settings WHERE key = 'origin'").first())?.value;
      if (saved && saved !== url.origin) return new Response("forbidden", { status: 403 });
      await setSetting(env, "origin", url.origin); // الإشعارات تحتاج رابط اللعبة
      const r = await tg(env, "setWebhook", { url: `${url.origin}/hook`, secret_token: hookSecret });
      return new Response(await r.text());
    }

    if (url.pathname === "/hook" || url.pathname === "/api") await ensureSchema(env);

    if (url.pathname === "/hook" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== hookSecret)
        return new Response("no", { status: 403 });
      const update = await req.json();
      const msg = update.message;
      if (msg?.chat.type === "private" && (await handleAdmin(env, tg, msg))) return new Response("ok");
      if (msg?.text?.startsWith("/start") && msg.chat.type === "private") {
        // الدعوة تتحسب غير للاعب الجديد
        const ref = Number((msg.text.split(" ")[1] || "").replace("ref_", ""));
        const valid = Number.isSafeInteger(ref) && ref > 0 && ref !== msg.from.id &&
          (await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(ref).first());
        await env.DB.prepare("INSERT OR IGNORE INTO users (id, name, referrer) VALUES (?, ?, ?)")
          .bind(msg.from.id, msg.from.first_name, valid ? ref : null).run();
        await welcome(env, msg);
      }
      return new Response("ok");
    }

    if (url.pathname === "/api" && req.method === "POST") {
      let body;
      try { body = await req.json(); } catch { return new Response("invalid request", { status: 400 }); }
      if (!body || typeof body.initData !== "string" || body.initData.length > 16384 || (body.action !== undefined && typeof body.action !== "string"))
        return new Response("invalid request", { status: 400 });
      const { initData, action } = body;
      const user = await getUser(initData, env.BOT_TOKEN);
      if (!user) return new Response("unauthorized", { status: 401 });
      const now = Math.floor(Date.now() / 1000);
      await rollSeason(env, now);

      await env.DB.prepare("INSERT OR IGNORE INTO users (id, name) VALUES (?, ?)")
        .bind(user.id, user.first_name).run();
      const photo = String(user.photo_url || "").startsWith("https://") ? user.photo_url : null;
      const me = await env.DB.prepare("UPDATE users SET seen = ?, photo = ? WHERE id = ? AND banned = 0").bind(now, photo, user.id).run();
      if (!me.meta.changes) return new Response("banned", { status: 403 });

      const maintenance = (await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first())?.value || "";
      const section = ["goldState","goldStart","goldHit"].includes(action) ? "game" : action === "mine" ? "mining" : ["adStart","adDone","adBonus"].includes(action) ? "ads" : action === "daily" || action === "spin" ? "rewards" : action === "group" || Object.hasOwn(TASKS,action) ? "tasks" : "";
      const blocked = maintenance.split(",");
      if (section && (blocked.includes("all") || blocked.includes(section))) return Response.json({error:"maintenance"},{status:503});
      if (action === "community" || action === "noticeRead") {
        if(action === "noticeRead") await env.DB.prepare("UPDATE notices SET seen=1 WHERE uid=? AND seen=0").bind(user.id).run();
        const notices = (await env.DB.prepare("SELECT id,kind,message,created,seen FROM notices WHERE uid=? ORDER BY id DESC LIMIT 30").bind(user.id).all()).results;
        const news = (await env.DB.prepare("SELECT value FROM settings WHERE key='community_news'").first())?.value || "";
        const activity = (await env.DB.prepare("SELECT kind,amount,created FROM activity ORDER BY id DESC LIMIT 20").all()).results;
        return Response.json({notices,news,activity,maintenance});
      }
      if (["goldState","goldStart","goldHit"].includes(action)) return goldRush(env,user.id,body);
      let notice = "", levelUp = null, spin = null;
      // رقم الوحدة الإعلانية يحطو الأدمن بالأمر /ads
      const adBlock = (await env.DB.prepare("SELECT value FROM settings WHERE key = 'ads'").first())?.value || "";
      if (action === "mine") {
        // نحسبو المكافأة إذا كمل الوقت (مرة وحدة برك)
        const claim = await env.DB.prepare(
          "UPDATE users SET points = points + ?, cycles = cycles + 1, started = 0 WHERE id = ? AND started > 0 AND started <= ?"
        ).bind(REWARD, user.id, now - WAIT).run();
        if (claim.meta.changes) {
          await env.DB.batch([env.DB.prepare("INSERT INTO notices(uid,kind,message,created) VALUES (?,'mining',?,?)").bind(user.id,String(REWARD),now),env.DB.prepare("INSERT INTO activity(kind,amount,created) VALUES ('mining',?,?)").bind(REWARD,now)]);
          await payReferrer(env, user.id);
        } else {
          // وإلا نبداو دورة جديدة
          await env.DB.prepare("UPDATE users SET started = ? WHERE id = ? AND started = 0")
            .bind(now, user.id).run();
        }
      } else if (action === "daily") {
        // السلسلة تكمل إذا سجل البارح، وإلا ترجع لليوم الأول
        const day = today();
        const next = "(CASE WHEN daily = ?1 - 1 THEN (streak % 7) + 1 ELSE 1 END)";
        const cases = WEEK.map((p, i) => `WHEN ${i + 1} THEN ${p}`).join(" ");
        await env.DB.prepare(
          `UPDATE users SET points = points + (CASE ${next} ${cases} END), streak = ${next}, daily = ?1 WHERE id = ?2 AND daily < ?1`
        ).bind(day, user.id).run();
      } else if (action === "spin") {
        // النتيجة يختارها السيرفر برك
        const index = crypto.getRandomValues(new Uint32Array(1))[0] % WHEEL.length;
        const r = await env.DB.prepare("UPDATE users SET points = points + ?, spun = ? WHERE id = ? AND spun < ?")
          .bind(WHEEL[index], today(), user.id, today()).run();
        if (r.meta.changes) spin = { index, prize: WHEEL[index] };
      } else if (action === "adStart" && adBlock) {
        await env.DB.prepare("UPDATE users SET ad_at = ? WHERE id = ?").bind(now, user.id).run();
      } else if (action === "adDone" && adBlock) {
        // لازم تكون بداية مسجلة، ومرة وحدة لكل إعلان، وما تفوتش الحد اليومي
        await env.DB.prepare(
          `UPDATE users SET points = points + ?1, ad_count = (CASE WHEN ad_day = ?2 THEN ad_count + 1 ELSE 1 END), ad_day = ?2, ad_at = 0
           WHERE id = ?3 AND ad_at > 0 AND ad_at <= ?4 AND ad_at >= ?5 AND (ad_day < ?2 OR ad_count < ?6)`
        ).bind(AD_REWARD, today(), user.id, now - AD_MIN, now - AD_MAX, AD_LIMIT).run();
      } else if (action === "adBonus" && adBlock) {
        const day = today();
        await env.DB.prepare("UPDATE users SET points = points + ?1, ad_bonus_day = ?2 WHERE id = ?3 AND ad_day = ?2 AND ad_count >= ?4 AND COALESCE(ad_bonus_day, 0) < ?2")
          .bind(AD_BONUS, day, user.id, AD_LIMIT).run();
      } else if (action === "group") {
        // البوت لازم يكون أدمين في القروب باش يتأكد
        const res = await (await tg(env, "getChatMember", { chat_id: "@" + GROUP, user_id: user.id })).json();
        const m = res.result;
        const joined = !!m && (["creator", "administrator", "member"].includes(m.status) || (m.status === "restricted" && m.is_member));
        if (joined) {
          await env.DB.prepare("UPDATE users SET points = points + ?, done = done | ? WHERE id = ? AND (done & ?) = 0")
            .bind(GROUP_REWARD, GROUP_BIT, user.id, GROUP_BIT).run();
        } else {
          notice = res.ok ? "notJoined" : "checkFailed";
        }
      } else if (Object.hasOwn(TASKS, action)) {
        const t = TASKS[action];
        await env.DB.prepare(
          `UPDATE users SET points = points + ?, done = done | ? WHERE id = ? AND (done & ?) = 0 AND ${t.col} >= ?`
        ).bind(t.reward, t.bit, user.id, t.bit, t.goal).run();
      }

      const read = () => env.DB.prepare(
        "SELECT name, points, started, friends, cycles, daily, done, lv, streak, spun, ad_day, ad_count, ad_bonus_day FROM users WHERE id = ?"
      ).bind(user.id).first();
      let row = await read();
      // جائزة المستوى تتعطى مرة وحدة لكل مستوى
      while (row.lv < MAX_LEVEL && row.points >= need(row.lv + 1)) {
        const next = row.lv + 1;
        const up = await env.DB.prepare("UPDATE users SET points = points + ?, lv = ? WHERE id = ? AND lv = ?")
          .bind(levelReward(next), next, user.id, row.lv).run();
        if (up.meta.changes) { levelUp = { level: next, reward: (levelUp?.reward || 0) + levelReward(next) }; await env.DB.batch([env.DB.prepare("INSERT INTO notices(uid,kind,message,created) VALUES (?,'level',?,?)").bind(user.id,String(next),now),env.DB.prepare("INSERT INTO activity(kind,amount,created) VALUES ('level',?,?)").bind(next,now)]); }
        row = await read();
      }
      const left = row.started ? Math.max(0, row.started + WAIT - now) : 0;
      const claimed = row.daily >= today();
      const daily = {
        claimed, rewards: WEEK,
        done: claimed ? row.streak || 1 : row.daily === today() - 1 ? row.streak % 7 : 0,
      };
      const wheel = { ready: row.spun < today(), prizes: WHEEL };
      const ads = {
        block: adBlock, reward: AD_REWARD, limit: AD_LIMIT,
        debug: !!env.ADMIN_ID && String(user.id) === String(env.ADMIN_ID).trim(),
        left: AD_LIMIT - (row.ad_day === today() ? row.ad_count : 0),
      };
      const tasks = [
        ...(adBlock ? [{ id: "adBonus", reward: AD_BONUS, goal: AD_LIMIT, have: Math.min(AD_LIMIT, row.ad_day === today() ? row.ad_count : 0), done: row.ad_bonus_day === today() }] : []),
        { id: "group", reward: GROUP_REWARD, have: 1, goal: 1, done: (row.done & GROUP_BIT) !== 0, url: "https://t.me/" + GROUP },
        ...Object.entries(TASKS).map(([id, t]) => ({
          id, reward: t.reward, goal: t.goal,
          have: Math.min(row[t.col], t.goal), done: (row.done & t.bit) !== 0,
        })),
      ];

      if (!botName) botName = (await (await tg(env, "getMe", {})).json()).result?.username;

      const invited = await env.DB.prepare(
        "SELECT COUNT(*) AS total, COALESCE(SUM(ref_paid), 0) AS success FROM users WHERE referrer = ?"
      ).bind(user.id).first();

      let top, rank, season;
      if (action === "top") {
        // ما نبعثوش الـID تاع اللاعبين
        top = (await env.DB.prepare(
          "SELECT name, photo, points - season_base AS score FROM users WHERE banned = 0 ORDER BY score DESC, id LIMIT 20"
        ).all()).results;
        const mine = (await env.DB.prepare("SELECT points - season_base AS score FROM users WHERE id = ?").bind(user.id).first()).score;
        rank = (await env.DB.prepare(
          "SELECT COUNT(*) + 1 AS r FROM users WHERE banned = 0 AND (points - season_base > ? OR (points - season_base = ? AND id < ?))"
        ).bind(mine, mine, user.id).first()).r;
        const winners = (await env.DB.prepare("SELECT value FROM settings WHERE key = 'winners'").first())?.value;
        season = {
          score: mine, prizes: PRIZES, winners: winners ? JSON.parse(winners) : [],
          left: SEASON_START + (seasonNow(now) + 1) * SEASON_LENGTH - now,
        };
      }

      return Response.json({
        maintenance, name: row.name, points: row.points, started: row.started, left,
        friends: row.friends, invited, season, tasks, ads, daily, wheel, spin, top, rank, notice, levelUp,
        level: row.lv,
        from: need(row.lv),
        to: row.lv < MAX_LEVEL ? need(row.lv + 1) : 0,
        nextReward: row.lv < MAX_LEVEL ? levelReward(row.lv + 1) : 0,
        link: botName ? `https://t.me/${botName}?start=ref_${user.id}` : "",
      });
    }

    // ملف التعريف اللي تقراه المحفظة (TON Connect)
    if (url.pathname === "/tonconnect-manifest.json")
      return Response.json(
        { url: APP_ORIGIN, name: "Wolf Boss", iconUrl: ICON },
        { headers: { "access-control-allow-origin": "*" } }
      );

    if (url.pathname === "/gold-rush") return new Response(GOLD_PAGE,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700&family=Montserrat:wght@400;500;600;700&display=swap">
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<style>
*{box-sizing:border-box}
body{margin:0;padding:12px 16px 90px;background:#0d1020;color:#fff;font-family:sans-serif;text-align:center}
.card{background:#1d2237;border:1px solid #d4af37;border-radius:16px;padding:10px;margin:8px 0}
.gold{color:#d4af37;font-weight:bold}
#points{font-size:32px}
.scene{display:block;width:100%;max-height:46vh;border-radius:16px}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){width:100%;padding:15px;font-size:18px;font-weight:bold;border:0;border-radius:14px;background:#d4af37;color:#111}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab):disabled{opacity:.45}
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
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){background:linear-gradient(180deg,#8e1d27,#4d0b12);color:#fff;border:1px solid #b3333d;box-shadow:0 8px 18px #000a}
nav{background:#07080c;border-top:1px solid #262a35}
nav button{background:none;border:0;box-shadow:none;color:#6f7585}
nav button.on{background:#14161f;color:#fff}
h3{color:#d9dde6;letter-spacing:1px}
/* الأزرار */
html[lang=ar] button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab),html[lang=ar] h3{letter-spacing:0!important;text-transform:none}
html[lang=ar] :is(p,h3,small,span,div,button,b){unicode-bidi:plaintext}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){position:relative;overflow:hidden;cursor:pointer;letter-spacing:.5px;-webkit-tap-highlight-color:transparent;transition:transform .12s,filter .12s}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab):active:not(:disabled){transform:scale(.96);filter:brightness(1.35)}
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
body,button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab),input{font-family:Alexandria,Montserrat,sans-serif;font-weight:400}
html[lang=ru] body,html[lang=ru] button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){font-family:Montserrat,sans-serif}
/* المحفظة */
#wallet{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:42px;padding:8px;margin:0 0 8px;font-size:14px;border-radius:8px;
  background:#0b0f18;border:1px solid #2d5078;box-shadow:0 0 14px #2d507844;color:#cfe0ff}
#wallet svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}
#wallet.linked{border-color:#2f7d55;color:#9be5bd}
/* الثيم الغامق */
body{background:#010102;color:#c9ced9}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(circle at 50% -10%,#1a060a,transparent 45%),repeating-linear-gradient(0deg,#ffffff05 0 1px,transparent 1px 32px),repeating-linear-gradient(90deg,#ffffff05 0 1px,transparent 1px 32px)}
.card{background:linear-gradient(160deg,#0c0d12f2,#050507f2);border:1px solid #ffffff0f;border-radius:18px;box-shadow:inset 0 1px 0 #ffffff0a,0 10px 24px #000}
.profile{border-color:#ffffff12;border-top-color:#6d111a;background:linear-gradient(145deg,#0d0e13,#040405 60%,#12040a)}
.avatar{border-radius:16px;background:linear-gradient(135deg,#3d5475,#08090c 50%,#8a1620);box-shadow:0 0 12px #6d111a55}
.avatar span,.avatar img{border-radius:14px}
.badge{border-radius:6px;border-color:#4d0d14;background:#140608;color:#d9646d;letter-spacing:1px}
.tool{background:#08090c;border-color:#ffffff14;border-radius:12px;color:#aab1bf}
.gold{color:#b99650;text-shadow:none}
small{color:#6f7686}
.bar{background:#ffffff0a;height:5px}
.bar i{background:linear-gradient(90deg,#3a060c,#a8222e)}
#home .scene{filter:drop-shadow(0 10px 22px #000)}
.chips{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 6px}
#status{margin:0;text-align:left}
.chip{flex:none;padding:3px 10px;border-radius:6px;border:1px solid #ffffff14;background:#08090c;color:#b99650;font-size:13px}
.cycle{flex:none;margin:0 0 8px}
.cycle i{width:0}
#wallet{background:#04060a;border-color:#1a2c44;box-shadow:none;color:#8fa9cc;border-radius:14px;min-height:40px}
#wallet.linked{border-color:#1c4a33;color:#6fbf95}
#btn,#share,#enter{border-radius:16px;background:linear-gradient(180deg,#6e0f19,#2c0408 60%,#170204);border:1px solid #8a1a24;
  box-shadow:inset 0 1px 0 #ffffff1f,0 8px 22px #3a060c88;color:#f0e6e8;letter-spacing:3px}
#btn:disabled{background:#06070a;border-color:#ffffff10;color:#7d8494;box-shadow:none}
.row button{border-radius:10px;background:linear-gradient(180deg,#5c0d15,#220306);border-color:#7a1721;box-shadow:none}
.row button.join{background:#06080d;border-color:#1d3350;color:#8fa9cc}
.actions{display:flex;gap:6px}
nav{margin:0 0 calc(8px + env(safe-area-inset-bottom));padding:6px;border:1px solid #ffffff0f;border-radius:22px;background:#07080bf5;box-shadow:0 -6px 20px #000}
nav button{border-radius:16px}
nav button.on{border-color:#4d0d14;background:#150508;box-shadow:none}
h3{letter-spacing:4px;color:#aab1bf}
#splash{background:radial-gradient(circle at 50% 35%,#16050a,#010102 65%)}
#toast{position:fixed;z-index:9;left:50%;top:12px;transform:translate(-50%,-160%);visibility:hidden;width:max-content;max-width:90%;padding:12px 18px;border-radius:14px;
  background:#0d0608;border:1px solid #8a1a24;box-shadow:0 10px 30px #000;color:#f0e6e8;transition:.35s}
#toast.on{transform:translate(-50%,0);visibility:visible}
/* خط موحد وتنسيق */
body{font-size:14px;line-height:1.5}
b,h1,h3,#name,#points,#btn,.cta,#enter,#share{font-weight:600}
h3{font-size:13px;letter-spacing:3px;text-transform:uppercase;margin:18px 0 8px}
small{font-size:11px;font-weight:400}
#btn,#share{font-size:15px;letter-spacing:2px}
.row button,.tool{font-size:12px;font-weight:500}
#status{font-size:13px}
nav button{font-size:11px;font-weight:500}
.head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;text-align:left;margin-bottom:10px}
.head b{font-size:15px}
.cta{min-height:46px;padding:10px;margin-top:10px;font-size:13px;letter-spacing:1px;border-radius:12px;background:linear-gradient(180deg,#6e0f19,#2c0408);border:1px solid #8a1a24;color:#f0e6e8}
.cta:disabled{opacity:1;background:#08090c;border-color:#ffffff10;color:#6f7686}
#week{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.day{display:flex;flex-direction:column;align-items:center;padding:7px 2px;border-radius:10px;background:#08090c;border:1px solid #ffffff10}
.day:last-child{grid-column:span 2;border-color:#4a3d1c}
.day b{font-size:15px;color:#b99650}
.day.done{background:#0b1a12;border-color:#1c4a33}
.day.done b{color:#6fbf95}
.day.next{border-color:#a8222e;background:#1a070a;box-shadow:0 0 12px #6d111a66}
.wheelBox{position:relative;width:min(68vw,240px);aspect-ratio:1;margin:6px auto 0}
#wheel{position:absolute;inset:0;border-radius:50%;border:5px solid #1b1d25;box-shadow:0 0 0 1px #8a1a24,0 10px 30px #000;
  background:conic-gradient(#4d0b13 0 45deg,#0d0f15 0 90deg,#4d0b13 0 135deg,#0d0f15 0 180deg,#4d0b13 0 225deg,#0d0f15 0 270deg,#4d0b13 0 315deg,#0d0f15 0);
  transition:transform 4s cubic-bezier(.12,.7,.1,1)}
#wheel span{position:absolute;inset:0;display:flex;justify-content:center;padding-top:9%;font-weight:700;font-size:16px;color:#e8d7a8}
.pointer{position:absolute;z-index:2;left:50%;top:-6px;margin-left:-10px;border:10px solid transparent;border-top:18px solid #e8d7a8;border-bottom:0}
.hub{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;background:#050609;border:2px solid #8a1a24;color:#e8d7a8}
/* شاشة الترحيب */
#splash{justify-content:space-between;gap:8px;padding:calc(20px + env(safe-area-inset-top)) 24px calc(20px + env(safe-area-inset-bottom))}
#art{flex:1;min-height:0;width:100%;max-height:52vh}
#art svg{max-height:100%}
#splash h1{margin:0;font-size:34px;font-weight:700;letter-spacing:6px}
#splash h1 em{font-style:normal;color:#c32b38}
#splash p{margin:0;font-size:13px;color:#8b92a3;letter-spacing:1px}
.features{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.features span{padding:5px 12px;font-size:11px;border-radius:20px;border:1px solid #ffffff14;background:#0a0b10;color:#c9ced9}
.foot{width:100%;max-width:300px;height:76px;display:grid;align-items:center;justify-items:center}
.foot>*{grid-area:1/1}
#loader,#enter{width:100%}
/* الإحالات */
.duo{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.duo .card{margin:4px 0}
.big{font-size:26px;font-weight:700}
/* المتصدرين */
.season{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:0;padding:7px;border-top-color:#8a1a24;background:radial-gradient(circle at 50% 0,#3a0d14,transparent 70%),linear-gradient(160deg,#17070a,#050507)}
.cup{position:absolute;left:14px;top:50%;margin-top:-15px;width:30px;height:30px;fill:none;stroke:#d9b45a;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px #d9b45a88)}
#timer{font-size:24px;font-weight:700;letter-spacing:2px;color:#f0e6e8;font-variant-numeric:tabular-nums}
.pic{position:relative;flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;overflow:hidden;font-size:15px;font-weight:700;color:#e6e8ee;background:linear-gradient(145deg,#2a3142,#12070a)}
.pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#podium{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;align-items:end;margin:30px 0 10px;padding:0 2px}
.spot{display:flex;flex-direction:column;align-items:center;min-width:0}
.face{position:relative;margin-bottom:12px}
.face .pic{width:62px;height:62px;font-size:24px;border:2px solid var(--c);box-shadow:0 0 18px -2px var(--c)}
.medal{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;font-size:11px;font-weight:700;background:#050609;border:2px solid currentColor}
.spot .who-name{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:#e6e8ee;margin-bottom:6px}
.step{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:14px 14px 4px 4px;border:1px solid #ffffff12;border-top:2px solid currentColor;background:linear-gradient(180deg,#171a22,#050507)}
.step b{font-size:17px;color:#f0f2f6}
.spot small.prize{color:#b99650}
.first{order:2;--c:#d9b45a;color:var(--c)}
.first .step{height:86px;background:linear-gradient(180deg,#2a2110,#060504)}
.first .face .pic{width:80px;height:80px;font-size:30px}
.first .face::before{content:"";position:absolute;left:50%;top:-20px;width:34px;height:18px;margin-left:-17px;background:#d9b45a;clip-path:polygon(0 100%,0 15%,25% 55%,50% 0,75% 55%,100% 15%,100% 100%)}
.second{order:1;--c:#aab6c8;color:var(--c)}
.second .step{height:68px}
.third{order:3;--c:#b87a4e;color:var(--c)}
.third .step{height:56px}
.line small{padding:1px 8px;border-radius:20px;color:#d9b45a;background:#d9b45a14}
.line small:empty{display:none}
.line{display:flex;align-items:center;gap:10px;text-align:left;padding:7px 12px;margin:5px 0;border-radius:14px;background:linear-gradient(90deg,#0e1016,#07080b);border:1px solid #ffffff0d}
.line .no{width:20px;text-align:center;color:#6f7686;font-weight:700}
.line .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.line b{min-width:34px;text-align:right}
.me{position:sticky;bottom:0;display:flex;justify-content:space-between;border-color:#8a1a24;background:#14060a}
/* مقاسات التيليفون */
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{padding:8px 10px 0}
.profile{padding:10px;margin-bottom:8px;border-radius:16px}
.who{gap:8px}
.avatar{width:44px;height:44px;border-radius:14px}
.avatar span,.avatar img{border-radius:12px}
.avatar span{line-height:40px;font-size:18px}
.avatar img{width:40px;height:40px}
#name{font-size:15px;line-height:1.3}
.badge{margin-top:2px;padding:0 8px;font-size:10px}
.score{flex:none;text-align:right;line-height:1.1}
.score #points{font-size:22px}
.score small{font-size:9px;letter-spacing:1px}
.tool{width:34px;min-width:34px;height:34px;padding:0;font-size:12px;font-weight:600}
.tool svg{width:18px;height:18px}
.profile>.bar{margin:9px 0 3px}
.meta{display:flex;justify-content:space-between;gap:8px}
#home .scene{border-radius:20px}
.chips{margin:6px 0 4px}
.cycle{margin-bottom:6px}
#wallet{min-height:40px;margin-bottom:6px}
#btn{min-height:54px;padding:12px}
nav{margin-bottom:calc(6px + env(safe-area-inset-bottom));padding:5px}
nav button{min-width:0;flex:1;padding:6px 0}
@media (max-height:600px){
  .meta{display:none}
  #wallet{min-height:34px;padding:5px}
  #btn{min-height:46px;padding:8px}
  nav button span{display:none}
}
/* قائمة اللغات */
#langMenu{position:fixed;z-index:8;top:62px;right:max(14px,calc(50% - 226px));display:flex;flex-direction:column;gap:4px;width:150px;padding:6px;border-radius:14px;background:#0b0c11;border:1px solid #ffffff1f;box-shadow:0 14px 34px #000}
#langMenu[hidden]{display:none}
#langMenu button{min-height:40px;padding:8px;font-size:13px;border-radius:10px;background:transparent;border:1px solid transparent;box-shadow:none;color:#c9ced9}
#langMenu button.on{background:#1a070a;border-color:#8a1a24;color:#fff}
/* شاشة الترحيب */
#splash{justify-content:center;gap:14px;padding:24px;background:radial-gradient(circle at 50% 38%,#1c060b,#010102 62%)}
.emblem{position:relative;width:min(62vw,36vh,260px);aspect-ratio:1}
#art{position:absolute;inset:9px;width:auto;height:auto;max-height:none;border-radius:50%;overflow:hidden;background:#030407}
#art svg{width:100%;height:100%;max-height:none}
.ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 25%,#8fb0d8 40%,transparent 50% 75%,#b3262f 90%,transparent);animation:spin 2.4s linear infinite;
  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px))}
@keyframes spin{to{transform:rotate(360deg)}}
#splash h1{margin:10px 0 0;font-size:32px;letter-spacing:8px;text-indent:8px;animation:rise .8s both}
.rule{width:120px;height:2px;background:linear-gradient(90deg,transparent,#b3262f,transparent)}
#splash p{font-size:12px;letter-spacing:3px;text-transform:uppercase;animation:rise .8s .25s both}
html[lang=ar] #splash p{letter-spacing:0}
@keyframes rise{from{opacity:0;transform:translateY(10px)}}
#loader{width:min(60vw,220px);margin-top:18px;visibility:visible}
/* الحركة */
.page.on{animation:enter .28s ease-out}
@keyframes enter{from{opacity:0;transform:translateY(8px)}}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab):not(:disabled):active{transform:scale(.97)}
.coin{position:fixed;z-index:9;width:16px;height:16px;margin:-8px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 35% 30%,#fff0c2,#d9b45a 50%,#7a5b1c);box-shadow:0 0 10px #d9b45a99}
.gain{position:fixed;z-index:9;left:0;right:0;top:55%;text-align:center;font-size:34px;color:#e8c878;text-shadow:0 0 18px #d9b45a88;pointer-events:none;animation:lift 1.3s ease-out forwards}
@keyframes lift{0%{opacity:0;transform:translateY(20px)}20%{opacity:1}100%{opacity:0;transform:translateY(-60px)}}
/* كي يكمل الحفر: الإطار والزر ينبضو */
#home.ripe .scene{animation:ripe 1.6s ease-in-out infinite}
@keyframes ripe{50%{box-shadow:0 0 12px #d9b45a88;border-color:#d9b45a}}
#home.ripe #btn{animation:beat 1.2s ease-in-out infinite}
@keyframes beat{50%{transform:scale(1.025);box-shadow:0 0 24px #b3262f99}}
/* وقت الحفر: خط التقدم يلمع */
.cycle i{position:relative;overflow:hidden}
#home.working .cycle i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,#ffffff99,transparent);animation:sweep 1.8s linear infinite}
@keyframes sweep{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
#home.working #btn{font-variant-numeric:tabular-nums;letter-spacing:4px}
@media (prefers-reduced-motion:reduce){.page.on,#home.ripe .scene,#home.ripe #btn,#home.working .cycle i::after{animation:none}}
/* ===== التصميم الثاني: بوستر سينمائي، وضوّين الرسم (أزرق وأحمر) هما الهوية ===== */
body{--ivory:#f1ece4;--red:#c21f2e;--blue:#8fb0d8;--panel:#0a0b0f;--rim:linear-gradient(90deg,var(--blue),#8fb0d800 38%,#c21f2e00 62%,var(--red));background:#000;color:var(--ivory);padding:0 12px}
body::before{display:none}
small{color:#7c828f}
.gold{color:var(--ivory)}
.card{background:var(--rim) top/100% 1px no-repeat,var(--panel);border:0;border-radius:14px;box-shadow:none}
/* الراس */
.profile{background:none;padding:10px 0 4px;margin:0 0 6px;border-radius:0}
.who{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto auto;align-items:center;column-gap:8px}
.avatar,.avatar span,.avatar img{border-radius:50%}
.avatar{width:38px;height:38px;padding:1.5px;background:linear-gradient(90deg,var(--blue),var(--red));box-shadow:none}
.avatar span{line-height:35px;font-size:15px}
.avatar img{inset:1.5px;width:35px;height:35px}
#name{font-size:14px}
.badge{padding:0;border:0;background:none;color:#8b919d;letter-spacing:0;font-size:11px}
.score #points{font-size:22px}
.tool{background:#ffffff0a;border:0;border-radius:50%;color:var(--ivory)}
.profile>.bar{height:2px;margin:10px 0 3px}
.bar{background:#ffffff14}
.bar i{background:linear-gradient(90deg,var(--blue),var(--red))}
/* في الرئيسية النقاط هي العنوان الكبير */
body[data-page=home] .score{grid-column:1/-1;grid-row:2;text-align:center;margin-top:6px}
body[data-page=home] .score #points{font-size:min(54px,8.4vh);line-height:1.05;font-weight:700;letter-spacing:1px}
body[data-page=home] .score small{letter-spacing:5px;text-indent:5px}
body[data-page=home] .who .tool#mute{grid-column:4}
body[data-page=home] .profile>.bar{width:46%;margin:6px auto 2px}
body[data-page=home] .meta{justify-content:center;gap:14px}
/* الرئيسية */
#home.on{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto auto;grid-template-areas:"art art" "chips chips" "cycle cycle" "wallet btn";column-gap:8px;margin:0 -12px;padding:0 12px 10px}
#home .scene{grid-area:art;width:calc(100% + 32px);max-width:none;height:100%;min-height:0;margin:0 -16px;border-radius:0;filter:none;
  -webkit-mask:linear-gradient(transparent,#000 4%,#000 88%,transparent);mask:linear-gradient(transparent,#000 4%,#000 88%,transparent)}
.chips{grid-area:chips;margin:-14px 0 6px;position:relative}
#status{font-size:13px;color:var(--ivory)}
.chip{background:none;border:0;padding:0;color:#8b919d;font-size:12px}
.cycle{grid-area:cycle;height:3px;margin:0 0 10px}
#wallet{grid-area:wallet;width:56px;min-height:56px;height:100%;margin:0;padding:0;border-radius:16px;background:var(--panel);border:1px solid #8fb0d855;color:var(--blue)}
#wallet span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#wallet svg{width:24px;height:24px}
#wallet.linked{border-color:#4fbf85;color:#7fd8a8}
#btn{grid-area:btn;min-height:56px;margin:0}
/* الأزرار */
#btn,#share,.cta{border-radius:16px;background:var(--ivory);border:0;box-shadow:none;color:#0a0a0c;font-weight:700}
.cta{border-radius:12px}
#btn:disabled,.cta:disabled{background:var(--panel);border:1px solid #ffffff14;color:#8b919d;box-shadow:none}
#btn:disabled{color:var(--ivory);font-size:20px}
#btn:not(:disabled)::after,#share::after{background:linear-gradient(100deg,transparent,#ffffffcc,transparent)}
#home.ripe #btn{background:linear-gradient(180deg,#f7dc93,#d9a93f);animation:beat 1.2s ease-in-out infinite}
@keyframes beat{50%{transform:scale(1.025);box-shadow:0 0 26px #d9b45a88}}
#home.ripe .scene{animation:none}
.row button{background:var(--ivory);border:0;color:#0a0a0c;font-weight:700;border-radius:20px}
.row button:disabled{background:#ffffff0d;color:#8b919d;opacity:1}
.row button.join{background:none;border:1px solid #8fb0d866;color:var(--blue)}
/* العناوين والبطاقات */
h3{text-align:left;font-size:21px;font-weight:700;letter-spacing:0;text-transform:none;color:var(--ivory);margin:14px 0 8px}
html[lang=ar] h3{text-align:left}
.day{background:#ffffff08;border-color:transparent}
.day.done{background:#10241a;border-color:transparent}
.day.next{background:#1c080b;border-color:var(--red);box-shadow:none}
.day b{color:var(--ivory)}
.line{background:none;border:0;border-bottom:1px solid #ffffff12;border-radius:0;margin:0;padding:9px 4px}
.line small{background:#ffffff0d}
.season{background:var(--rim) top/100% 1px no-repeat,var(--panel)}
.step,.first .step{border-width:2px 0 0;border-radius:10px 10px 0 0;background:linear-gradient(180deg,#ffffff12,#ffffff00)}
.me{background:var(--ivory);color:#0a0a0c}
.me .gold{color:#0a0a0c}
/* القائمة السفلية */
nav{margin:0 -12px;padding:0 8px env(safe-area-inset-bottom);gap:0;border:0;border-radius:0;box-shadow:none;background:var(--rim) top/100% 1px no-repeat,#050507}
nav button,nav button.on{position:relative;border:0;border-radius:0;background:none;box-shadow:none;padding:9px 0 8px}
nav button.on{color:var(--ivory)}
nav button.on svg{color:var(--ivory)}
nav button.on::before{content:"";position:absolute;top:0;left:50%;width:26px;height:3px;margin-left:-13px;border-radius:0 0 3px 3px;background:var(--red)}
@media (max-height:600px){
  body[data-page=home] .score #points{font-size:30px}
  body[data-page=home] .score small,body[data-page=home] .profile>.bar{display:none}
  #wallet,#btn{min-height:46px}
  #wallet{width:46px}
}
@media (prefers-reduced-motion:reduce){#home.ripe #btn{animation:none}}
/* التبديل */
#profile .head{align-items:center;margin-bottom:12px}
.soon{flex:none;padding:3px 10px;border-radius:20px;font-size:11px;color:#e8c878;border:1px solid #d9b45a66}
.box{text-align:left;padding:12px 16px 14px;border-radius:16px;background:var(--rim) top/100% 1px no-repeat,var(--panel)}
.amount{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px}
.amount bdi{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:30px;font-weight:700;color:var(--ivory)}
.token{flex:none;display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:30px;background:#ffffff0d;font-weight:600}
.token i{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;font-style:normal;font-size:11px;font-weight:700}
.token .wb{background:linear-gradient(135deg,#f7dc93,#b8862c);color:#1a1205}
.token .gram{padding:0;background:transparent;color:inherit;border-radius:0}.token .gram svg{display:block;width:28px;height:28px}
.arrow{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:38px;height:38px;margin:-12px auto;border-radius:50%;background:#000;border:1px solid #ffffff1f}
.arrow svg{width:18px;height:18px;fill:none;stroke:var(--ivory);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#profile .cta{width:100%;margin-top:14px;min-height:52px;text-transform:uppercase;letter-spacing:2px}
.note{margin:12px 4px;font-size:11px;color:#7c828f}
/* شريط الحفر: 8 خانات، خانة لكل ساعة */
.chips{justify-content:flex-start}
.chips .chip{margin-left:auto;padding:2px 10px;border-radius:20px;border:1px solid #ffffff1a}
#digPct{flex:none;font-size:15px;font-variant-numeric:tabular-nums;color:var(--ivory)}
.cycle{position:relative;height:14px;margin:0 0 12px;padding:2px;border-radius:8px;background:#0d0f14;box-shadow:inset 0 0 0 1px #ffffff1a}
.cycle i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#4a6f9e,#8fb0d8 30%,#c21f2e);box-shadow:0 0 12px #c21f2e66}
.cycle::after{content:"";position:absolute;inset:2px;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 calc(12.5% - 2px),#000 calc(12.5% - 2px) 12.5%);-webkit-mask:linear-gradient(90deg,#000 99%,transparent 99%);mask:linear-gradient(90deg,#000 99%,transparent 99%)}
#home.working .cycle i::before{content:"";position:absolute;z-index:1;top:0;bottom:0;right:0;width:4px;border-radius:4px;background:#fff;box-shadow:0 0 10px 3px #ffffffaa;animation:blink 1s ease-in-out infinite}
@keyframes blink{50%{opacity:.35}}
#home.ripe .cycle i{background:linear-gradient(90deg,#b8862c,#f7dc93);box-shadow:0 0 14px #d9b45a99}
#home.ripe #digPct{color:#f7dc93}
@media (max-height:600px){.cycle{height:10px;margin-bottom:8px}}
@media (prefers-reduced-motion:reduce){#home.working .cycle i::before{animation:none}}
/* الأصحاب */
.hero{text-align:center;padding:14px;background:var(--rim) top/100% 1px no-repeat,radial-gradient(circle at 50% 0,#d9b45a1f,transparent 70%),var(--panel)}
.hero span,.hero small{display:block}
.bonus{font-size:40px;line-height:1.1;font-weight:700;color:#f7dc93;margin-bottom:4px}
.steps{list-style:none;margin:10px 0;padding:0;text-align:left}
.steps li{position:relative;display:flex;align-items:center;gap:12px;padding:7px 4px;font-size:13px}
.steps i{position:relative;z-index:1;flex:none;display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;font-style:normal;font-weight:700;font-size:12px;background:#000;border:1px solid #8fb0d866;color:var(--blue)}
.steps li:last-child i{border-color:#d9b45a88;color:#f7dc93}
.steps li:not(:last-child)::after{content:"";position:absolute;left:16.5px;top:33px;bottom:-7px;width:1px;background:#ffffff1f}
.linkRow{display:flex;gap:8px;margin:10px 0}
.linkRow #link{flex:1;min-width:0;margin:0;display:flex;align-items:center;padding:0 12px;white-space:nowrap;overflow:hidden;border-radius:14px;background:var(--panel);border:1px dashed #ffffff2e;color:#aab1bf;font-size:12px;-webkit-mask:linear-gradient(90deg,#000 85%,transparent);mask:linear-gradient(90deg,#000 85%,transparent)}
#copy{flex:none;width:auto;min-height:46px;display:flex;align-items:center;gap:6px;padding:0 14px;border-radius:14px;background:var(--panel);border:1px solid #8fb0d866;box-shadow:none;color:var(--blue);font-size:12px;font-weight:600}
#copy svg,.taskIcon svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
/* المهام */
#taskList .row{padding:10px;gap:10px}
.taskIcon{flex:none;display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:12px;background:#8fb0d814;color:var(--blue)}
#taskList .grow{white-space:normal;font-size:13px;line-height:1.35}
#taskList .grow small{display:block;color:#d9b45a}
.mini{height:3px;margin-top:5px;border-radius:3px;background:#ffffff14;overflow:hidden}
.mini i{display:block;height:100%;background:linear-gradient(90deg,var(--blue),var(--red))}
#taskList .row button{min-width:62px;padding:8px 12px}
/* المحفظة في التبديل */
.purse{text-align:left;padding:12px 14px;margin:0 0 16px}
.purse .head{margin-bottom:6px}
.purse .cta{width:100%}
.gramLine{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0}
.gramLine bdi{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:32px;font-weight:700;font-variant-numeric:tabular-nums}
#balanceError{display:block;color:#d9646d}
#balanceError[hidden]{display:none}
.purseActions{display:flex;gap:8px;margin-top:8px}
.purseActions button{flex:1;min-height:38px;padding:8px;font-size:12px;border-radius:12px;background:#ffffff0d;border:0;box-shadow:none;color:var(--ivory)}
#profile h3{margin-top:4px}
/* سعر GRAM */
.price{display:flex;align-items:center;gap:12px;text-align:left;padding:12px 14px;margin:0 0 10px}
.price .grow{flex:1;min-width:0}
.price .grow small,.cost small{display:block;font-size:11px}
.coinG{flex:none;display:flex;align-items:center;justify-content:center;width:42px;height:42px;background:transparent;box-shadow:none}.coinG svg{display:block;width:100%;height:100%}
.cost{text-align:right}
.cost>bdi{font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}
.up{color:#7fd8a8}
.down{color:#d9646d}
#gramUsd{display:block;text-align:left;color:#9aa2b1;font-size:14px}
/* الزر العائم والنافذة */
#fab{position:fixed;z-index:6;right:max(12px,calc(50% - 228px));bottom:calc(76px + env(safe-area-inset-bottom));width:54px;min-width:0;height:54px;min-height:0;padding:0;border-radius:50%;display:none;align-items:center;justify-content:center;background:linear-gradient(145deg,#f7dc93,#c99a35);border:0;color:#1a1205;box-shadow:0 8px 22px #000,0 0 18px #d9b45a66}
body[data-page=home] #fab,body[data-page=tasks] #fab{display:flex}
body[data-page=home] #fab{bottom:calc(190px + env(safe-area-inset-bottom))}
@media (max-height:600px){body[data-page=home] #fab{bottom:calc(160px + env(safe-area-inset-bottom));width:46px;height:46px}}
#fab svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#dot{position:absolute;top:2px;right:2px;width:13px;height:13px;border-radius:50%;background:var(--red);border:2px solid #000}
#dot[hidden]{display:none}
#sheet{position:fixed;z-index:7;inset:0;display:flex;align-items:flex-end;justify-content:center;background:#000c}
#sheet[hidden]{display:none}
.panel{width:100%;max-width:480px;max-height:88%;overflow-y:auto;padding:0 12px calc(14px + env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:var(--rim) top/100% 1px no-repeat,#050507;animation:slide .28s ease-out}
@keyframes slide{from{transform:translateY(40px);opacity:0}}
.sheetHead{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:10px 0 6px;background:#050507}
.sheetHead h3{margin:0}
#closeSheet{width:36px;min-width:0;height:36px;min-height:0;padding:0;border-radius:50%;background:#ffffff0d;border:0;box-shadow:none;color:var(--ivory)}
#toast{z-index:12;pointer-events:none}
/* الإعلانات */
.ads{display:flex;align-items:center;gap:10px;padding:12px 10px;text-align:left}
.ads .grow{flex:1;min-width:0;font-size:13px}
.ads small{display:block;color:#d9b45a}
#adBtn{flex:none;width:auto;min-width:70px;min-height:38px;padding:8px 12px;border-radius:20px;font-size:12px;font-weight:700;background:var(--ivory);border:0;box-shadow:none;color:#0a0a0c}
#adBtn:disabled{background:#ffffff0d;color:#8b919d}
#tasks{padding-bottom:70px}
@media (prefers-reduced-motion:reduce){.panel{animation:none}}

/* Compact responsive mobile typography */
body{font-size:13px;line-height:1.45}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){font-size:13px;letter-spacing:0}
h3{font-size:17px;margin:12px 0 7px}
.card{padding:10px;margin:6px 0;border-radius:12px}
.profile{padding:8px 0 4px;margin:0 0 4px}
.who{column-gap:6px}
#name{font-size:13px}
.score #points{font-size:20px}
body[data-page=home] .score #points{font-size:clamp(30px,6vh,42px);letter-spacing:0}
body[data-page=home] .score small{letter-spacing:2px;text-indent:0}
#home.on{padding-bottom:8px;column-gap:6px}
#status{font-size:12px;min-width:0;overflow-wrap:anywhere}
.chips{margin:-6px 0 5px;gap:6px}
.chips .chip{font-size:11px;padding:2px 7px}
#digPct{font-size:13px}
.cycle{height:11px;margin-bottom:8px}
#wallet{width:48px;min-height:48px;border-radius:12px}
#btn,#share{min-height:48px;padding:10px;font-size:13px;letter-spacing:1px;border-radius:12px}
#btn:disabled{font-size:17px}
#home.working #btn{letter-spacing:2px}
nav button,nav button.on{padding:7px 0 6px;font-size:10px;min-height:44px}
nav svg{width:20px;height:20px}
.head b{font-size:14px}
.cta,#profile .cta{min-height:44px;font-size:12px;letter-spacing:.5px}
.big{font-size:22px}.bonus{font-size:32px}
#timer{font-size:20px;letter-spacing:1px}
.amount bdi,.gramLine bdi{font-size:25px}
.cost>bdi{font-size:17px}
#taskList .row{padding:8px;gap:8px}
#taskList .grow,.ads .grow,.steps li{font-size:12px}
#taskList .row button,#adBtn,#copy{min-height:44px}
#splash h1{font-size:27px;letter-spacing:5px}
#fab{width:46px;height:46px}
body[data-page=home] #fab{bottom:calc(160px + env(safe-area-inset-bottom))}
@media(max-width:360px){
 .who{column-gap:4px}
 .avatar{width:34px;height:34px}
 .avatar img{width:31px;height:31px}
 .avatar span{line-height:31px}
 .tool{width:32px;min-width:32px;height:32px}
 .chips .chip{padding:2px 5px}
}
@media(max-height:600px){
 body[data-page=home] .score #points{font-size:28px}
 #wallet,#btn{min-height:44px}
 #wallet{width:44px}
 body[data-page=home] #fab{bottom:calc(140px + env(safe-area-inset-bottom))}
}
/* WB balance polish */
.score{position:relative;min-width:0}
.score #points{color:#f4d58a;font-weight:750;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;text-shadow:0 2px 16px #d9b45a35}
body[data-page=home] .score #points{font-size:clamp(32px,6.5vh,46px);line-height:1.08}
.score .wb-unit{font-size:.45em;color:#c9a65c;vertical-align:middle;margin-inline-start:5px;letter-spacing:1px}
.score small{color:#b6a784}
.profile>.bar{height:6px;background:#ffffff12;box-shadow:inset 0 1px 3px #0008;overflow:hidden;border-radius:8px}
body[data-page=home] .profile>.bar{width:76%;margin:7px auto 3px}
.profile #fill{background:linear-gradient(90deg,#80602b,#d9b45a,#fff0bc);box-shadow:0 0 8px #d9b45a66;transition:width .85s cubic-bezier(.2,.8,.2,1)}
.profile .badge{color:#f4d58a;border-color:#d9b45a55}
.gain{font-variant-numeric:tabular-nums;letter-spacing:1px}
@media(max-height:600px){body[data-page=home] .score #points{font-size:28px}body[data-page=home] .profile>.bar{display:block;height:4px;margin:4px auto 2px}}
@media(prefers-reduced-motion:reduce){.profile #fill{transition:none}}
/* Tasks, podium and wheel */
.ads.adsDone{border-color:#427c5c;background:#102019}.ads.adsDone #adBtn{color:#83d5a5}
.taskSection{margin:14px 0 6px;font-size:12px;color:#d9b45a;letter-spacing:.5px;display:flex;align-items:center;gap:8px}
.taskSection::after{content:"";height:1px;background:#d9b45a33;flex:1}
#taskList .row.taskReady{border:1px solid #d9b45a88;background:linear-gradient(110deg,#292012,#111216)}
#taskList .taskReady .actions button:last-child{background:linear-gradient(135deg,#f7dc93,#b88a39);color:#171008}
#taskList .row.taskDone{border:1px solid #427c5c66;background:#102019}
#taskList .taskDone .taskIcon,#taskList .taskDone .actions button{color:#83d5a5}
.taskState{font-size:10px;margin-top:4px;color:#aab1bf}
.taskReady .taskState{color:#f4d58a}.taskDone .taskState{color:#83d5a5}
#podium{padding-top:14px;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#podium .spot{grid-row:1;order:0;align-self:end}
#podium .first{grid-column:2}#podium .second{grid-column:1}#podium .third{grid-column:3}
#podium .face::before{display:none}
.rankCrown{position:absolute;left:50%;top:-25px;transform:translateX(-50%);width:34px;height:24px;color:var(--c);filter:drop-shadow(0 2px 5px currentColor)}
.rankCrown svg{width:100%;height:100%;fill:currentColor}
#podium .step{border:1px solid var(--c);border-top:3px solid var(--c);border-radius:12px 12px 5px 5px;background:linear-gradient(160deg,#ffffff16,#090a0d);box-shadow:0 6px 12px #0006}
#podium .first .step{height:96px;background:linear-gradient(160deg,#473719,#100d08)}
#podium .second .step{height:74px}#podium .third .step{height:60px}
.wheelBox{margin:16px auto 12px;border-radius:50%;box-shadow:0 0 0 3px #725324,0 0 0 6px #d9b45a55,0 12px 30px #0009}
#wheel{border:5px solid #d9b45a;background:conic-gradient(#725324 0deg,#292014 44deg,#e6c777 45deg,#151820 46deg,#303541 89deg,#e6c777 90deg,#725324 91deg,#292014 134deg,#e6c777 135deg,#151820 136deg,#303541 179deg,#e6c777 180deg,#725324 181deg,#292014 224deg,#e6c777 225deg,#151820 226deg,#303541 269deg,#e6c777 270deg,#725324 271deg,#292014 314deg,#e6c777 315deg,#151820 316deg,#303541 359deg,#e6c777 360deg);transition:transform 4s cubic-bezier(.15,.65,.12,1)}
#wheel span{color:#fff0c5;text-shadow:0 2px 3px #000;font-variant-numeric:tabular-nums}
.wheelBox .hub{background:radial-gradient(circle at 35% 25%,#ffe5a0,#a67b30);color:#201607;border:3px solid #f3d38a;box-shadow:0 3px 10px #0009}
.wheelBox .pointer{border-top-color:#ffe2a0;filter:drop-shadow(0 2px 3px #000)}
.wheelBox.wheelWon{animation:wheelGlow .8s ease-out 2}
@keyframes wheelGlow{50%{box-shadow:0 0 0 5px #f7dc93,0 0 35px #d9b45a99}}
.wheelWinLabel{text-align:center;color:#f7dc93;font-weight:700;min-height:20px;margin:5px 0;font-size:16px}
@media(prefers-reduced-motion:reduce){#wheel{transition:none}.wheelBox.wheelWon{animation:none}}
/* Game hub and profile */
nav button[data-page=game],nav button[data-page=game].on{flex:1.25;align-self:center;min-height:50px;margin:3px 3px;padding:5px 2px;border-radius:13px;background:linear-gradient(145deg,#ffe5a0,#c69a48);color:#171109;box-shadow:0 2px 12px #d9b45a33;font-weight:800}
nav button[data-page=game] svg,nav button[data-page=game].on svg{color:#171109;width:24px;height:24px}
nav button[data-page=game].on::before{display:none}
nav button[data-page=game].on{outline:1px solid #fff0bc}
nav button[data-page=game] span{display:block;font-size:9px;white-space:nowrap}
.profileEntry{cursor:pointer}
.profileEntry:focus-visible{outline:2px solid #d9b45a}
.profileEntry::after{content:"";position:absolute;bottom:0;right:0;width:9px;height:9px;background:#d9b45a;border:2px solid #08090c;border-radius:50%}
.gameHero{padding:22px 12px;text-align:center;background:radial-gradient(ellipse at top,#48371c,#111216 72%);border:1px solid #d9b45a55}
.gameHero svg{width:54px;height:54px;fill:none;stroke:#e8ce91;stroke-width:1.5}
.gameHero h3{font-size:23px;color:#f4d58a;letter-spacing:2px}
.gameHero p{color:#b6b1a7}
.gamePlaceholder{display:flex;align-items:center;gap:12px;padding:16px;border:1px dashed #d9b45a44}
.gamePlaceholder svg{width:28px;height:28px;fill:none;stroke:#d9b45a;stroke-width:1.6;flex:none}
.gamePlaceholder .grow{min-width:0}
.profileIntro{display:flex;align-items:center;justify-content:space-between;gap:8px}
.profileIntro h3{margin:0}
.profileIntro button{width:auto;min-height:44px;padding:8px 12px}
.withdrawCard{margin-top:16px;border:1px solid #d9b45a44}
.withdrawCard p{color:#aab1bf}
/* Premium hub */
.gameBanner{text-align:center;border:1px solid #8c703e;border-radius:22px;padding:15px 12px 18px;background:radial-gradient(ellipse at top,#49371b,#17191e 57%,#0c0d11);box-shadow:0 8px 24px #0008}
.gameBanner>small{font-size:10px;letter-spacing:2px;color:#c6a96b}.gameBanner svg{display:block;width:155px;height:100px;margin:5px auto}.gameBanner h2{margin:0;color:#f4d58a;font-size:28px;letter-spacing:3px}.gameBanner p{margin:7px 0 12px;color:#b9b6ae;font-size:13px}.gameStatus{display:inline-block;border:1px solid #b58e464d;border-radius:20px;padding:6px 10px;color:#e4c77f;font-size:10px}
.hubHeading{display:flex;justify-content:space-between;align-items:center;margin:18px 2px 9px;font-size:13px}.hubHeading small{color:#a69b85;font-size:10px}.gameTiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.gameTile{min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:7px;border:1px solid #ffffff19;border-radius:14px;padding:12px 3px;background:linear-gradient(155deg,#30251a,#101116);color:#e7d7b4}.gameTile svg{width:40px;height:40px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.gameTile b{font-size:11px;overflow-wrap:anywhere}.gameTile small{font-size:9px;color:#a9a5a0}.gameTile:nth-child(2){background:linear-gradient(155deg,#18312c,#101116);color:#a8d6c4}.gameTile:nth-child(3){background:linear-gradient(155deg,#242b40,#101116);color:#b8c7e9}.hubFoot{text-align:center;font-size:11px;color:#9297a1;margin:12px 0}
.profileTop{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}.profileTop h3{margin:0}.profileTop button{width:auto;min-height:34px;padding:5px 12px;background:#ffffff0c;border:1px solid #ffffff19;box-shadow:none;color:#d9b45a}
.profileHero{border:1px solid #8c703e;border-radius:20px;padding:15px;background:radial-gradient(ellipse at top right,#42351e,#15171d 65%);box-shadow:0 8px 24px #0005}.profileIdentity{display:flex;align-items:center;gap:11px}.profilePortrait{position:relative;width:54px;height:54px;flex:none;border:2px solid #d9b45a;border-radius:50%;background:#111216;display:grid;place-items:center;font-size:24px;overflow:hidden}.profilePortrait img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.profileIdentityText{min-width:0;display:flex;flex-direction:column;gap:4px}.profileIdentityText b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}.profileIdentityText small{color:#e8ce91}.profileBalance{display:flex;flex-direction:column;margin:15px 0 10px;gap:3px}.profileBalance small{color:#b6b1a7}.profileBalance strong{font-size:32px;color:#f4d58a;line-height:1.1}.profileBalance strong span{font-size:13px}.profileTrack{height:5px;border-radius:5px;background:#ffffff16;overflow:hidden;margin-bottom:6px}.profileTrack i{display:block;height:100%;background:linear-gradient(90deg,#a77b32,#ffe7a4);transition:width .4s}#profileProgressText{font-size:10px;color:#b6b1a7}
.profileTabs{display:flex;gap:5px;background:#111216;border:1px solid #ffffff12;border-radius:13px;padding:4px;margin:12px 0}.profileTabs button{flex:1;min-width:0;min-height:40px;padding:5px 2px;font-size:11px;background:none;color:#aab1bf;border:0;box-shadow:none;border-radius:9px;overflow-wrap:anywhere}.profileTabs button.selected{background:linear-gradient(135deg,#f7dc93,#c29a4b);color:#181109;font-weight:700}#profile [hidden]{display:none!important}#profile .withdrawCard{margin-top:0;padding:16px}#profile .price,#profile .purse{border:1px solid #ffffff15}
#headerGram{display:none}
body[data-page=home] #headerGram{display:flex;grid-column:3;grid-row:1;align-items:center;justify-content:center;gap:3px;min-width:0;max-width:112px;height:32px;padding:0 6px;border:1px solid #8c7546;border-radius:8px;background:#141414;color:#fff;font-size:10px;white-space:nowrap}
#headerGramValue{overflow:hidden;text-overflow:ellipsis;min-width:0;font-weight:700}
#headerGram svg{width:12px;height:12px;flex:none}
body[data-page=home] #lang{grid-column:5;grid-row:1}
 .hubNew{position:relative;overflow:hidden;padding:22px 18px;border:1px solid #5c492b;border-radius:20px;background:radial-gradient(ellipse at 90% 0%,#45351f,transparent 65%),#14151a;text-align:left}.hubNew small{color:#c7a46a;font-size:10px;letter-spacing:2px}.hubNew h2{font-size:30px;letter-spacing:2px;margin:8px 0;color:#f5d99a}.hubNew p{color:#a9a8aa;margin:0 0 14px}.hubLive{font-size:10px;letter-spacing:1px;color:#b9d5bd}.hubLive i{display:inline-block;width:7px;height:7px;background:#6dc38a;border-radius:50%;margin-right:5px}.goldFeature{width:100%;display:block;text-align:left;overflow:hidden;padding:0;border:1px solid #9a733c;border-radius:20px;background:#151419;color:#f4e7cf;margin:8px 0 18px}.goldArt{height:124px;display:flex;justify-content:center;align-items:center;background:radial-gradient(ellipse,#6b4925 0%,#292018 45%,#141318 80%)}.goldArt svg{height:118px;width:180px}.goldCopy{padding:15px}.goldCopy>small{color:#d3a95e;font-size:10px;letter-spacing:1.5px}.goldCopy>strong{display:block;font-size:25px;letter-spacing:1px;margin:5px 0}.goldCopy>span{display:block;color:#aaa;font-size:12px}.goldMeta{display:flex;gap:8px;margin:12px 0}.goldMeta span{font-size:10px;color:#d9c49c;border:1px solid #4b4031;border-radius:6px;padding:5px 8px}.goldPlay{display:flex;justify-content:space-between;align-items:center;background:linear-gradient(110deg,#e7bf6e,#f9e4b2);color:#21180c;border-radius:10px;padding:12px 14px;font-size:13px}.goldPlay span{font-size:22px;line-height:14px} .hubPremium{padding:19px 17px;background:radial-gradient(ellipse at 100% 0%,#59401e,transparent 65%),linear-gradient(140deg,#1c1b20,#101115);border-radius:18px}.hubTopline{display:flex;align-items:center;justify-content:space-between}.hubPremium h2{font-size:34px;font-weight:900;letter-spacing:1px;margin:12px 0 3px}.hubPremium h2 span{color:#bd873b}.hubPremium p{font-size:12px;margin-bottom:15px}.hubStats{display:flex;gap:18px;border-top:1px solid #ffffff15;padding-top:12px}.hubStats span{font-size:9px;letter-spacing:1px;color:#a6a3a1}.hubStats b{font-size:17px;color:#f4d99e;margin-right:4px}.goldPremium{border-radius:18px;box-shadow:0 8px 24px #0005}.goldPremium .goldArt{height:155px;position:relative;overflow:hidden}.goldPremium .goldArt svg{width:100%;height:100%;object-fit:cover}.featureTag{position:absolute;left:12px;top:12px;background:#0b0b0dcc;color:#e9c988;font-size:9px;letter-spacing:1px;padding:6px 9px;border:1px solid #73552e;border-radius:6px}.goldPremium .goldCopy{padding:15px}.goldPremium .goldMeta{flex-wrap:wrap;gap:5px}.goldPremium .goldMeta span{font-size:9px;padding:5px 6px}.goldPremium .goldPlay{padding:14px}.goldPremium:active{transform:scale(.985)}#game .gameTile{opacity:.8;border-radius:12px}#game .hubHeading{margin-top:18px}#game .hubHeading small{font-size:9px;letter-spacing:.7px}#game .arcadeHero{text-align:center;padding:20px 0 17px;background:radial-gradient(ellipse at 50% 100%,#53161e66,transparent 70%)}#game .arcadeEmblem{color:#ffc66a;font-size:29px;text-shadow:0 0 16px #f90}#game .arcadeHero h2{font-size:clamp(28px,9vw,44px);font-weight:900;font-style:italic;letter-spacing:1px;margin:3px 0;color:#f3f1ef;text-shadow:0 2px #555,0 0 14px #b7192d}#game .arcadeHero p{font-size:10px;letter-spacing:2px;color:#c9a56a;margin:6px 0}#game .arcadeCards{display:grid;grid-template-columns:1.35fr 1fr;gap:9px;align-items:stretch}#game .arcadeGold{min-width:0;width:100%;margin:0;border:2px solid #e5ae42;border-radius:12px;background:#0b0908;box-shadow:0 0 14px #c88b343d;overflow:hidden;text-align:center}#game .arcadeGold .goldArt{height:auto;aspect-ratio:1;position:relative;overflow:hidden}#game .arcadeGold .goldArt svg,#game .arcadeGold .goldArt img{width:100%;height:100%;object-fit:cover}#game .arcadeGold .goldCopy{padding:9px 5px}#game .arcadeGold .goldCopy strong{font-size:clamp(16px,5vw,25px);color:#ffd77c;font-style:italic}#game .arcadeGold .goldCopy>span{font-size:10px}#game .arcadeGold .goldPlay{display:block;background:linear-gradient(#ffdc83,#bc7919);color:#120d05;border-radius:7px;padding:10px 3px;font-size:11px;margin-top:8px}#game .arcadeLocked{min-width:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;border:1px solid #65535a;border-radius:12px;background:radial-gradient(ellipse at 50% 25%,#45121b,#0a0c11 70%);text-align:center;box-shadow:inset 0 -2px #a32334}#game .arcadeLocked span{font-size:32px}#game .arcadeLocked b{font-size:12px;color:#ddd}#game .arcadeLocked small{font-size:8px;color:#9b9399}#game .arcadeMore{margin:14px 0 10px;padding:12px;border:1px solid #70333a;border-radius:10px;background:linear-gradient(120deg,#231116,#0e1118);display:grid;gap:4px}#game .arcadeMore b{color:#eee;font-size:15px}#game .arcadeMore small{color:#aaa;font-size:10px}/* Compact mobile layouts; preserve overflow as a fallback for accessibility. */ .page.on{padding-bottom:4px;overscroll-behavior:contain}#tasks{padding-bottom:70px}#game .arcadeHero{padding:5px 0 8px}#game .arcadeHero h2{font-size:clamp(24px,8vw,34px)}#game .arcadeEmblem{font-size:20px}#game .arcadeMore{margin:8px 0 6px;padding:8px}#game .gameTile{padding:7px 3px}#game .gameTile svg{width:24px;height:24px}#game .hubFoot{margin:4px 0;font-size:10px}#friends .card,#profile .card,#top .card{padding:10px;margin-block:6px}#friends .steps{margin:8px 0;padding:0}#friends .steps li{padding:4px 0;margin:0}#friends .bonus{font-size:32px}#friends #share{padding:10px}#profile .profileHero{padding:10px}#profile .profileTabs{margin:6px 0}#profile .cta{margin-top:8px;min-height:40px}#top .season{padding:8px}#top .cup{width:24px;height:24px}#top #timer{font-size:23px}#top #podium{margin:6px 0}#friends h3,#profile h3{margin:6px 0} .wbPager{display:flex;align-items:center;justify-content:center;gap:12px;margin:5px 0;font-size:11px}.wbPager button{width:auto!important;padding:5px 12px!important;font-size:12px!important;min-height:30px}.wbPager[hidden]{display:none!important}@media(max-height:650px){#game .arcadeGold .goldArt{aspect-ratio:1.25}#game .arcadeGold .goldCopy{padding:5px}#game .arcadeGold .goldPlay{padding:7px;margin-top:4px}#friends .bonus{font-size:26px}#profile .profileHero{padding:6px}#home #btn{min-height:44px}nav button{padding-block:5px}}#game .arcadeGold .goldArt img{display:block;width:100%;height:100%;object-fit:contain;background:#08090d}#game .arcadeGold .goldArt{aspect-ratio:1}#tasks h3{font-size:clamp(17px,5vw,20px)}#tasks .taskSection{font-size:13px}#tasks .card .grow b,#tasks #taskList .card b{font-size:clamp(12px,3.6vw,14px)}#tasks .card small{font-size:11px}#tasks .card button{font-size:12px} @media(max-width:350px){#tasks .card .grow b,#tasks #taskList .card b{font-size:12px}#tasks .card small{font-size:10px}}</style>
</head>
<body data-page="home">
<button id="fab" aria-label="Daily rewards"><svg viewBox="0 0 24 24"><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500C7 2 11 2 12 7C13 2 17 2 17 4.500C17 6 15 7 12 7"/></svg><i id="dot" hidden></i></button>
<div id="sheet" hidden>
  <div class="panel">
    <div class="sheetHead"><h3 data-t="gifts"></h3><button id="closeSheet" aria-label="Close">✕</button></div>
  <div class="card">
    <div class="head"><b data-t="checkin"></b><small id="streakText"></small></div>
    <div id="week"></div>
    <button id="checkBtn" class="cta"></button>
  </div>
  <div class="card">
    <div class="head"><b data-t="wheelTitle"></b><small data-t="wheelNote"></small></div>
    <div class="wheelBox"><i class="pointer"></i><div id="wheel"></div><span class="hub">WB</span></div><div id="wheelWinLabel" class="wheelWinLabel" aria-live="polite"></div>
    <button id="spinBtn" class="cta"></button>
  </div>
  </div>
</div>
<div id="toast" role="status"></div><div id="communityMaintenance" style="color:#e9b76a;font-size:11px;text-align:center"></div><div id="communityPanel" hidden style="position:fixed;inset:0;z-index:100;background:#08090d;padding:16px;overflow:auto;text-align:start"><div style="display:flex;gap:8px;align-items:center"><button id="communityClose" class="tool" aria-label="Close">×</button><button id="communityNotices" class="tool">Notifications</button><button id="communityActivity" class="tool">Live Activity</button></div><div id="communityContent" style="margin-top:16px"></div></div>
<div id="splash" role="status">
  <div class="emblem"><i class="ring"></i><div id="art"></div></div>
  <h1>WOLF <em>BOSS</em></h1>
  <div class="rule"></div>
  <p data-t="welcome"></p>
  <div id="loader"><div class="bar"><i id="loadFill"></i></div><small id="percent">0%</small></div>
</div>
<header class="card profile">
  <div class="who">
    <div class="avatar profileEntry" id="profileEntry" role="button" tabindex="0" aria-label="Profile"><span id="initial">🐺</span><img id="photo" alt="" referrerpolicy="no-referrer" hidden></div>
    <div class="info"><div id="name">...</div><span class="badge" id="level"></span></div>
    <div class="score"><div class="gold"><span id="points">0</span><span class="wb-unit">WB</span></div><small data-t="balance" hidden></small></div>
    <button id="headerGram" aria-label="Wallet balance"><svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#30A1F5" d="M32 3 59 22 48 59H16L5 22Z"/><path fill="#fff" d="M32 14 37.2 26.8 50 32 37.2 37.2 32 50 26.8 37.2 14 32 26.8 26.8Z"/></svg><bdi id="headerGramValue">—</bdi><span>GRAM</span></button>
    <button class="tool" id="mute" aria-label="Sound"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="waves" d="M16 9q2 3 0 6M19 6q4 6 0 12"/><path class="cross" d="M16 9l5 6M21 9l-5 6"/></svg></button>
    <button class="tool" id="lang" aria-label="Language">EN</button>
  </div>
  <div class="bar"><i id="fill"></i></div>
  <div class="meta"><small><span data-t="next"></span> <bdi id="step">0 / 500</bdi></small><small><span data-t="prize"></span> <bdi id="prize">+20</bdi></small></div>
</header>
<button id="communityBell" aria-label="Notifications" style="position:fixed;right:12px;bottom:84px;z-index:8;border:1px solid #6d2630;border-radius:20px;background:#141018;color:#fff;padding:8px 12px">🔔 <span id="communityCount"></span></button><div id="langMenu" hidden>
  <button data-lang="en">English</button>
  <button data-lang="ar">العربية</button>
  <button data-lang="ru">Русский</button>
</div>

<section class="page on" id="home">
  <svg class="scene" viewBox="0 0 300 340" role="img" aria-label="ذئب بكوستيم أسود ونظارات سوداء">
    <defs>
      <linearGradient id="shirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f1ea"/><stop offset=".45" stop-color="#b9bfcc"/><stop offset="1" stop-color="#3a4050"/></linearGradient><linearGradient id="silk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c92a39"/><stop offset=".5" stop-color="#7d0f1b"/><stop offset="1" stop-color="#2a0408"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2fa"/><stop offset=".4" stop-color="#6b7283"/><stop offset=".7" stop-color="#c9a35a"/><stop offset="1" stop-color="#3a3f4b"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset=".5" stop-color="#d9b45a"/><stop offset="1" stop-color="#7a5b1c"/></linearGradient><radialGradient id="moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c9d6ee" stop-opacity=".3"/><stop offset=".6" stop-color="#6f86ad" stop-opacity=".12"/><stop offset="1" stop-color="#6f86ad" stop-opacity="0"/></radialGradient><clipPath id="frame"><rect width="300" height="340" rx="18"/></clipPath>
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
      <circle cx="150" cy="118" r="132" fill="url(#moon)"/>
      <g class="breathe"><path d="M116 200L150 340L184 200Z" fill="url(#shirt)"/><path d="M0 340V300Q8 258 58 240L112 214L150 340Z" fill="url(#suit)"/><path d="M22 340Q26 296 52 262M58 248L104 230" fill="none" stroke="#2b303d" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 212L150 330L120 292L96 262L108 254L90 240Z" fill="url(#lapel)"/><path d="M90 240L108 254L96 262L120 292L150 330" fill="none" stroke="#4a5265" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 220L141 322" fill="none" stroke="#ffffff" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".18"/><g transform="translate(300 0) scale(-1 1)"><path d="M0 340V300Q8 258 58 240L112 214L150 340Z" fill="url(#suit)"/><path d="M22 340Q26 296 52 262M58 248L104 230" fill="none" stroke="#2b303d" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 212L150 330L120 292L96 262L108 254L90 240Z" fill="url(#lapel)"/><path d="M90 240L108 254L96 262L120 292L150 330" fill="none" stroke="#4a5265" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 220L141 322" fill="none" stroke="#ffffff" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".18"/></g><path d="M114 204L150 236L131 266L106 220Z" fill="url(#shirt)"/><path d="M150 236L131 266L106 220" fill="none" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/><g transform="translate(300 0) scale(-1 1)"><path d="M114 204L150 236L131 266L106 220Z" fill="url(#shirt)"/><path d="M150 236L131 266L106 220" fill="none" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/></g><path d="M139 233L161 233L156 251L144 251Z" fill="url(#silk)" stroke="#2a0408" stroke-width=".8"/><path d="M144 251L156 251L167 316L150 340L133 316Z" fill="url(#silk)" stroke="#2a0408" stroke-width=".8"/><path d="M147 253L141 314" fill="none" stroke="#ff8d96" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M143 238L157 238" fill="none" stroke="#ff8d96" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/><path d="M137 287L163 281V286L137 292Z" fill="url(#metal)"/><circle cx="101" cy="285" r="8" fill="#07080b" stroke="url(#gold)" stroke-width="1.6"/><path d="M96 288V281L99 284L101 280L103 284L106 281V288Z" fill="url(#gold)"/><path d="M205 272L214 257L219 265L227 255L229 266L238 260L235 276Z" fill="url(#silk)"/><path d="M214 257L219 265L227 255L229 266L238 260" fill="none" stroke="#ff8d96" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><path d="M203 275L237 276" fill="none" stroke="#4a5265" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M90 112L66 18L92 38L128 74Z" fill="url(#furDark)"/><path d="M90 92L76 42L110 76Z" fill="#07080b"/><path d="M90 86L80 52L88 66L90 58L97 72L101 68L106 78Z" fill="#3b4252"/><path d="M150 58L118 64L90 90L82 130L62 156L80 156L56 184L84 180L72 208L100 198L102 220L124 214L150 238Z" fill="url(#furDark)"/><path d="M150 62L126 78L112 112L132 122L150 116Z" fill="#2a2f3a"/><path d="M150 62L138 80L142 108L150 114Z" fill="#3a4150"/><path d="M118 66L94 90L88 116L112 112L126 78Z" fill="#171b23"/><path d="M126 78L112 112L96 112L104 92Z" fill="#313846"/><path d="M92 118L72 154L96 148L68 180L102 170L94 196L124 188L132 160L112 138Z" fill="#353b48"/><path d="M96 148L82 168L104 162L94 184L118 178L126 162L112 146Z" fill="#434a59"/><path d="M102 170L124 188L132 160L120 156Z" fill="#262b35"/><path d="M86 178L96 196L116 194L104 212L130 206L150 228V200L120 176Z" fill="#4a505e" opacity=".65"/><path d="M102 220L124 214L150 238L128 206Z" fill="#11141a"/><path d="M70 176L92 164M76 204L96 188M104 216L112 200M90 104L106 90M132 74L146 66" fill="none" stroke="#8c96ab" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M150 126L136 132L130 164L110 188L122 210L150 222Z" fill="url(#muzzle)"/><path d="M150 128L143 134L141 176L150 182Z" fill="#7d8596" opacity=".55"/><path d="M130 164L110 188L122 210L128 188L140 176Z" fill="#2f3542" opacity=".7"/><path d="M88 116L147 136L146 143L94 134Z" fill="#05060a"/><path d="M96 112L128 114L146 132Z" fill="#444b5a"/><path d="M97 112L145 131" fill="none" stroke="#8c96ab" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><g fill="#05060a" opacity=".8"><circle cx="129" cy="197" r="1.1"/><circle cx="123" cy="201" r="1.1"/><circle cx="132" cy="203" r="1.1"/></g><g transform="translate(300 0) scale(-1 1)"><path d="M90 112L66 18L92 38L128 74Z" fill="url(#furDark)"/><path d="M90 92L76 42L110 76Z" fill="#07080b"/><path d="M90 86L80 52L88 66L90 58L97 72L101 68L106 78Z" fill="#3b4252"/><path d="M150 58L118 64L90 90L82 130L62 156L80 156L56 184L84 180L72 208L100 198L102 220L124 214L150 238Z" fill="url(#furDark)"/><path d="M150 62L126 78L112 112L132 122L150 116Z" fill="#2a2f3a"/><path d="M150 62L138 80L142 108L150 114Z" fill="#3a4150"/><path d="M118 66L94 90L88 116L112 112L126 78Z" fill="#171b23"/><path d="M126 78L112 112L96 112L104 92Z" fill="#313846"/><path d="M92 118L72 154L96 148L68 180L102 170L94 196L124 188L132 160L112 138Z" fill="#353b48"/><path d="M96 148L82 168L104 162L94 184L118 178L126 162L112 146Z" fill="#434a59"/><path d="M102 170L124 188L132 160L120 156Z" fill="#262b35"/><path d="M86 178L96 196L116 194L104 212L130 206L150 228V200L120 176Z" fill="#4a505e" opacity=".65"/><path d="M102 220L124 214L150 238L128 206Z" fill="#11141a"/><path d="M70 176L92 164M76 204L96 188M104 216L112 200M90 104L106 90M132 74L146 66" fill="none" stroke="#8c96ab" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M150 126L136 132L130 164L110 188L122 210L150 222Z" fill="url(#muzzle)"/><path d="M150 128L143 134L141 176L150 182Z" fill="#7d8596" opacity=".55"/><path d="M130 164L110 188L122 210L128 188L140 176Z" fill="#2f3542" opacity=".7"/><path d="M88 116L147 136L146 143L94 134Z" fill="#05060a"/><path d="M96 112L128 114L146 132Z" fill="#444b5a"/><path d="M97 112L145 131" fill="none" stroke="#8c96ab" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><g fill="#05060a" opacity=".8"><circle cx="129" cy="197" r="1.1"/><circle cx="123" cy="201" r="1.1"/><circle cx="132" cy="203" r="1.1"/></g></g><path d="M137 189Q141 183 150 183Q159 183 163 189Q161 200 150 207Q139 200 137 189Z" fill="#030304" stroke="#394050" stroke-width=".8"/><ellipse cx="145" cy="188" rx="5.5" ry="2" fill="#c8d6ee" opacity=".55"/><path d="M141 195Q146 193 146 198Q142 199 141 195ZM159 195Q154 193 154 198Q158 199 159 195Z" fill="#000"/><path d="M150 207V214M124 218L136 214L150 215L168 213L181 204" fill="none" stroke="#020203" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M167 214L171 222L174 212Z" fill="#e9edf5"/><path d="M138 224Q150 229 163 223" fill="none" stroke="#7b8496" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/><path d="M91 133L145 141L140 159Q132 172 115 169Q98 165 93 149Z" fill="url(#lens)" stroke="url(#metal)" stroke-width="2.2" stroke-linejoin="round"/><path d="M92 136L77 129" fill="none" stroke="#4a5060" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(300 0) scale(-1 1)"><path d="M91 133L145 141L140 159Q132 172 115 169Q98 165 93 149Z" fill="url(#lens)" stroke="url(#metal)" stroke-width="2.2" stroke-linejoin="round"/><path d="M92 136L77 129" fill="none" stroke="#4a5060" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M97 149Q102 163 117 166Q108 156 107 142Z" fill="#8fb0d8" opacity=".38"/><path d="M203 149Q198 163 183 166Q192 156 193 142Z" fill="#d6343f" opacity=".42"/><path d="M103 139L117 141L104 156Z" fill="#dfe9ff" opacity=".2"/><path d="M121 142L113 152" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M93 133L143 140.5" fill="none" stroke="#f4f7ff" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><g transform="translate(300 0) scale(-1 1)"><path d="M103 139L117 141L104 156Z" fill="#dfe9ff" opacity=".2"/><path d="M121 142L113 152" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M93 133L143 140.5" fill="none" stroke="#f4f7ff" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/></g><path d="M144 143Q150 138 156 143" fill="none" stroke="url(#metal)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 20L92 38L126 72M90 112L66 20M90 91L82 130L62 156L80 156L56 184L84 180L72 208L100 198" fill="none" stroke="#8fb0d8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".16"/><path d="M66 20L92 38L126 72M90 112L66 20M90 91L82 130L62 156L80 156L56 184L84 180L72 208L100 198" fill="none" stroke="#8fb0d8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 241Q10 258 1 298M58 241L106 218M116 236L96 262L120 292" fill="none" stroke="#8fb0d8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M234 20L208 38L174 72M210 112L234 20M210 91L218 130L238 156L220 156L244 184L216 180L228 208L200 198" fill="none" stroke="#c82f3a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".16"/><path d="M234 20L208 38L174 72M210 112L234 20M210 91L218 130L238 156L220 156L244 184L216 180L228 208L200 198" fill="none" stroke="#c82f3a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M242 241Q290 258 299 298M242 241L194 218M184 236L204 262L180 292" fill="none" stroke="#c82f3a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g><rect width="300" height="340" fill="url(#shade)"/>
    </g>
    <rect x=".5" y=".5" width="299" height="339" rx="18" fill="none" stroke="#2c303b"/>
  </svg>
  <div class="chips"><p id="status">...</p><b id="digPct"></b><span class="chip"><bdi>+${REWARD} / ${WAIT / 3600}H</bdi></span></div>
  <div class="bar cycle"><i id="cycle"></i></div>
  <button id="wallet" aria-label="Wallet"><svg viewBox="0 0 24 24"><path d="M3 7h16v13H3zM3 7l13-3v3M15 13.500h4"/></svg><span id="walletText"></span></button>
  <button id="btn" disabled>...</button>
</section>

<section class="page" id="tasks">
  <h3 data-t="tasksTitle"></h3><h4 id="dailyTaskHeading" class="taskSection"></h4>
  <div class="card ads">
    <i class="taskIcon"><svg viewBox="0 0 24 24"><path d="M3 5h18v12H3zM10 8l5 3-5 3zM8 21h8"/></svg></i>
    <div class="grow"><b data-t="adTitle"></b><small id="adText"></small></div>
    <button id="adBtn" disabled></button>
  </div>
  <div id="taskList"></div>
</section>

<section class="page" id="game">
<div class="arcadeHero"><span class="arcadeEmblem">✦</span><h2>THE GAME</h2><p>PLAY · EARN · LEVEL UP</p></div><div class="arcadeCards"><button class="goldFeature arcadeGold" onclick="openGoldRush()"><div class="goldArt"><img src="https://raw.githubusercontent.com/dzxback-glitch/wolfboss/main/gold-wolf.png" alt="WolfBoss Gold Rush" decoding="async"><span class="featureTag">01 / GOLD RUSH</span></div><div class="goldCopy"><strong>GOLD RUSH</strong><span>Find gold. Earn WB.</span><b class="goldPlay">▶ PLAY NOW</b></div></button><div class="arcadeLocked"><span>🔒</span><b>COMING SOON</b><small>NEW CHALLENGE</small></div></div><div class="arcadeMore"><b>MORE GAMES</b><small>New games and events are coming soon!</small></div><div class="gameTiles"><div class="gameTile"><svg viewBox="0 0 64 64"><path d="M12 8l35 35-6 6L6 14V8zM52 8L17 43l6 6 35-35V8zM11 40l13 13M40 53l13-13"/></svg><b data-t="gameSlotOne"></b><small data-t="soon"></small></div><div class="gameTile"><svg viewBox="0 0 64 64"><path d="M8 24l12-14h24l12 14-24 31zM8 24h48M20 10l12 45 12-45"/></svg><b data-t="gameSlotTwo"></b><small data-t="soon"></small></div><div class="gameTile"><svg viewBox="0 0 64 64"><path d="M12 8h40v48H12zM19 15h26v21H19zM20 45h12M26 39v12M42 45h3"/></svg><b data-t="gameSlotThree"></b><small data-t="soon"></small></div></div><p class="hubFoot" data-t="gameNote"></p></section>
<section class="page" id="profile">
  <div class="profileTop"><h3 data-t="profileTitle"></h3><button id="profileBack" data-t="backHome"></button></div>
<div class="profileHero"><div class="profileIdentity"><div class="profilePortrait"><span id="profileInitial">🐺</span><img id="profilePhoto" alt="" referrerpolicy="no-referrer" hidden></div><div class="profileIdentityText"><b id="profileName">—</b><small id="profileLevel">—</small></div></div><div class="profileBalance"><small data-t="profilePoints"></small><strong><bdi id="profileWB">0</bdi> <span>WB</span></strong></div><div class="profileTrack"><i id="profileProgress"></i></div><small id="profileProgressText"></small></div>
<div class="profileTabs" role="group"><button class="selected" data-profile-tab="wallet" data-t="purse"></button><button data-profile-tab="swap" data-t="swap"></button><button data-profile-tab="withdraw" data-t="withdrawTitle"></button></div><div id="profileWalletPanel">
  <div class="card price">
    <span class="coinG"><svg viewBox="0 0 64 64" role="img" aria-label="GRAM"><path fill="#30A1F5" d="M32 3 59 22 48 59H16L5 22Z"/><path fill="#fff" d="M32 14 37.2 26.8 50 32 37.2 37.2 32 50 26.8 37.2 14 32 26.8 26.8Z"/></svg></span>
    <div class="grow"><b>GRAM</b><small data-t="priceLabel"></small></div>
    <div class="cost"><bdi id="gramPrice">...</bdi><small><bdi id="gramChange"></bdi></small></div>
  </div>
  <div class="card purse">
    <div class="head"><b data-t="purse"></b><small id="purseAddress"></small></div>
    <div id="purseOff">
      <small data-t="purseHint"></small>
      <button id="swapConnect" class="cta"></button>
    </div>
    <div id="purseOn" hidden>
      <small data-t="gramBalance"></small>
      <div class="gramLine"><bdi id="gramBalance">...</bdi><span class="token"><i class="gram"><svg viewBox="0 0 64 64" role="img" aria-label="GRAM"><path fill="#30A1F5" d="M32 3 59 22 48 59H16L5 22Z"/><path fill="#fff" d="M32 14 37.2 26.8 50 32 37.2 37.2 32 50 26.8 37.2 14 32 26.8 26.8Z"/></svg></i>GRAM</span></div>
      <bdi id="gramUsd"></bdi>
      <small id="balanceError" data-t="balanceFail" hidden></small>
      <div class="purseActions"><button id="refresh" data-t="refresh"></button><button id="unlink" data-t="unlink"></button></div>
    </div>
  </div>
</div><div id="profileSwapPanel" hidden><div class="head"><b data-t="swapTitle"></b><span class="soon" data-t="soon"></span></div>
  <div class="box">
    <small data-t="from"></small>
    <div class="amount"><bdi id="swapWB">0</bdi><span class="token"><i class="wb">WB</i>WB</span></div>
  </div>
  <div class="arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></div>
  <div class="box">
    <small data-t="to"></small>
    <div class="amount"><bdi>—</bdi><span class="token"><i class="gram"><svg viewBox="0 0 64 64" role="img" aria-label="GRAM"><path fill="#30A1F5" d="M32 3 59 22 48 59H16L5 22Z"/><path fill="#fff" d="M32 14 37.2 26.8 50 32 37.2 37.2 32 50 26.8 37.2 14 32 26.8 26.8Z"/></svg></i>GRAM</span></div>
  </div>
  <button class="cta" disabled data-t="soon"></button>
  <p class="note" data-t="swapNote"></p>
</div><div id="profileWithdrawPanel" hidden><div class="card withdrawCard"><div class="head"><b data-t="withdrawTitle"></b><span class="soon" data-t="soon"></span></div><p data-t="withdrawNote"></p><button class="cta" disabled data-t="soon"></button></div></div>
</section>

<section class="page" id="friends">
  <h3 data-t="inviteTitle"></h3>
  <div class="card hero">
    <div class="bonus">+${REF_REWARD}</div>
    <span data-t="inviteText"></span>
    <small data-t="inviteCap"></small>
  </div>
  <ol class="steps">
    <li><i>1</i><span data-t="step1"></span></li>
    <li><i>2</i><span data-t="step2"></span></li>
    <li><i>3</i><span data-t="step3"></span></li>
  </ol>
  <div class="duo">
    <div class="card"><small data-t="allRefs"></small><div class="big" id="allCount">0</div></div>
    <div class="card"><small data-t="goodRefs"></small><div class="big gold" id="count">0</div></div>
  </div>
  <div class="linkRow">
    <div id="link">...</div>
    <button id="copy"><svg viewBox="0 0 24 24"><path d="M9 9h11v11H9zM5 15H4V4h11v1"/></svg><span data-t="copy"></span></button>
  </div>
  <button id="share" data-t="share"></button>
</section>

<section class="page" id="top">
  <div class="card season">
    <svg class="cup" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v6a5 5 0 01-10 0zM7 6H3q0 5 4 5M17 6h4q0 5-4 5M12 15v5M8 21h8"/></svg>
    <small data-t="seasonEnds"></small>
    <div id="timer"><bdi>--</bdi></div>
    <small data-t="seasonNote"></small>
  </div>
  <div id="podium"></div>
  <div id="topList"></div>
  <div id="winners" class="card" hidden></div>
  <div class="card me"><span id="rank">...</span><b class="gold" id="myScore">0</b></div>
</section>

<nav>
  <button data-page="home" class="on"><svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/></svg><span data-t="home"></span></button>
  <button data-page="tasks"><svg viewBox="0 0 24 24"><path d="M9 4h6v3H9zM9 5H5v16h14V5h-4M8 13l3 3 5-6"/></svg><span data-t="tasks"></span></button>
  <button data-page="game"><svg viewBox="0 0 24 24"><path d="M7 6h10c3 0 4 2 5 6l1 4c0 3-2 4-4 2l-4-4H9l-4 4c-2 2-4 1-4-2l1-4c1-4 2-6 5-6zM5 10h6M8 7v6M16 9h1M19 12h1"/></svg><span data-t="game"></span></button>
  <button data-page="friends"><svg viewBox="0 0 24 24"><path d="M9 11a4 4 0 100-8 4 4 0 000 8zM2 21q1-7 7-7t7 7M17 4q4 3 0 7M19 14q3 2 3 7"/></svg><span data-t="friends"></span></button>
  <button data-page="top"><svg viewBox="0 0 24 24"><path d="M7 4h10v6a5 5 0 01-10 0zM7 6H3q0 5 4 5M17 6h4q0 5-4 5M12 15v5M8 21h8"/></svg><span data-t="top"></span></button>
</nav>
<script>
const app = window.Telegram.WebApp;
app.ready(); app.expand();
// اهتزاز خفيف
function buzz(kind) {
  try {
    const h = app.HapticFeedback;
    if (!h) return;
    if (kind === "tap") h.impactOccurred("light");
    else h.notificationOccurred(kind);
  } catch (e) {}
}
const $ = (id) => document.getElementById(id);
/* Paginate dynamic lists without changing their existing handlers or data. */
function installCompactPager(id,limit){
 const list=$(id);if(!list)return;
 const bar=document.createElement("div");bar.className="wbPager";bar.hidden=true;
 const prev=document.createElement("button"),next=document.createElement("button"),label=document.createElement("span");
 prev.type=next.type="button";prev.textContent="‹";next.textContent="›";prev.setAttribute("aria-label","Previous page");next.setAttribute("aria-label","Next page");bar.append(prev,label,next);list.after(bar);
 let page=0;
 function render(){const items=Array.from(list.children);const size=window.innerHeight<650?Math.max(2,limit-1):limit;const total=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,total-1);items.forEach((el,i)=>{el.style.display=i>=page*size&&i<(page+1)*size?"":"none"});bar.hidden=total<=1;label.textContent=(page+1)+" / "+total;prev.disabled=page===0;next.disabled=page>=total-1}
 prev.onclick=()=>{page=Math.max(0,page-1);render()};next.onclick=()=>{page++;render()};new MutationObserver(render).observe(list,{childList:true});window.addEventListener("resize",render);render();
}
installCompactPager("topList",4);

const ICONS = {
  adBonus: "M3 5h18v12H3zM10 8l5 3-5 3zM8 21h8",
  group: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21q1-7 7-7t7 7M17 4q4 3 0 7M19 14q3 2 3 7",
  mine5: "M14 4q5 0 7 6M14 4Q8 4 5 9M14 4l-1 4L4 20",
  friends3: "M10 11a4 4 0 100-8 4 4 0 000 8zM3 21q1-7 7-7 3 0 5 2M18 14v6M15 17h6",
  friends5: "M10 11a4 4 0 100-8 4 4 0 000 8zM3 21q1-7 7-7t7 7M18 14v6M15 17h6",
  friends10: "M10 11a4 4 0 100-8 4 4 0 000 8zM3 21q1-7 7-7t7 7M18 14v6M15 17h6",
};
let end = 0, mining = false, busy = false, link = "", data = null, failed = false;

const TEXT = {
  en: {
    welcome: "Welcome to the pack", f1: "Dig & earn WB", f2: "Daily rewards", f3: "Lucky wheel", checkin: "Daily check-in", streak: "Streak: ", day: "Day ", checkBtn: "Check in", checkDone: "Come back tomorrow", wheelTitle: "Lucky wheel", wheelNote: "1 free spin a day", spinBtn: "Spin", won: "You won ", prize: "Level reward", levelUp: "LEVEL UP! Level ", join: "Join", maxed: "Max level", notJoined: "Join the group first", checkFailed: "Could not check membership. Try later", connect: "Connect wallet", disconnect: "Disconnect wallet?", walletWait: "Wallet is loading, try again", enter: "Enter", level: "Level ", balance: "WB", next: "Next level", home: "Home", tasks: "Tasks", friends: "Friends", top: "Ranking",
    copy: "Copy", copied: "Link copied", copyFailed: "Could not copy the link", step1: "Send your link to a friend", step2: "Your friend finishes a first dig", step3: "You get ${REF_REWARD} WB", purse: "Your wallet", purseHint: "Connect wallet to see your GRAM balance. View only: nothing is signed or sent.", gramBalance: "Wallet balance", refresh: "Refresh", unlink: "Disconnect", balanceFail: "Could not load the balance. Try Refresh.",
    priceLabel: "Price in US dollars", gifts: "Daily rewards", adTitle: "Watch an ad", adSoon: "Ads are coming soon", watch: "Watch", adFail: "No ad right now, or it was not finished", swap: "Swap", swapTitle: "Swap WB to GRAM", soon: "Coming soon", from: "From", to: "To", swapNote: "Swap is not available yet. No rate or date has been set. WB are in-game units with no cash value.",
    tasksTitle: "MISSIONS", inviteTitle: "INVITE YOUR CREW", topTitle: "TOP PLAYERS",
    inviteText: "Each new friend who finishes a first dig gives you ${REF_REWARD} WB",
    inviteCap: "Limit: ${REF_MAX} friends", allRefs: "All referrals", goodRefs: "Successful", seasonEnds: "SEASON ENDS IN", seasonNote: "Top 10 win bonus WB", winnersTitle: "Last season: ", dayUnit: "d ", share: "Send invite",
    shareText: "Come play Wolf Boss with me 🐺", points: " WB", claim: "Claim", rank: "Your rank: ",
    start: "Start digging", collect: "Claim ${REWARD} WB", ready: "The boss is ready",
    digging: "The wolf is digging...", finished: "Digging complete!", error: "Something went wrong. Reopen the game from the bot",
    task: { adBonus: "Watch 10 ads daily", group: "Join our group", daily: "Daily reward", mine5: "Finish 5 digs", friends3: "Bring 3 active friends", friends5: "Bring 5 active friends", friends10: "Bring 10 active friends" },
  },
  ar: {
    welcome: "مرحبا بك في القطيع", f1: "احفر واجمع WB", f2: "مكافآت يومية", f3: "عجلة الحظ", checkin: "تسجيل الدخول اليومي", streak: "أيام متتالية: ", day: "اليوم ", checkBtn: "سجل دخولك", checkDone: "عد غدا", wheelTitle: "عجلة الحظ", wheelNote: "لفة مجانية كل يوم", spinBtn: "أدر العجلة", won: "ربحت ", prize: "جائزة المستوى", levelUp: "مستوى جديد! ", join: "انضم", maxed: "أعلى مستوى", notJoined: "انضم إلى المجموعة أولا", checkFailed: "تعذر التحقق من العضوية، حاول لاحقا", connect: "اربط محفظتك", disconnect: "هل تريد فصل المحفظة؟", walletWait: "المحفظة قيد التحميل، أعد المحاولة", enter: "ادخل", level: "المستوى ", balance: "WB", next: "المستوى التالي", home: "الرئيسية", tasks: "المهام", friends: "الأصحاب", top: "الترتيب",
    copy: "نسخ", copied: "تم نسخ الرابط", copyFailed: "تعذر نسخ الرابط", step1: "أرسل رابطك إلى صديق", step2: "صديقك يكمل أول حفر", step3: "تحصل على ${REF_REWARD} WB", purse: "محفظتك", purseHint: "اربط محفظتك لترى رصيدك من GRAM. للعرض فقط: لا توقيع ولا إرسال.", gramBalance: "رصيد المحفظة", refresh: "تحديث", unlink: "فصل", balanceFail: "تعذر تحميل الرصيد. اضغط تحديث.",
    priceLabel: "السعر بالدولار", gifts: "المكافآت اليومية", adTitle: "شاهد إعلانا", adSoon: "الإعلانات قريبا", watch: "شاهد", adFail: "لا يوجد إعلان الآن أو لم تكمله", swap: "التبديل", swapTitle: "تبديل WB إلى GRAM", soon: "قريبا", from: "من", to: "إلى", swapNote: "التبديل غير متاح حاليا، ولم يحدد أي سعر أو موعد. WB WB داخل اللعبة وليست لها قيمة مالية.",
    tasksTitle: "المهام", inviteTitle: "ادع أصدقاءك", topTitle: "أفضل اللاعبين",
    inviteText: "كل صديق جديد يكمل أول حفر يمنحك ${REF_REWARD} WB",
    inviteCap: "الحد الأقصى: ${REF_MAX} صديقا", allRefs: "كل الإحالات", goodRefs: "الإحالات الناجحة", seasonEnds: "ينتهي الموسم خلال", seasonNote: "أول 10 يربحون WBا إضافية", winnersTitle: "الموسم السابق: ", dayUnit: "ي ", share: "إرسال الدعوة",
    shareText: "تعال العب معي Wolf Boss 🐺", points: " WB", claim: "استلم", rank: "ترتيبك: ",
    start: "ابدأ الحفر", collect: "استلم ${REWARD} WB", ready: "الزعيم جاهز",
    digging: "الذئب يحفر...", finished: "اكتمل الحفر!", error: "حدث خطأ، أعد فتح اللعبة من البوت",
    task: { adBonus: "شاهد 10 إعلانات يوميا", group: "انضم إلى مجموعتنا", daily: "المكافأة اليومية", mine5: "أكمل الحفر 5 مرات", friends3: "ادع 3 أصدقاء نشطين", friends5: "ادع 5 أصدقاء نشطين", friends10: "ادع 10 أصدقاء نشطين" },
  },
  ru: {
    welcome: "Добро пожаловать в стаю", f1: "Копай и зарабатывай", f2: "Награды каждый день", f3: "Колесо удачи", checkin: "Ежедневный вход", streak: "Дней подряд: ", day: "День ", checkBtn: "Отметиться", checkDone: "Приходи завтра", wheelTitle: "Колесо удачи", wheelNote: "1 бесплатно в день", spinBtn: "Крутить", won: "Вы выиграли ", prize: "Бонус", levelUp: "НОВЫЙ УРОВЕНЬ! ", join: "Вступить", maxed: "Макс. уровень", notJoined: "Сначала вступите в группу", checkFailed: "Не удалось проверить. Попробуйте позже", connect: "Подключить кошелёк", disconnect: "Отключить кошелёк?", walletWait: "Кошелёк загружается, повторите", level: "Уровень ", balance: "WB", next: "До уровня", home: "Главная", tasks: "Задания", friends: "Друзья", top: "Рейтинг",
    copy: "Копировать", copied: "Ссылка скопирована", copyFailed: "Не удалось скопировать", step1: "Отправьте ссылку другу", step2: "Друг завершает первую добычу", step3: "Вы получаете ${REF_REWARD} WB", purse: "Ваш кошелёк", purseHint: "Подключите кошелёк, чтобы видеть баланс GRAM. Только просмотр: ничего не подписывается и не отправляется.", gramBalance: "Баланс кошелька", refresh: "Обновить", unlink: "Отключить", balanceFail: "Не удалось загрузить баланс. Нажмите «Обновить».",
    priceLabel: "Цена в долларах США", gifts: "Ежедневные награды", adTitle: "Смотреть рекламу", adSoon: "Реклама скоро появится", watch: "Смотреть", adFail: "Сейчас нет рекламы или она не досмотрена", swap: "Обмен", swapTitle: "Обмен WB на GRAM", soon: "Скоро", from: "Отдаёте", to: "Получаете", swapNote: "Обмен пока недоступен. Курс и дата не определены. WB — игровые единицы без денежной стоимости.",
    tasksTitle: "ЗАДАНИЯ", inviteTitle: "ПРИГЛАСИ ДРУЗЕЙ", topTitle: "ЛУЧШИЕ ИГРОКИ",
    inviteText: "За каждого нового друга, завершившего первую добычу, вы получите ${REF_REWARD} WB",
    inviteCap: "Лимит друзей: ${REF_MAX}", allRefs: "Все приглашённые", goodRefs: "Успешные", seasonEnds: "ДО КОНЦА СЕЗОНА", seasonNote: "Топ-10 получают бонусные WB", winnersTitle: "Прошлый сезон: ", dayUnit: "д ", share: "Пригласить",
    shareText: "Заходи играть со мной в Wolf Boss 🐺", points: " WB", claim: "Забрать", rank: "Ваше место: ",
    start: "Начать добычу", collect: "Забрать ${REWARD} WB", ready: "Босс готов",
    digging: "Волк копает...", finished: "Добыча завершена!", error: "Ошибка. Откройте игру из бота ещё раз",
    task: { adBonus: "Смотри 10 реклам в день", group: "Вступи в нашу группу", daily: "Ежедневная награда", mine5: "Заверши 5 добыч", friends3: "Пригласи 3 активных друзей", friends5: "Пригласи 5 активных друзей", friends10: "Пригласи 10 активных друзей" },
  },
};
// الحفظ في المتصفح (ممكن ما يخدمش في بعض الحالات)
const load = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let lang = ["ar", "ru"].includes(load("lang3")) ? load("lang3") : "en";
Object.assign(TEXT.en,{game:"THE GAME",gameIntro:"A new chapter for the pack",gameComing:"Games in development",gameNote:"New games will appear here when ready.",profileTitle:"Profile",backHome:"Home",withdrawTitle:"Withdraw",withdrawNote:"Withdrawals are not available yet."});
Object.assign(TEXT.ar,{game:"THE GAME",gameIntro:"فصل جديد للقطيع",gameComing:"ألعاب قيد التطوير",gameNote:"ستظهر الألعاب الجديدة هنا عند جاهزيتها.",profileTitle:"الملف الشخصي",backHome:"الرئيسية",withdrawTitle:"السحب",withdrawNote:"السحب غير متاح حاليا."});
Object.assign(TEXT.ru,{game:"THE GAME",gameIntro:"Новая глава для стаи",gameComing:"Игры в разработке",gameNote:"Новые игры появятся здесь, когда будут готовы.",profileTitle:"Профиль",backHome:"Главная",withdrawTitle:"Вывод",withdrawNote:"Вывод пока недоступен."});
Object.assign(TEXT.en,{gameLibrary:"Game library",gameAvailable:"available",gameSlotOne:"Arena",gameSlotTwo:"Adventure",gameSlotThree:"Arcade",profilePoints:"Your WB points"});
Object.assign(TEXT.ar,{gameLibrary:"مكتبة الألعاب",gameAvailable:"متاحة",gameSlotOne:"الساحة",gameSlotTwo:"المغامرة",gameSlotThree:"أركيد",profilePoints:"رصيد نقاط WB"});
Object.assign(TEXT.ru,{gameLibrary:"Библиотека игр",gameAvailable:"доступно",gameSlotOne:"Арена",gameSlotTwo:"Приключения",gameSlotThree:"Аркада",profilePoints:"Ваши очки WB"});
const T = () => TEXT[lang];

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = T()[e.dataset.t]; });
  $("lang").textContent = lang.toUpperCase();
  $("profileEntry").setAttribute("aria-label", T().profileTitle);
  document.querySelectorAll("#langMenu button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  drawWallet();
  $("level").textContent = T().level + "1";
  if (data) render(data);
  draw();
}

// ربط المحفظة: قراءة العنوان برك، بلا أي دفع
let ton = null, address = "";

// الرصيد يتقرا من الشبكة بالعنوان برك (قراءة، بلا أي توقيع ولا دفع)
let raw = "", mainnet = true, gram = null, askedAt = 0;

// من نانو إلى GRAM، بأربع أرقام بعد الفاصلة بلا تدوير للفوق
function toGram(nano) {
  const n = BigInt(nano), one = BigInt(1000000000);
  const part = (n % one).toString().padStart(9, "0").slice(0, 4);
  let end = part.length;
  while (end && part[end - 1] === "0") end--;
  return (n / one).toString() + (end ? "." + part.slice(0, end) : "");
}

async function fetchBalance(wallet) {
  try {
    const r = await (await fetch("https://toncenter.com/api/v2/getAddressBalance?address=" + encodeURIComponent(wallet))).json();
    if (r.ok) return toGram(r.result);
  } catch (e) {}
  // مصدر ثاني إذا الأول مشغول
  const r = await fetch("https://tonapi.io/v2/accounts/" + encodeURIComponent(wallet));
  if (!r.ok) throw 0;
  return toGram((await r.json()).balance);
}

// سعر GRAM بالدولار (للعرض برك، وما عندو حتى علاقة بنقاط WB)
let price = null, change = "", pricedAt = 0;
const dollars = (n) => "$" + n.toFixed(n > 0 && n < 10 ? 4 : 2);

async function loadPrice(force) {
  if (!force && Date.now() - pricedAt < 60000) return;
  pricedAt = Date.now();
  try {
    const r = await fetch("https://tonapi.io/v2/rates?tokens=ton&currencies=usd");
    if (!r.ok) throw 0;
    const rate = (await r.json()).rates.TON;
    if (!(rate.prices.USD > 0)) throw 0;
    price = rate.prices.USD;
    change = String((rate.diff_24h || {}).USD || "");
  } catch (e) {
    price = false;
    change = "";
    pricedAt = 0;
  }
  drawPrice();
}

function drawPrice() {
  $("gramPrice").textContent = price === null ? "..." : price === false ? "—" : dollars(price);
  $("gramChange").textContent = change ? change + " 24h" : "";
  const down = change.startsWith("-") || change.charCodeAt(0) === 8722;
  $("gramChange").className = down ? "down" : "up";
  const have = typeof gram === "string" && price;
  $("gramUsd").textContent = have ? "≈ $" + (Number(gram) * price).toFixed(2) : "";
}

async function loadBalance(force) {
  if (!raw || (!force && Date.now() - askedAt < 15000)) return;
  askedAt = Date.now();
  const wallet = raw;
  gram = null;
  drawPurse();
  let result;
  try {
    if (!mainnet) throw 0;
    result = await fetchBalance(wallet);
  } catch (e) {
    result = false;
    askedAt = 0;
  }
  if (wallet !== raw) return; // تبدلت المحفظة في الوسط
  gram = result;
  drawPurse();
}

function drawPurse() {
  $("purseOff").hidden = !!address;
  $("purseOn").hidden = !address;
  $("purseAddress").textContent = address ? address.slice(0, 6) + "..." + address.slice(-4) : "";
  $("swapConnect").textContent = T().connect;
  $("gramBalance").textContent = gram === null ? "..." : gram === false ? "—" : gram;
  $("headerGramValue").textContent = !address ? "—" : gram === null ? "..." : gram === false ? "—" : Number(gram).toFixed(2);
  $("headerGram").title = T().gramBalance + ": " + $("headerGramValue").textContent;
  $("balanceError").hidden = gram !== false;
  drawPrice();
}

function drawWallet() {
  drawPurse();
  $("walletText").textContent = address ? "✓ " + address.slice(0, 6) + "..." + address.slice(-4) : T().connect;
  $("wallet").classList.toggle("linked", !!address);
}

function loadWallet() {
  const script = document.createElement("script");
  script.src = "https://unpkg.com/@tonconnect/ui@6.2.1/dist/tonconnect-ui.min.js";
  script.onload = () => {
    ton = new window.TON_CONNECT_UI.TonConnectUI({ manifestUrl: "${APP_ORIGIN}/tonconnect-manifest.json" });
    ton.onStatusChange((w) => {
      const next = w ? w.account.address : "";
      if (next !== raw) { gram = null; askedAt = 0; }
      raw = next;
      mainnet = !w || !w.account.chain || w.account.chain === "-239";
      address = raw && window.TON_CONNECT_UI.toUserFriendlyAddress ? window.TON_CONNECT_UI.toUserFriendlyAddress(raw) : raw;
      drawWallet();
      loadBalance();
    });
  };
  script.onerror = () => script.remove();
  document.head.append(script);
}

async function walletClick() {
  if (!ton) {
    $("status").textContent = T().walletWait;
    toast(T().walletWait);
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
  await ton.openModal();
}

// الأصوات مصنوعة بالكود (بلا ملفات)
let ac = null, master = null, bus = null, noise = null, muted = load("muted") === "1";

// نوتة وحدة ناعمة: تطلع بسرعة وتطفى بالتدريج
function note(freq, t, length, volume, type, out, attack) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || "sine";
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + (attack || 0.012));
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(out || master);
  o.start(t);
  o.stop(t + length + 0.05);
}

// خشخشة خفيفة (للإيقاع)
function brush(t, length, volume, freq) {
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noise;
  f.type = "bandpass";
  f.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  n.connect(f).connect(g).connect(bus.music);
  n.start(t);
  n.stop(t + length + 0.05);
}

function setupSound() {
  master = ac.createGain();
  master.gain.value = 0.5; // قوة الصوت العامة
  master.connect(ac.destination);

  noise = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const music = ac.createGain(), echo = ac.createDelay(1), back = ac.createGain(), soft = ac.createBiquadFilter();
  music.gain.value = 0.55; // الموسيقى خافتة
  music.connect(master);
  // صدى خفيف يعطي إحساس الليل
  echo.delayTime.value = EIGHTH * 1.5;
  back.gain.value = 0.32;
  soft.type = "lowpass";
  soft.frequency.value = 1800;
  echo.connect(soft).connect(back).connect(echo);
  back.connect(music);
  bus = { music, echo };
}

// لحن ليلي هادئ أصلي: بيانو كهربائي، باص دافي، وإيقاع خفيف
const EIGHTH = 60 / 76 / 2;
const BARS = [
  { bass: 73.42, chord: [174.61, 220, 261.63, 329.63] },
  { bass: 58.27, chord: [146.83, 174.61, 220, 293.66] },
  { bass: 98, chord: [233.08, 293.66, 349.23, 440] },
  { bass: 55, chord: [138.59, 196, 220, 329.63] },
];
const MELODY = { 3: 587.33, 6: 523.25, 11: 440, 19: 698.46, 22: 659.25, 24: 587.33, 28: 523.25 };

function musicStep(n, t) {
  const s = n % 8, bar = BARS[Math.floor(n / 8) % 4];
  if (s === 0 || s === 5) {
    bar.chord.forEach((f, i) => {
      const at = t + i * 0.018, long = s === 0 ? EIGHTH * 5 : EIGHTH * 2.6;
      note(f, at, long, s === 0 ? 0.11 : 0.07, "sine", bus.music);
      note(f * 2, at, long * 0.5, 0.018, "triangle", bus.music);
    });
  }
  if (s === 0 || s === 3 || s === 6) {
    const f = s === 6 ? bar.bass * 1.5 : bar.bass;
    note(f, t, EIGHTH * 2.4, 0.3, "sine", bus.music, 0.03);
    note(f * 2, t, EIGHTH * 1.2, 0.06, "triangle", bus.music);
  }
  if (s === 0 || s === 4) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.14);
    g.gain.setValueAtTime(s === 0 ? 0.28 : 0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(bus.music);
    o.start(t);
    o.stop(t + 0.25);
  }
  if (s === 2 || s === 6) brush(t, 0.2, 0.09, 2400);
  brush(t, 0.035, s % 2 ? 0.035 : 0.018, 8000);
  const lead = MELODY[n % 32];
  if (lead) {
    note(lead, t, EIGHTH * 2.2, 0.07, "triangle", bus.music, 0.03);
    note(lead, t, EIGHTH * 2.2, 0.05, "sine", bus.echo, 0.03);
  }
}

function startAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || muted) return;
  if (ac) { ac.resume(); return; }
  ac = new Ctx();
  setupSound();
  let n = 0, next = ac.currentTime + 0.15;
  setInterval(() => {
    while (next < ac.currentTime + 0.3) {
      musicStep(n++, next);
      next += EIGHTH;
    }
  }, 50);
}

// نقرة ناعمة قصيرة
function clickSound() {
  if (!ac || muted) return;
  const t = ac.currentTime;
  note(1180, t, 0.05, 0.22, "sine", master, 0.003);
  note(590, t, 0.08, 0.16, "sine", master, 0.003);
}

// رنة العملات كي يزيدو النقاط
function rewardSound(delay) {
  if (!ac || muted) return;
  [880, 1108.73, 1318.51, 1760].forEach((f, i) => {
    const t = ac.currentTime + delay + i * 0.07;
    note(f, t, 0.45, 0.2, "sine", master, 0.005);
    note(f * 2.01, t, 0.18, 0.05, "sine", master, 0.003);
  });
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

let toastTimer;
function toast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("on"), 3200);
}

let angle = 0;
function openSheet(open) {
  $("sheet").hidden = !open;
}
$("fab").onclick = () => openSheet(true);
$("closeSheet").onclick = () => openSheet(false);
$("sheet").onclick = (e) => { if (e.target === $("sheet")) openSheet(false); };

let adBusy = false;
let adLoadPromise = null;
function loadAdAttempt() {
  if (typeof window.show_12429777 === "function") return Promise.resolve();
  return new Promise((done, fail) => {
    const script = document.createElement("script");
    script.src = "https://libtl.com/sdk.js";
    script.dataset.zone = "12429777";
    script.dataset.sdk = "show_12429777";
    script.async = true;
    let settled = false;
    let timer, poll;
    function finish(error) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearInterval(poll);
      script.onload = script.onerror = null;
      if (error) { script.remove(); fail(error); }
      else done();
    }
    function check() {
      if (typeof window.show_12429777 === "function") finish();
    }
    timer = setTimeout(() => finish(new Error("Ad SDK timeout")), 30000);
    poll = setInterval(check, 200);
    script.onload = check;
    script.onerror = () => finish(new Error("Ad SDK failed"));
    document.head.append(script);
    check();
  });
}
function loadAds() {
  if (typeof window.show_12429777 === "function") return Promise.resolve();
  if (!adLoadPromise) {
    adLoadPromise = loadAdAttempt().catch(async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return loadAdAttempt();
    }).finally(() => { adLoadPromise = null; });
  }
  return adLoadPromise;
}

function drawAds() {
  const a = data && data.ads;
  if (!a) return;
  const ready = !!a.block && a.left > 0;
  $("adText").textContent = !a.block ? T().adSoon : "+" + a.reward + T().points + " | " + (a.limit - a.left) + "/" + a.limit;
  $("adBtn").textContent = !a.block ? T().soon : adBusy ? "..." : a.left > 0 ? T().watch : "✓";
  $("adBtn").disabled = !ready || adBusy;
  $("adBtn").closest(".ads").classList.toggle("adsDone", !!a.block && a.left === 0);
}

async function watchAd() {
  if (adBusy || !data || !data.ads.block || data.ads.left <= 0) return;
  adBusy = true;
  drawAds();
  let stage = "SDK load";
  try {
    await loadAds();
    stage = "Start API";
    await call("adStart");
    if (failed) throw new Error("Ad start failed");
    if (ac) ac.suspend();
    stage = "Monetag show";
    await window.show_12429777();
    stage = "Reward API";
    const before = data.ads.left;
    await call("adDone");
    if (failed) throw new Error("Ad reward failed");
    if (data.ads.left >= before) throw new Error("Reward not credited (server eligibility or timing)");
  } catch (e) {
    toast(T().adFail);
    if (data && data.ads && data.ads.debug) {
      const raw = typeof e === "string" ? e : e && (e.message || e.code || e.name);
      const detail = String(raw || "No error details returned").replace(/https?:\\/\\/[^\\s]+/g, "[URL]").slice(0, 220);
      window.alert("Monetag diagnostic: " + stage + "\\n" + detail);
    }
  } finally {
    if (ac && !muted) ac.resume();
    adBusy = false;
    drawAds();
  }
}
$("adBtn").onclick = watchAd;

function turnWheel(spin) {
  // المؤشر الفوق: ندورو حتى توقف خانة الجائزة تحتو
  $("wheelWinLabel").textContent = "";
  $("wheel").parentElement.classList.remove("wheelWon");
  angle = Math.ceil(angle / 360) * 360 + 360 * 5 + (360 - (spin.index * 45 + 22.5));
  $("wheel").style.transform = "rotate(" + angle + "deg)";
  return new Promise((done) => setTimeout(() => {
    $("wheel").parentElement.classList.add("wheelWon");
    $("wheelWinLabel").textContent = T().won + spin.prize + T().points;
    done();
  }, still ? 0 : 4100));
}

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let shown = null, counting = 0, displayed = 0;
// العداد يطلع بالتدريج، وإذا زادو النقاط يطيرو عملات للعداد
function showPoints(value) {
  const previous = shown;
  if (previous === value) return;
  const from = displayed;
  shown = value;
  cancelAnimationFrame(counting);
  if (previous === null || value <= previous || still) {
    displayed = value;
    $("points").textContent = value;
    return;
  }
  buzz("success");
  rewardSound(0.75);
  if (typeof $("points").animate === "function") fly(value - previous);
  const began = performance.now();
  const step = (now) => {
    const k = Math.min(1, Math.max(0, (now - began - 250) / 850));
    displayed = Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3)));
    $("points").textContent = displayed;
    if (k < 1) counting = requestAnimationFrame(step);
  };
  counting = requestAnimationFrame(step);
}

function fly(gain) {
  const goal = $("points").getBoundingClientRect();
  const x = innerWidth / 2, y = innerHeight * 0.62;
  for (let i = 0; i < 9; i++) {
    const coin = el("i", "coin");
    coin.style.left = x + "px";
    coin.style.top = y + "px";
    document.body.append(coin);
    const spread = "translate(" + (i - 4) * 26 + "px," + (i % 3 - 2) * 30 + "px)";
    const end = "translate(" + (goal.left + goal.width / 2 - x) + "px," + (goal.top + goal.height / 2 - y) + "px) scale(.5)";
    coin.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: spread, opacity: 1, offset: 0.35 }, { transform: end, opacity: 0.8 }],
      { duration: 800, delay: i * 40, easing: "ease-in-out", fill: "backwards" }).onfinish = () => coin.remove();
  }
  const tag = el("b", "gain", "+" + gain);
  document.body.append(tag);
  setTimeout(() => tag.remove(), 1300);
  $("points").parentElement.animate([{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(1.12)", filter: "brightness(1.4)" }, { transform: "scale(1)", filter: "brightness(1)" }], { duration: 600, delay: 450, easing: "ease-out" });
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b && !b.disabled) buzz("tap");
}, true);

async function call(action) {
  busy = true; failed = false; draw();
  try {
    const r = await fetch("/api", { method: "POST", body: JSON.stringify({ initData: app.initData, action }) });
    if (r.status === 503) { busy=false; draw(); toast(communityText().maintenance); return; }
    if (!r.ok) throw 0;
    const d = await r.json();
    if (d.spin) await turnWheel(d.spin);
    render(d);
    if (d.spin) { toast(T().won + d.spin.prize + T().points); if (still) rewardSound(0); }
    else if (d.levelUp) toast(T().levelUp + d.levelUp.level + "  +" + d.levelUp.reward);
    else if (d.notice) toast(T()[d.notice]);
    busy = false; draw();
  } catch (e) {
    busy = false; draw();
    failed = true;
    $("status").textContent = T().error;
    buzz("error");
  }
}

// صورة اللاعب، وإذا ما عندوش (ولا ما تحملتش) نبينو أول حرف من اسمو
function avatar(u) {
  const box = el("span", "pic", Array.from(u.name || "?")[0].toUpperCase());
  if (u.photo) {
    const img = el("img");
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => img.remove();
    img.src = u.photo;
    box.append(img);
  }
  return box;
}

function render(d) {
  data = d;
  if (d.maintenance) $("communityMaintenance").textContent = communityText().maintenance + " · " + d.maintenance;
  else $("communityMaintenance").textContent = "";
  $("name").textContent = d.name;
  if ($("initial").textContent === "🐺" && d.name) $("initial").textContent = Array.from(d.name)[0];
  showPoints(d.points);
  $("swapWB").textContent = d.points;
  $("profileName").textContent = d.name;
  $("profileInitial").textContent = d.name ? Array.from(d.name)[0] : "🐺";
  $("profileLevel").textContent = T().level + d.level;
  $("profileWB").textContent = d.points;
  $("profileProgress").style.width = (d.to ? Math.max(0, Math.min(100, (d.points-d.from)*100/(d.to-d.from))) : 100) + "%";
  $("profileProgressText").textContent = d.to ? d.points + " / " + d.to : T().maxed;
  $("step").previousElementSibling.hidden = !d.to;
  $("level").textContent = T().level + d.level;
  $("step").textContent = d.to ? d.points + " / " + d.to : T().maxed;
  $("fill").style.width = (d.to ? Math.max(0, Math.min(100, (d.points - d.from) * 100 / (d.to - d.from))) : 100) + "%";
  $("prize").textContent = d.to ? "+" + d.nextReward : "✓";
  mining = d.started > 0;
  end = Date.now() + d.left * 1000;
  link = d.link;
  $("link").textContent = link;
  $("count").textContent = d.invited.success;
  $("allCount").textContent = d.invited.total;

  $("streakText").textContent = T().streak + d.daily.done;
  $("week").replaceChildren(...d.daily.rewards.map((p, i) => {
    const state = i < d.daily.done ? " done" : i === d.daily.done && !d.daily.claimed ? " next" : "";
    const cell = el("div", "day" + state);
    cell.append(el("small", "", T().day + (i + 1)), el("b", "", i < d.daily.done ? "✓" : "+" + p));
    return cell;
  }));
  $("checkBtn").textContent = d.daily.claimed ? T().checkDone : T().checkBtn;
  $("checkBtn").disabled = d.daily.claimed;
  if (!$("wheel").children.length) {
    $("wheel").append(...d.wheel.prizes.map((p, i) => {
      const slice = el("span", "", p);
      slice.style.transform = "rotate(" + (i * 45 + 22.5) + "deg)";
      return slice;
    }));
  }
  $("spinBtn").textContent = d.wheel.ready ? T().spinBtn : T().checkDone;
  $("spinBtn").disabled = !d.wheel.ready;
  $("dot").hidden = d.daily.claimed && !d.wheel.ready;
  drawAds();

  const labels = ({en:["Daily tasks","Permanent tasks","Ready to claim","Completed","In progress","Join to verify"],ar:["المهام اليومية","المهام الدائمة","جاهزة للاستلام","مكتملة","قيد الإنجاز","انضم للتحقق"],ru:["Ежедневные задания","Постоянные задания","Можно забрать","Выполнено","В процессе","Вступите для проверки"]})[lang];
  const taskRow = (t) => {
    const ready = !t.done && t.have >= t.goal && !t.url;
    const row = el("div", "card row " + (t.done ? "taskDone" : ready ? "taskReady" : ""));
    const icon = el("i", "taskIcon");
    icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + (ICONS[t.id] || ICONS.group) + '"/></svg>';
    const info = el("div", "grow");
    info.append(el("div", "", T().task[t.id]), el("small", "", "+" + t.reward + T().points + (t.goal > 1 ? " | " + t.have + "/" + t.goal : "")));
    const b = el("button", "", t.done ? "✓" : T().claim);
    b.disabled = t.done || t.have < t.goal;
    b.onclick = () => { b.disabled = true; call(t.id); };
    const actions = el("div", "actions");
    if (t.url && !t.done) {
      const j = el("button", "join", T().join);
      j.onclick = () => app.openTelegramLink(t.url);
      actions.append(j);
    }
    actions.append(b);
    if (t.goal > 1) {
      const track = el("div", "mini"), part = el("i", "");
      part.style.width = t.have * 100 / t.goal + "%";
      track.append(part);
      info.append(track);
    }
    info.append(el("div", "taskState", labels[t.done ? 3 : ready ? 2 : t.url ? 5 : 4]));
    row.append(icon, info, actions);
    return row;
  };
  const dailyTasks = d.tasks.filter(t => t.id === "adBonus");
  const permanentTasks = d.tasks.filter(t => t.id !== "adBonus");
  $("dailyTaskHeading").textContent = labels[0];
  $("taskList").replaceChildren(...dailyTasks.map(taskRow), el("h4", "taskSection", labels[1]), ...permanentTasks.map(taskRow));

  if (d.top) {
    seasonEnd = Date.now() + d.season.left * 1000;
    tick();
    $("rank").textContent = T().rank + d.rank;
    $("myScore").textContent = d.season.score;
    $("podium").replaceChildren(...d.top.slice(0, 3).map((u, i) => {
      const spot = el("div", "spot " + ["first", "second", "third"][i]);
      const face = el("div", "face");
      const crown = el("span", "rankCrown");
      crown.innerHTML = '<svg viewBox="0 0 36 24" aria-hidden="true"><path d="M2 4 10 12 18 1 26 12 34 4 30 20H6Z M6 22H30V24H6Z"/></svg>';
      face.append(crown, avatar(u), el("span", "medal", i + 1));
      const step = el("div", "step");
      step.append(el("b", "", u.score), el("small", "prize", "+" + d.season.prizes[i]));
      spot.append(face, el("span", "who-name", u.name), step);
      return spot;
    }));
    $("topList").replaceChildren(...d.top.slice(3).map((u, i) => {
      const line = el("div", "line");
      const prize = d.season.prizes[i + 3];
      line.append(el("span", "no", i + 4), avatar(u), el("span", "grow", u.name), el("small", "", prize ? "+" + prize : ""), el("b", "", u.score));
      return line;
    }));
    $("winners").hidden = !d.season.winners.length;
    $("winners").textContent = T().winnersTitle + d.season.winners.join(" · ");
  }
}

let seasonEnd = 0;
function tick() {
  if (!seasonEnd) return;
  const left = Math.max(0, Math.floor((seasonEnd - Date.now()) / 1000));
  const two = (n) => String(n).padStart(2, "0");
  $("timer").firstElementChild.textContent = Math.floor(left / 86400) + T().dayUnit + two(Math.floor(left / 3600) % 24) + ":" + two(Math.floor(left / 60) % 60) + ":" + two(left % 60);
}
setInterval(tick, 1000);

function draw() {
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  const t = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((n) => String(n).padStart(2, "0")).join(":");
  $("btn").disabled = busy || (mining && left > 0);
  $("home").classList.toggle("ripe", mining && left === 0);
  $("home").classList.toggle("working", mining && left > 0);
  const done = mining ? 100 - left * 100 / ${WAIT} : 0;
  $("cycle").style.width = done + "%";
  $("digPct").textContent = mining ? Math.floor(done) + "%" : "";
  $("btn").textContent = !mining ? T().start : left > 0 ? t : T().collect;
  if (!failed) $("status").textContent = !mining ? T().ready : left > 0 ? T().digging : T().finished;
}

function openPage(page) {
  document.querySelectorAll(".page, nav button").forEach((e) => e.classList.remove("on"));
  const tab = document.querySelector('nav button[data-page="' + page + '"]');
  if (tab) tab.classList.add("on");
  $(page).classList.add("on");
  document.body.dataset.page = page;
  if (page === "profile") { loadPrice(); loadBalance(); }
  call(page === "top" ? "top" : undefined);
}
document.querySelectorAll("nav button").forEach((b) => { b.onclick = () => openPage(b.dataset.page); });
$("profileEntry").onclick = () => openPage("profile");
$("profileEntry").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPage("profile"); } };
$("profileBack").onclick = () => openPage("home");
$("headerGram").onclick = () => { openPage("profile"); document.querySelector('[data-profile-tab="wallet"]').click(); };
setInterval(() => { if (raw && !document.hidden) loadBalance(); }, 60000);
document.querySelectorAll("[data-profile-tab]").forEach(b => { b.onclick = () => { const key = b.dataset.profileTab; document.querySelectorAll("[data-profile-tab]").forEach(t => t.classList.toggle("selected", t === b)); ["wallet","swap","withdraw"].forEach(k => { $("profile" + k[0].toUpperCase() + k.slice(1) + "Panel").hidden = k !== key; }); if (key === "wallet") { loadPrice(); loadBalance(); } }; });
async function copyLink() {
  if (!link) return;
  let ok = true;
  try {
    await navigator.clipboard.writeText(link);
  } catch (e) {
    // للتيليفونات القديمة
    const box = document.createElement("textarea");
    box.value = link;
    box.style.cssText = "position:fixed;opacity:0;user-select:text;-webkit-user-select:text";
    document.body.append(box);
    box.select();
    ok = document.execCommand("copy");
    box.remove();
  }
  buzz(ok ? "success" : "error");
  toast(ok ? T().copied : T().copyFailed);
}
$("copy").onclick = copyLink;
$("swapConnect").onclick = () => $("wallet").click();
$("unlink").onclick = () => $("wallet").click();
$("refresh").onclick = () => { loadPrice(true); loadBalance(true); };
$("share").onclick = () => {
  if (link) app.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(T().shareText));
};
$("btn").onclick = () => call("mine");
$("checkBtn").onclick = () => { $("checkBtn").disabled = true; call("daily"); };
$("spinBtn").onclick = () => { $("spinBtn").disabled = true; call("spin"); };
$("lang").onclick = () => { $("langMenu").hidden = !$("langMenu").hidden; };
document.querySelectorAll("#langMenu button").forEach((b) => {
  b.onclick = () => {
    lang = b.dataset.lang;
    save("lang3", lang);
    $("langMenu").hidden = true;
    applyLang();
  };
});
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#langMenu, #lang")) $("langMenu").hidden = true;
});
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
  $("profilePhoto").onload = () => { $("profilePhoto").hidden = false; };
  $("profilePhoto").src = photo;
}
function communityText(){return ({en:{notices:"Notifications",activity:"Live Activity",maintenance:"Maintenance in progress",empty:"Nothing yet",mining:"Mining reward",level:"Level reached",read:"Mark all read"},ar:{notices:"الإشعارات",activity:"النشاط المباشر",maintenance:"صيانة جارية",empty:"لا يوجد نشاط بعد",mining:"مكافأة التعدين",level:"بلوغ المستوى",read:"قراءة الكل"},ru:{notices:"Уведомления",activity:"Активность",maintenance:"Технические работы",empty:"Пока пусто",mining:"Награда за добычу",level:"Новый уровень",read:"Прочитать всё"}})[lang] || {};}
let communityTab="notices",communityBusy=false;
async function communityLoad(action="community"){if(communityBusy)return;communityBusy=true;try{const r=await fetch("/api",{method:"POST",body:JSON.stringify({initData:app.initData,action})});if(!r.ok)throw Error();const d=await r.json(),tr=communityText();$("communityCount").textContent=d.notices.filter(n=>!n.seen).length||"";$("communityMaintenance").textContent=d.maintenance?tr.maintenance+" · "+d.maintenance:"";$("communityNotices").textContent=tr.notices;$("communityActivity").textContent=tr.activity;const root=$("communityContent");root.replaceChildren();if(d.maintenance)root.append(el("p","card",tr.maintenance+" · "+d.maintenance));if(communityTab==="notices"){if(d.news)root.append(el("p","card",d.news));const b=el("button","tool",tr.read);b.onclick=()=>communityLoad("noticeRead");root.append(b);}const rows=communityTab==="notices"?d.notices:d.activity;for(const n of rows){const item=el("div","card");item.append(el("b","", (tr[n.kind]||n.kind)+" "+(n.message||n.amount)),el("p","",new Date(n.created*1000).toLocaleString()));root.append(item);}if(!rows.length)root.append(el("p","",tr.empty));}catch(e){if(!$("communityPanel").hidden)$("communityContent").textContent=T().error;}finally{communityBusy=false;}}
$("communityBell").onclick=()=>{$("communityPanel").hidden=false;communityTab="notices";communityLoad();};$("communityClose").onclick=()=>{$("communityPanel").hidden=true;};$("communityNotices").onclick=()=>{communityTab="notices";communityLoad();};$("communityActivity").onclick=()=>{communityTab="activity";communityLoad();};setInterval(()=>{if(!document.hidden)communityLoad();},60000);communityLoad();
applyLang();
if (app.disableVerticalSwipes) app.disableVerticalSwipes();
if (app.setHeaderColor) app.setHeaderColor("#050609");

// شاشة التحميل: تكمل كي توصل بيانات اللاعب
$("art").append(document.querySelector("#home .scene").cloneNode(true));
// في الرئيسية الرسم يعمر العرض كامل، من الفوق باش الأذنين دايما يبانو
document.querySelector("#home .scene").setAttribute("preserveAspectRatio", "xMidYMin slice");
// النسخة اللي في الدائرة تعمرها كامل (بلا حواف كحلة)، الرسم نفسو ما يتبدلش
$("art").firstElementChild.setAttribute("preserveAspectRatio", "xMidYMid slice");
const SPLASH_MS = 3000;
const opened = Date.now();
let arrived = false;
const loading = setInterval(() => {
  const passed = Date.now() - opened;
  const loaded = Math.min(arrived ? 100 : 95, Math.floor(passed * 100 / SPLASH_MS));
  $("loadFill").style.width = loaded + "%";
  $("percent").textContent = loaded + "%";
  // ندخلو بعد 3 ثواني (وإذا الشبكة ثقيلة ما نستناوش أكثر من 8)
  if (loaded === 100 || passed > 8000) {
    clearInterval(loading);
    $("splash").classList.add("hide");
    setTimeout(() => $("splash").remove(), 700);
  }
}, 50);
call().finally(() => { arrived = true; });
$("wallet").onclick = walletClick;
loadWallet();
setInterval(() => { if (!busy) draw(); }, 1000);

window.openGoldRush=function(){
 if(document.getElementById('goldOverlay'))return;
 const overlay=document.createElement('div');overlay.id='goldOverlay';overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#050608;display:flex;flex-direction:column;height:100dvh;max-height:100%;overflow:hidden;';
 const close=document.createElement('button');close.textContent='‹ THE GAME';close.style.cssText='flex:none;padding:8px 12px;background:#111;color:#e9c77a;border:0;text-align:left;font-weight:bold';
 const frame=document.createElement('iframe');frame.title='Gold Rush';frame.style.cssText='flex:1;min-height:0;width:100%;border:0;display:block';frame.src='/gold-rush';
 const previous=document.body.style.overflow;document.body.style.overflow='hidden';
 let reward=false;const listener=e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='goldRushReward')reward=true};
 window.addEventListener('message',listener);close.onclick=()=>{window.removeEventListener('message',listener);overlay.remove();document.body.style.overflow=previous;if(reward)location.reload()};
 overlay.append(close,frame);document.body.append(overlay);
};
</script>
</body>
</html>`;
