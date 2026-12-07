// Server-authoritative Gold Rush. No client-provided score or reward.
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
const target=l=>300+150*(l-1);
const pick=l=>{const r=random(),p=Math.min(.42,.1+.025*(l-1));return r<p?4:r<p+.09?3:r<p+.43?1:r<.92?2:0};
const board=l=>Array.from({length:9},()=>pick(l));
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
export const tileInterval=l=>Math.max(1000,1800-80*(l-1));
export function tileAt(seed,tick,i,l){let x=(seed^Math.imul(tick+1,0x9e3779b1)^Math.imul(i+1,0x85ebca6b))>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);const r=((x^(x>>>16))>>>0)/4294967296,p=Math.min(.42,.1+.025*(l-1));return r<p?4:r<p+.09?3:r<p+.43?1:r<.92?2:0;}
const fresh=()=>({seed:seed(),epoch:Date.now(),level:1,lives:3,score:0,streak:0,tiles:board(1),lockUntil:0,last:0});
export function move(s,i,now,tick){
 if(s.ready||!Number.isInteger(i)||i<0||i>8||s.lockUntil||now-s.last<150)return null;
 const current=Math.floor((now-s.epoch+i*190)/tileInterval(s.level));if(!Number.isInteger(tick)||tick<current-1||tick>current||tick<0)return null;const t=tileAt(s.seed,tick,i,s.level);if(!t)return null;s.used??=Array(9).fill(-1);if(tick<=s.used[i])return null;s.used[i]=tick;
 s.last=now;
 if(t===4){s.lives--;s.streak=0;}
 else if(t===2){s.score=Math.max(0,s.score-5);s.streak=0;}
 else {s.streak++;s.score+=Math.round((t===1?10+2*(s.level-1):25+5*(s.level-1))*Math.min(3,1+.4*Math.floor(s.streak/5)));}
 s.tiles[i]=pick(s.level);
 if(!s.tiles.some(t=>t===1||t===3))s.tiles[(i+4)%9]=1;
 let reward=0;
 if(!s.lives||s.level>=10&&s.score>=target(s.level)){s.lives=0;s.lockUntil=now+14400000;reward=s.level*10;}
 else if(s.score>=target(s.level)){s.ready=true;}
 return {state:s,reward,hit:t};
}
export async function resetGoldTest(env,id,test){
 if(!env.ADMIN_ID||String(id)!==String(env.ADMIN_ID).trim())throw Error("Forbidden");
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS gold_rush (id INTEGER PRIMARY KEY, version INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL)").run();
 const s={...fresh(),test};await env.DB.prepare("INSERT INTO gold_rush(id,state) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET state=excluded.state,version=gold_rush.version+1").bind(id,JSON.stringify(s)).run();
}
export async function goldRush(env,id,body){
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS gold_rush (id INTEGER PRIMARY KEY, version INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL)").run();
 await env.DB.prepare("INSERT OR IGNORE INTO gold_rush(id,state) VALUES (?,?)").bind(id,JSON.stringify(fresh())).run();
 const row=await env.DB.prepare("SELECT version,state FROM gold_rush WHERE id=?").bind(id).first();
 let s=JSON.parse(row.state), now=Date.now();
 if(s.seed===undefined){s.seed=seed();s.epoch=now;await env.DB.prepare("UPDATE gold_rush SET state=? WHERE id=? AND version=?").bind(JSON.stringify(s),id,row.version).run();}
 const admin=!!env.ADMIN_ID&&String(id)===String(env.ADMIN_ID).trim();
 if(body.action==="goldState")return Response.json({state:s,version:row.version,now,admin});
 if(body.version!==row.version)return Response.json({error:"stale",state:s,version:row.version,now,admin},{status:409});
 let result;
 if(body.action==="goldStart"&&s.lockUntil&&(now>=s.lockUntil||admin))result={state:{...fresh(),test:s.test===true||admin&&now<s.lockUntil},reward:0};
 else if(body.action==="goldStart"&&s.ready&&!s.lockUntil)result={state:{...s,level:s.level+1,seed:seed(),epoch:now,score:0,streak:0,used:Array(9).fill(-1),ready:false,tiles:board(s.level+1)},reward:0};
 else if(body.action==="goldHit")result=move(s,body.index,now,body.tick);
 if(result&&s.test===true){result.reward=0;result.state.test=true;}
 if(!result)return Response.json({error:"invalid move",state:s,version:row.version,now,admin},{status:409});
 // D1 batch is atomic; credit only if the preceding guarded update succeeded.
 const writes=await env.DB.batch([
 env.DB.prepare("UPDATE gold_rush SET state=?,version=version+1 WHERE id=? AND version=? AND EXISTS(SELECT 1 FROM users WHERE id=? AND banned=0)").bind(JSON.stringify(result.state),id,row.version,id),
 env.DB.prepare("UPDATE users SET points=points+? WHERE id=? AND banned=0 AND changes()=1").bind(result.reward,id)
 ]);
 if(!writes[0].meta.changes)return Response.json({error:"stale"},{status:409});
 return Response.json({state:result.state,version:row.version+1,now,admin,reward:result.reward,hit:result.hit});
}
