export async function installSecurity(env) {
 const db=env.DB;
 await db.batch([
 db.prepare("CREATE TABLE IF NOT EXISTS wb_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL, delta INTEGER NOT NULL, balance INTEGER NOT NULL, kind TEXT NOT NULL, created INTEGER NOT NULL DEFAULT (unixepoch()))"),
 db.prepare("CREATE INDEX IF NOT EXISTS wb_ledger_uid ON wb_ledger(uid,id DESC)"),
 db.prepare("DROP TRIGGER IF EXISTS wb_ledger_update"),
 db.prepare("CREATE TRIGGER IF NOT EXISTS wb_ledger_update AFTER UPDATE OF points ON users WHEN OLD.points IS NOT NEW.points BEGIN INSERT INTO wb_ledger(uid,delta,balance,kind) VALUES (NEW.id,COALESCE(NEW.points,0)-COALESCE(OLD.points,0),COALESCE(NEW.points,0),CASE WHEN NEW.points=0 THEN 'reset_or_debit' WHEN NEW.cycles>OLD.cycles THEN 'mining' WHEN NEW.friends>OLD.friends THEN 'referral' WHEN NEW.lv>OLD.lv THEN 'level' WHEN NEW.daily>OLD.daily THEN 'daily' WHEN NEW.spun>OLD.spun THEN 'spin' WHEN NEW.done!=OLD.done THEN 'task' WHEN NEW.ad_bonus_day!=OLD.ad_bonus_day THEN 'ad_bonus' WHEN NEW.ad_count!=OLD.ad_count OR NEW.ad_day!=OLD.ad_day THEN 'ad_reward' ELSE 'other' END); END"),
 db.prepare("CREATE TABLE IF NOT EXISTS api_rate (uid INTEGER NOT NULL, bucket INTEGER NOT NULL, scope TEXT NOT NULL, hits INTEGER NOT NULL, PRIMARY KEY(uid,bucket,scope))"),
 db.prepare("CREATE INDEX IF NOT EXISTS api_rate_bucket ON api_rate(bucket)")
 ]);
}
export async function allowRequest(env,id,now,action){
 const gold=action==="goldHit",scope=gold?"gold":"general",bucket=Math.floor(now/60),limit=gold?420:60;
 const row=await env.DB.prepare("INSERT INTO api_rate(uid,bucket,scope,hits) VALUES (?,?,?,1) ON CONFLICT(uid,bucket,scope) DO UPDATE SET hits=hits+1 WHERE hits<? RETURNING hits").bind(id,bucket,scope,limit).first();
 if(row && now%60<2) await env.DB.prepare("DELETE FROM api_rate WHERE bucket<?").bind(bucket-10).run();
 return !!row;
}
export async function payReferrerAtomic(env,id,reward,max){
 await env.DB.batch([
 env.DB.prepare("UPDATE users SET points=points+?,friends=friends+1 WHERE id=(SELECT referrer FROM users WHERE id=? AND ref_paid=0 AND cycles>0 AND banned=0) AND friends<? AND banned=0").bind(reward,id,max),
 env.DB.prepare("UPDATE users SET ref_paid=1 WHERE id=? AND ref_paid=0 AND changes()=1").bind(id)
 ]);
}

// Per-isolate pre-auth guard; Cloudflare edge rate limiting remains recommended.
const preAuth=new Map();
export function preAuthLimit(req){const key=req.headers.get("CF-Connecting-IP")||"unknown",bucket=Math.floor(Date.now()/60000);let row=preAuth.get(key);if(!row||row.bucket!==bucket){if(preAuth.size>=10000){for(const [k,v] of preAuth)if(v.bucket!==bucket)preAuth.delete(k);if(preAuth.size>=10000)return false;}row={bucket,hits:0};preAuth.set(key,row);}return ++row.hits<=900;}
