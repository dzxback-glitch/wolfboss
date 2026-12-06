import { resetGoldTest } from "./gold-rush.js";
// إشعارات الحفر + لوحة الأدمن
// ADMIN_ID: الـID تاعك في تلقرام (يتحط Secret في Cloudflare)

const BATCH = 20; // رسائل في كل دقيقة لكل نوع (حدود الخطة المجانية)

const getSetting = async (env, key) =>
  (await env.DB.prepare("SELECT value FROM settings WHERE key = ?").bind(key).first())?.value;
export const setSetting = (env, key, value) =>
  env.DB.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .bind(key, String(value)).run();
const delSetting = (env, key) => env.DB.prepare("DELETE FROM settings WHERE key = ?").bind(key).run();

const HELP = `🛠 Wolf Boss Admin

/maintenance all|mining|ads|rewards|tasks|game|off\n/news النص : نشر خبر داخل مركز الإشعارات\n/goldreset اختبار Gold Rush بدون مكافآت
/goldnormal العودة للعب العادي
/stats الإحصائيات
/find ID معلومات لاعب
/inviters أكثر اللاعبين دعوة
/ban ID حظر
/unban ID رفع الحظر
/broadcast النص : تحضير إعلان
/send تأكيد الإرسال
/cancel إلغاء الإعلان
/reset تصفير كل WB (يطلب تأكيد)
/ads 1234 تشغيل الإعلانات برقم الوحدة (/ads off للإيقاف)`;

