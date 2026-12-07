import { APP_ORIGIN, WAIT, REWARD, REF_REWARD, REF_MAX } from "./config.js";
import { PAGE } from "./page.js";
import { installSecurity, allowRequest, payReferrerAtomic, preAuthLimit } from "./security.js";
// Wolf Boss - المرحلة 2 (Cloudflare Worker + D1)
// المطلوب: Secret اسمو BOT_TOKEN و D1 binding اسمو DB

import { handleAdmin, runCron, setSetting } from "./admin.js";
import { goldRush } from "./gold-rush.js";
import { GOLD_PAGE } from "./gold-rush-page.js";

const WEEK = [5, 10, 15, 20, 25, 30, 50]; // جوائز تسجيل الدخول (7 أيام متتالية)
const WHEEL = [5, 10, 15, 20, 5, 30, 10, 50]; // عجلة الحظ: مجانية مرة في اليوم
// المهام اللي تتقبض مرة وحدة (col = العداد المطلوب)
const TASKS = {
  mine5: { bit: 1, col: "cycles", goal: 5, reward: 30 },
  friends3: { bit: 2, col: "friends", goal: 3, reward: 50 },
  friends5: { bit: 8, col: "friends", goal: 5, reward: 80 },
  friends10: { bit: 16, col: "friends", goal: 10, reward: 150 },
};
const ICON = "https://raw.githubusercontent.com/dzxback-glitch/wolfboss/main/icon.png?v=4";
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
  if (!hash || !/^[a-f0-9]{64}$/.test(hash) || new Set(p.keys()).size !== [...p.keys()].length) return null;
  p.delete("hash");
  const text = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const secret = await hmac(enc.encode("WebAppData"), token);
  const expected = hex(await hmac(secret, text));
  let mismatch = 0;
  for (let i = 0; i < 64; i++) mismatch |= expected.charCodeAt(i) ^ hash.charCodeAt(i);
  if (mismatch) return null;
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
async function payReferrer(env,id){ return payReferrerAtomic(env,id,REF_REWARD,REF_MAX); }

const BANNER = "https://raw.githubusercontent.com/dzxback-glitch/wolfboss/main/banner.png?v=4";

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
  await installSecurity(env);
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
      .then(async () => {const m=(await env.DB.prepare("SELECT value FROM settings WHERE key='maintenance'").first())?.value||"";if(!m.split(",").includes("all")) await rollSeason(env,Math.floor(Date.now()/1000));})
      .then(async () => {
        await env.DB.prepare("DELETE FROM api_rate WHERE bucket < ?").bind(Math.floor(Date.now()/60000)-10).run();
        await runCron(env, tg, WAIT, REWARD);
      }));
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

    if (url.pathname === "/api" && req.method === "POST") {
      const size=Number(req.headers.get("content-length")||0); if(size>20000) return new Response("too large",{status:413});
      if (!preAuthLimit(req)) return new Response("rate limit",{status:429,headers:{"Retry-After":"60"}});
    }
    if (url.pathname === "/hook" && req.headers.get("X-Telegram-Bot-Api-Secret-Token") === hookSecret) await ensureSchema(env);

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
      try { const raw=await req.text(); if(raw.length>20000)return new Response("too large",{status:413}); body=JSON.parse(raw); } catch { return new Response("invalid request", { status: 400 }); }
      if (!body || typeof body.initData !== "string" || body.initData.length > 16384 || (body.action !== undefined && typeof body.action !== "string"))
        return new Response("invalid request", { status: 400 });
      const { initData, action } = body;
      if (action !== undefined && action.length > 64) return new Response("invalid action", { status: 400 });
      const user = await getUser(initData, env.BOT_TOKEN);
      if (!user) return new Response("unauthorized", { status: 401 });
      await ensureSchema(env);
      const now = Math.floor(Date.now() / 1000);
      if (!(await allowRequest(env,user.id,now,action))) return Response.json({error:"rate_limit"},{status:429,headers:{"Retry-After":"60"}});
      const settings = Object.fromEntries((await env.DB.prepare("SELECT key,value FROM settings WHERE key IN ('maintenance','ads','season','winners')").all()).results.map(r => [r.key,r.value]));
      const maintenance = settings.maintenance || "";
      if (!maintenance.split(",").includes("all") && (settings.season === undefined || Number(settings.season) < seasonNow(now))) await rollSeason(env, now);

      await env.DB.prepare("INSERT OR IGNORE INTO users (id, name) VALUES (?, ?)")
        .bind(user.id, user.first_name).run();
      const photo = String(user.photo_url || "").startsWith("https://") ? user.photo_url : null;
      const me = await env.DB.prepare("SELECT banned, seen, photo FROM users WHERE id = ?").bind(user.id).first();
      if (!me || me.banned) return new Response("banned", { status: 403 });
      if (me.seen <= now - 300 || me.photo !== photo) {
        await env.DB.prepare("UPDATE users SET seen = ?, photo = ? WHERE id = ? AND banned = 0 AND (seen <= ? OR photo IS NOT ?)").bind(now, photo, user.id, now - 300, photo).run();
      }

      const section = ["goldState","goldStart","goldHit"].includes(action) ? "game" : action === "mine" ? "mining" : ["adStart","adDone","adBonus"].includes(action) ? "ads" : action === "daily" || action === "spin" ? "rewards" : action === "group" || Object.hasOwn(TASKS,action) ? "tasks" : "";
      const blocked = maintenance.split(",");
      if (section && (blocked.includes("all") || blocked.includes(section))) return Response.json({error:"maintenance"},{status:503});
      if (["goldState","goldStart","goldHit"].includes(action)) return goldRush(env,user.id,body);
      let notice = "", levelUp = null, spin = null;
      // رقم الوحدة الإعلانية يحطو الأدمن بالأمر /ads
      const adBlock = settings.ads || "";
      if (action === "mine") {
        // نحسبو المكافأة إذا كمل الوقت (مرة وحدة برك)
        const claim = await env.DB.prepare(
          "UPDATE users SET points = points + ?, cycles = cycles + 1, started = 0 WHERE id = ? AND started > 0 AND started <= ?"
        ).bind(REWARD, user.id, now - WAIT).run();
        if (claim.meta.changes) {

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

      if (action === "mine") await payReferrer(env,user.id);
      const read = () => env.DB.prepare(
        "SELECT name, points, started, friends, cycles, daily, done, lv, streak, spun, ad_day, ad_count, ad_bonus_day, season_base FROM users WHERE id = ?"
      ).bind(user.id).first();
      let row = await read();
      // جائزة المستوى تتعطى مرة وحدة لكل مستوى
      while (!blocked.includes("all") && row.lv < MAX_LEVEL && row.points >= need(row.lv + 1)) {
        const next = row.lv + 1;
        const up = await env.DB.prepare("UPDATE users SET points = points + ?, lv = ? WHERE id = ? AND lv = ?")
          .bind(levelReward(next), next, user.id, row.lv).run();
        if (up.meta.changes) levelUp = { level: next, reward: (levelUp?.reward || 0) + levelReward(next) };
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
        const mine = row.points - row.season_base;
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

