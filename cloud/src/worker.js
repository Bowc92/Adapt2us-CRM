import { UI, CSS, JS } from './ui.js';
const HEADERS = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...HEADERS,'Content-Type':'application/json; charset=utf-8'}});
const text=(body,type)=>new Response(body,{headers:{...HEADERS,'Content-Type':type}});
export function organizationInput(data) {
  if(!data || typeof data.name!=='string' || !data.name.trim() || data.name.length>200) throw Error('Invalid name');
  function url(value) {
    if(typeof value!=='string'||value.length>1000)throw Error('Invalid URL');
    const u=new URL(value);
    if(!['https:','http:'].includes(u.protocol)||u.username||u.password||!u.hostname)throw Error('Invalid URL');
    return u;
  }
  return {name:data.name.trim(),domain:url(data.website).hostname.toLowerCase().replace(/^www\./,''),source:url(data.source).href};
}
export default {
 async fetch(req,env,ctx){
  try{
   // Serve assets directly from this Worker; do not use the Static Assets router
   // because it does not forward ctx.access. No trust in client-supplied headers.
   if(!env.ACCESS_AUDIENCE||!ctx.access||ctx.access.aud!==env.ACCESS_AUDIENCE)return json({error:'Access required'},403);
   const identity=await ctx.access.getIdentity();
   const email=identity?.email?.toLowerCase();
   if(!email||!env.DB)return json({error:'Workspace unavailable'},403);
   // Initial pilot: one active membership per identity. Ambiguous memberships
   // fail closed until an explicit server-authorized tenant selector is built.
   const rows=await env.DB.prepare('SELECT m.tenant_id,m.role,t.name FROM memberships m JOIN tenants t ON t.id=m.tenant_id WHERE m.identity_email=? AND m.active=1 LIMIT 2').bind(email).all();
   if(rows.results.length!==1)return json({error:'Workspace access required'},403);
   const member=rows.results[0],tenant=member.tenant_id;
   const u=new URL(req.url);
   if(req.method==='GET'){
    if(u.pathname==='/')return text(UI,'text/html; charset=utf-8');
    if(u.pathname==='/app.css')return text(CSS,'text/css; charset=utf-8');
    if(u.pathname==='/app.js')return text(JS,'text/javascript; charset=utf-8');
    if(u.pathname==='/api/v1/overview'){
     const [counts,msg,recent]=await env.DB.batch([
      env.DB.prepare("SELECT COUNT(*) AS total,COALESCE(SUM(CASE WHEN date(created_at)=date('now') THEN 1 ELSE 0 END),0) AS today FROM organizations WHERE tenant_id=?").bind(tenant),
      env.DB.prepare("SELECT COALESCE(SUM(direction='sent'),0) AS sent,COALESCE(SUM(direction='received'),0) AS received FROM message_events WHERE tenant_id=?").bind(tenant),
      env.DB.prepare('SELECT name,domain,created_at FROM organizations WHERE tenant_id=? ORDER BY created_at DESC,id LIMIT 100').bind(tenant)]);
     return json({tenant:member.name,role:member.role,organizations:counts.results[0].total,today:counts.results[0].today,...msg.results[0],recent:recent.results});
    }
   }
   if(req.method==='POST'&&u.pathname==='/api/v1/organizations'){
    if(!['owner','staff'].includes(member.role)||req.headers.get('Origin')!==u.origin)return json({error:'Forbidden'},403);
    if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON required'},415);
    const reader=req.body?.getReader();if(!reader)return json({error:'Body required'},400);
    let size=0,body='';const decoder=new TextDecoder();
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return json({error:'Body too large'},413);}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();
    let input;try{input=organizationInput(JSON.parse(body));}catch{return json({error:'Invalid organization'},400);}
    const id=crypto.randomUUID();
    const [insert]=await env.DB.batch([
     env.DB.prepare('INSERT OR IGNORE INTO organizations(id,tenant_id,name,domain,source_url) VALUES(?,?,?,?,?)').bind(id,tenant,input.name,input.domain,input.source),
     env.DB.prepare("INSERT INTO audit_events(tenant_id,actor,action,subject) SELECT ?,?,'organization_added',id FROM organizations WHERE tenant_id=? AND id=?").bind(tenant,email,tenant,id)]);
    return json({added:insert.meta.changes===1},201);
   }
   return json({error:'Not found'},404);
  }catch{return json({error:'Workspace request failed'},503);}
 }
};