// ترجع true إذا كانت الرسالة أمر أدمن
export async function handleAdmin(env, tg, msg) {
  const text = (msg.text || "").trim();
  const cmd = text.split(/\s+/)[0];
  const reply = (t) => tg(env, "sendMessage", { chat_id: msg.chat.id, text: t });

  if (cmd === "/id") {
    await reply(`ID: ${msg.from.id}`);
    return true;
  }
  const commands = ["/admin", "/stats", "/find", "/inviters", "/ban", "/unban", "/broadcast", "/send", "/cancel", "/reset", "/ads", "/goldreset", "/goldnormal", "/maintenance", "/news"];
  if (!commands.includes(cmd)) return false;
  // غير الأدمن: ما نردو بوالو
  if (!env.ADMIN_ID || String(msg.from.id) !== String(env.ADMIN_ID).trim()) return true;

  if(cmd==="/goldreset"||cmd==="/goldnormal"){await resetGoldTest(env,msg.from.id,cmd==="/goldreset");await reply(cmd==="/goldreset"?"Gold Rush: TEST MODE — no WB rewards.":"Gold Rush: normal mode restored.");return true;}
  const id = Number(text.split(/\s+/)[1]);
  const now = Math.floor(Date.now() / 1000);

  if (cmd === "/admin") await reply(HELP);
  if(cmd==="/maintenance"){const value=text.slice(cmd.length).trim().toLowerCase();const allowed=["all","mining","ads","rewards","tasks","game"];if(value==="off"){await delSetting(env,"maintenance");await reply("Maintenance off");}else if(value && value.split(",").every(x=>allowed.includes(x))){await setSetting(env,"maintenance",value);await reply("Maintenance: "+value);}else await reply("Current: "+((await getSetting(env,"maintenance"))||"off")+" | /maintenance mining,ads or /maintenance off");}
  if(cmd==="/news"){const body=text.slice(cmd.length).trim();if(body==="off"){await delSetting(env,"community_news");await reply("News cleared");}else if(body&&body.length<=1000){await setSetting(env,"community_news",body);await reply("News published");}else await reply("/news text (max 1000) or /news off");}

  if (cmd === "/stats") {
    const s = await env.DB.prepare(
      `SELECT COUNT(*) AS total, COALESCE(SUM(seen > ?), 0) AS active, COALESCE(SUM(started > 0), 0) AS digging,
       COALESCE(SUM(points), 0) AS points, COALESCE(SUM(banned), 0) AS banned FROM users`
    ).bind(now - 86400).first();
    await reply(`👥 اللاعبين: ${s.total}\n🟢 نشيطين (24 ساعة): ${s.active}\n⛏ يحفرو: ${s.digging}\n💰 مجموع WB: ${s.points}\n⛔ محظورين: ${s.banned}`);
  }

  if (cmd === "/find") {
    const u = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
    await reply(u
      ? `👤 ${u.name}\nID: ${u.id}\nWB: ${u.points}\nالمستوى: ${u.lv}\nالحفر: ${u.cycles}\nالأصحاب: ${u.friends}\nدعاه: ${u.referrer ?? "-"}\nمحظور: ${u.banned ? "إيه" : "لا"}`
      : "ما لقيتش هاد اللاعب. اكتب: /find ID");
  }

  if (cmd === "/inviters") {
    // المدعوين اللي حفرو مرة وحدة برك ممكن يكونو حسابات مزيفة
    const { results } = await env.DB.prepare(
      `SELECT r.id, r.name, r.friends, (SELECT COUNT(*) FROM users u WHERE u.referrer = r.id AND u.cycles <= 1) AS weak
       FROM users r WHERE r.friends > 0 ORDER BY r.friends DESC LIMIT 10`
    ).all();
    await reply(results.length
      ? results.map((r) => `${r.name} (${r.id}): ${r.friends} أصحاب، ${r.weak} غير نشيطين`).join("\n")
      : "مازال حتى واحد ما جاب أصحاب.");
  }

  if (cmd === "/ban" || cmd === "/unban") {
    const r = await env.DB.prepare("UPDATE users SET banned = ? WHERE id = ?").bind(cmd === "/ban" ? 1 : 0, id).run();
    await reply(r.meta.changes ? "✅ تم" : "ما لقيتش هاد اللاعب.");
  }

  if (cmd === "/broadcast") {
    const body = text.slice(cmd.length).trim();
    if (!body) await reply("اكتب: /broadcast النص تاعك");
    else {
      await setSetting(env, "draft", body);
      await reply(`معاينة:\n\n${body}\n\nابعث /send للتأكيد ولا /cancel للإلغاء`);
    }
  }

  if (cmd === "/send") {
    const draft = await getSetting(env, "draft");
    if (!draft) await reply("ما كاين حتى إعلان محضر.");
    else if (await getSetting(env, "broadcast")) await reply("كاين إعلان راه يتبعث. استنى ولا /cancel");
    else {
      await setSetting(env, "broadcast", draft);
      await setSetting(env, "cursor", 0);
      await delSetting(env, "draft");
      await reply(`🚀 بدا الإرسال (${BATCH} لاعب في الدقيقة)`);
    }
  }

  if (cmd === "/reset") {
    if ((text.split(/\s+/)[1] || "").toLowerCase() !== "confirm") {
      const s = await env.DB.prepare("SELECT COUNT(*) AS total, COALESCE(SUM(points), 0) AS points FROM users").first();
      await reply(`⚠️ تصفير ${s.total} لاعب (${s.points} WB)\n\nيتمسح: WB، المستويات، المهام، الحفر الجاري، التسجيل اليومي، العجلة، عداد الإحالات الناجحة، فائزين الموسم الفايت\nيبقى: اللاعبين، من دعا من، المحظورين، تايمر الموسم\n\nللتأكيد ابعث: /reset confirm`);
    } else {
      // نسخة احتياطية قبل التصفير (كل مرة جدول جديد، ما نكتبوش فوق القديم)
      const backup = `users_backup_${Date.now()}`;
      await env.DB.batch([
        env.DB.prepare(`CREATE TABLE ${backup} AS SELECT * FROM users`),
        env.DB.prepare(`UPDATE users SET points = 0, season_base = 0, lv = 1, started = 0, notified = 0, cycles = 0,
          daily = 0, streak = 0, spun = 0, done = 0, friends = 0, ref_paid = 0, ad_at = 0, ad_day = 0, ad_count = 0`),
        env.DB.prepare("DELETE FROM settings WHERE key = 'winners'"),
      ]);
      await reply(`✅ تصفرت كل WB. النسخة الاحتياطية: ${backup}`);
    }
  }

  if (cmd === "/ads") {
    const value = (text.split(/\s+/)[1] || "").toLowerCase();
    if (/^\d{1,12}$/.test(value)) {
      await setSetting(env, "ads", value);
      await reply(`✅ الإعلانات شغالة، رقم الوحدة: ${value}`);
    } else if (value === "off") {
      await env.DB.prepare("DELETE FROM settings WHERE key = 'ads'").run();
      await reply("تم إيقاف الإعلانات");
    } else {
      const now = (await env.DB.prepare("SELECT value FROM settings WHERE key = 'ads'").first())?.value;
      await reply(`الإعلانات: ${now ? "شغالة (" + now + ")" : "موقفة"}\nللتشغيل: /ads رقم_الوحدة (أرقام برك، نوع Reward من AdsGram)\nللإيقاف: /ads off`);
    }
  }

  if (cmd === "/cancel") {
    for (const key of ["draft", "broadcast", "cursor"]) await delSetting(env, key);
    await reply("تم الإلغاء.");
  }
  return true;
}

