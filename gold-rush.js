// Server-authoritative Gold Rush. No client-provided score or reward.
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
const target=l=>300+150*(l-1);
const pick=l=>{const r=random(),p=Math.min(.42,.1+.025*(l-1));return r<p?4:r<p+.09?3:r<p+.43?1:r<.92?2:0};
const board=l=>Array.from({length:9},()=>pick(l));
const fresh=()=>({level:1,lives:3,score:0,streak:0,tiles:board(1),lockUntil:0,last:0});
export function move(s,i,now){
 if(!Number.isInteger(i)||i<0||i>8||s.lockUntil||now-s.last<150)return null;
 const t=s.tiles[i]; if(!t)return null;
 s.last=now;
 if(t===4){s.lives--;s.streak=0;}
 else if(t===2){s.score=Math.max(0,s.score-5);s.streak=0;}
 else {s.streak++;s.score+=Math.round((t===1?10+2*(s.level-1):25+5*(s.level-1))*Math.min(3,1+.4*Math.floor(s.streak/5)));}
 s.tiles[i]=pick(s.level);
 if(!s.tiles.some(t=>t===1||t===3))s.tiles[(i+4)%9]=1;
 let reward=0;
 if(!s.lives){s.lockUntil=now+86400000;reward=s.level*10;}
 else if(s.score>=target(s.level)){s.level++;s.score=0;s.streak=0;s.tiles=board(s.level);}
 return {state:s,reward};
}
export async function goldRush(env,id,body){
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS gold_rush (id INTEGER PRIMARY KEY, version INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL)").run();
 await env.DB.prepare("INSERT OR IGNORE INTO gold_rush(id,state) VALUES (?,?)").bind(id,JSON.stringify(fresh())).run();
 const row=await env.DB.prepare("SELECT version,state FROM gold_rush WHERE id=?").bind(id).first();
 let s=JSON.parse(row.state), now=Date.now();
 if(body.action==="goldState")return Response.json({state:s,version:row.version,now});
 if(body.version!==row.version)return Response.json({error:"stale",state:s,version:row.version,now},{status:409});
 let result;
 if(body.action==="goldStart"&&s.lockUntil&&now>=s.lockUntil)result={state:fresh(),reward:0};
 else if(body.action==="goldHit")result=move(s,body.index,now);
 if(!result)return Response.json({error:"invalid move",state:s,version:row.version,now},{status:409});
 // D1 batch is atomic; credit only if the preceding guarded update succeeded.
 const writes=await env.DB.batch([
 env.DB.prepare("UPDATE gold_rush SET state=?,version=version+1 WHERE id=? AND version=? AND EXISTS(SELECT 1 FROM users WHERE id=? AND banned=0)").bind(JSON.stringify(result.state),id,row.version,id),
 env.DB.prepare("UPDATE users SET points=points+? WHERE id=? AND banned=0 AND changes()=1").bind(result.reward,id)
 ]);
 if(!writes[0].meta.changes)return Response.json({error:"stale"},{status:409});
 return Response.json({state:result.state,version:row.version+1,now,reward:result.reward});
}
