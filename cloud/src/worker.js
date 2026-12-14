import { UI, CSS, JS } from './ui.js';
import { entitlement, registrationId, validIdentity } from './access.js';
import { accountPage, ACCOUNT_CSS, ACCOUNT_JS } from './account-ui.js';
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
   if(!validIdentity(email)||!env.DB)return json({error:'Workspace unavailable'},403);
   const u=new URL(req.url);
   const rows=await env.DB.prepare('SELECT m.tenant_id,m.role,t.name,s.status AS subscription_status,s.paid_through,g.internal_role,g.active AS internal_active FROM memberships m JOIN tenants t ON t.id=m.tenant_id LEFT JOIN subscriptions s ON s.tenant_id=m.tenant_id LEFT JOIN internal_grants g ON g.tenant_id=m.tenant_id AND g.identity_email=m.identity_email WHERE m.identity_email=? AND m.active=1 LIMIT 2').bind(email).all();
   if(rows.results.length>1)return json({error:'Workspace selection unavailable'},403);
   const member=rows.results[0];
   const access=entitlement(member);
   if(req.method==='GET'&&u.pathname==='/account.css')return text(ACCOUNT_CSS,'text/css; charset=utf-8');
   if(req.method==='GET'&&u.pathname==='/account.js')return text(ACCOUNT_JS,'text/javascript; charset=utf-8');
   if(req.method==='GET'&&u.pathname==='/api/v1/account')return json({registered:!!member,crmAccess:access.allowed,reason:access.reason});
   if(req.method==='POST'&&u.pathname==='/api/v1/register'){
    if(member||req.headers.get('Origin')!==u.origin)return json({error:'Forbidden'},403);
    if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON required'},415);
    // Bounded request and no role, identity, or subscription fields accepted.
    const reader=req.body?.getReader();if(!reader)return json({error:'Body required'},400);
    let size=0,body='';const decoder=new TextDecoder();
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024){await reader.cancel();return json({error:'Body too large'},413);}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();
    let input;try{input=JSON.parse(body);}catch{return json({error:'Invalid registration'},400);}
    if(!input||typeof input.name!=='string'||!input.name.trim()||input.name.length>100||Object.keys(input).some(k=>k!=='name'))return json({error:'Invalid registration'},400);
    // The deterministic identifier and atomic batch prevent duplicate registrations.
    // An existing inactive membership must not be revived by self-registration.
    const existing=await env.DB.prepare('SELECT 1 FROM memberships WHERE identity_email=? LIMIT 1').bind(email).first();
    if(existing)return json({error:'Existing account requires administrator review'},403);
    const id=await registrationId(email);
    await env.DB.batch([
     env.DB.prepare('INSERT INTO tenants(id,name) VALUES(?,?)').bind(id,input.name.trim()),
     env.DB.prepare("INSERT INTO memberships(tenant_id,identity_email,role) VALUES(?,?,'owner')").bind(id,email),
     env.DB.prepare("INSERT INTO subscriptions(tenant_id,status,paid_through) VALUES(?,'unpaid',0)").bind(id),
     env.DB.prepare('INSERT INTO registrations(identity_email,tenant_id) VALUES(?,?)').bind(email,id),
     env.DB.prepare("INSERT INTO audit_events(tenant_id,actor,action,subject) VALUES(?,?,'registered',?)").bind(id,email,id)
    ]);
    return json({registered:true,crmAccess:false},201);
   }
   if(!access.allowed){
    if(req.method==='GET'&&u.pathname==='/')return text(accountPage(access.reason),'text/html; charset=utf-8');
    return json({error:access.reason},member?402:403);
   }
   const tenant=member.tenant_id;
   const role=access.role;
   if(req.method==='GET'){
    if(u.pathname==='/')return text(UI,'text/html; charset=utf-8');
    if(u.pathname==='/app.css')return text(CSS,'text/css; charset=utf-8');
    if(u.pathname==='/app.js')return text(JS,'text/javascript; charset=utf-8');
    if(u.pathname==='/api/v1/overview'){
     const [counts,msg,recent]=await env.DB.batch([
      env.DB.prepare("SELECT COUNT(*) AS total,COALESCE(SUM(CASE WHEN date(created_at)=date('now') THEN 1 ELSE 0 END),0) AS today FROM organizations WHERE tenant_id=?").bind(tenant),
      env.DB.prepare("SELECT COALESCE(SUM(direction='sent'),0) AS sent,COALESCE(SUM(direction='received'),0) AS received FROM message_events WHERE tenant_id=?").bind(tenant),
      env.DB.prepare('SELECT name,domain,created_at FROM organizations WHERE tenant_id=? ORDER BY created_at DESC,id LIMIT 100').bind(tenant)]);
     return json({tenant:member.name,role,organizations:counts.results[0].total,today:counts.results[0].today,...msg.results[0],recent:recent.results});
    }
   }
   if(req.method==='GET'&&u.pathname==='/api/v1/campaigns'){
    const page=await env.DB.prepare('SELECT id,name,subject,status,created_at FROM campaign_drafts WHERE tenant_id=? ORDER BY created_at DESC,id LIMIT 100').bind(tenant).all();
    const eligible=await env.DB.prepare("SELECT COUNT(*) AS total FROM subscriber_permissions WHERE tenant_id=? AND state='opted_in'").bind(tenant).first();
    return json({drafts:page.results,eligibleSubscribers:eligible.total,deliveryEnabled:false});
   }
   if(req.method==='POST'&&u.pathname==='/api/v1/campaigns'){
    if(!['owner','staff'].includes(role)||req.headers.get('Origin')!==u.origin)return json({error:'Forbidden'},403);
    if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON required'},415);
    const reader=req.body?.getReader();if(!reader)return json({error:'Body required'},400);
    let size=0,body='';const decoder=new TextDecoder();
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16000){await reader.cancel();return json({error:'Body too large'},413);}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();
    let input;try{input=JSON.parse(body);}catch{return json({error:'Invalid campaign'},400);}
    if(!input||Object.keys(input).some(k=>!['name','subject','body'].includes(k))||!['name','subject','body'].every(k=>typeof input[k]==='string'&&input[k].trim())||input.name.length>100||input.subject.length>200||input.body.length>10000||/[\r\n]/.test(input.subject))return json({error:'Invalid campaign'},400);
    const id=crypto.randomUUID();
    await env.DB.batch([
     env.DB.prepare("INSERT INTO campaign_drafts(id,tenant_id,name,subject,body,created_by) VALUES(?,?,?,?,?,?)").bind(id,tenant,input.name.trim(),input.subject.trim(),input.body,email),
     env.DB.prepare("INSERT INTO audit_events(tenant_id,actor,action,subject) VALUES(?,?,'campaign_draft_created',?)").bind(tenant,email,id)]);
    return json({id,status:'draft',deliveryEnabled:false},201);
   }
   if(req.method==='POST'&&u.pathname==='/api/v1/organizations'){
    if(!['owner','staff'].includes(role)||req.headers.get('Origin')!==u.origin)return json({error:'Forbidden'},403);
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