// "ok" وصلت، "retry" نعاودو من بعد، "gone" اللاعب حبس البوت
async function send(env, tg, body) {
  try {
    const res = await tg(env, "sendMessage", body);
    if (res.ok) return "ok";
    return res.status === 429 || res.status >= 500 ? "retry" : "gone";
  } catch (e) {
    return "retry";
  }
}

// تخدم كل دقيقة (Cron)
export async function runCron(env, tg, wait, reward) {
  const origin = await getSetting(env, "origin");
  if (!origin) return;
  const markup = { inline_keyboard: [[{ text: "🎮 Play", web_app: { url: "https://wolfboss.dpdns.org" } }]] };
  const now = Math.floor(Date.now() / 1000);

  // إشعار "الحفر كمل" مرة وحدة لكل دورة
  const due = await env.DB.prepare(
    `UPDATE users SET notified = started WHERE id IN (
       SELECT id FROM users WHERE started > 0 AND started <= ? AND notified != started AND banned = 0 LIMIT ?
     ) RETURNING id`
  ).bind(now - wait, BATCH).all();
  const failed = [];
  for (const u of due.results) {
    const result = await send(env, tg, {
      chat_id: u.id,
      text: `🐺 Your dig is complete! Claim your ${reward} WB.`,
      reply_markup: markup,
    });
    if (result === "retry") failed.push(u.id);
    else await env.DB.prepare("INSERT INTO notices(uid,kind,message,created) VALUES (?,'ready',?,?)").bind(u.id,String(reward),now).run();
  }
  if (failed.length) {
    await env.DB.prepare(`UPDATE users SET notified = 0 WHERE id IN (${failed.map(() => "?").join(",")})`)
      .bind(...failed).run();
  }

  const body = await getSetting(env, "broadcast");
  if (!body) return;
  const { results } = await env.DB.prepare("SELECT id FROM users WHERE id > ? AND banned = 0 ORDER BY id LIMIT ?")
    .bind(Number(await getSetting(env, "cursor")) || 0, BATCH).all();
  if (!results.length) {
    await delSetting(env, "broadcast");
    await delSetting(env, "cursor");
    if (env.ADMIN_ID) await tg(env, "sendMessage", { chat_id: Number(env.ADMIN_ID), text: "✅ كمل إرسال الإعلان" });
    return;
  }
  // نحبسو عند أول مشكل مؤقت، ونكملو منو في الدقيقة الجاية
  let last = null;
  for (const u of results) {
    if ((await send(env, tg, { chat_id: u.id, text: body, reply_markup: markup })) === "retry") break;
    last = u.id;
  }
  if (last !== null) await setSetting(env, "cursor", last);
}
