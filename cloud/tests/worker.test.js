import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{organizationInput} from '../src/worker.js';
test('unauthenticated requests denied',async()=>{const r=await worker.fetch(new Request('https://crm.example.org/'),{ACCESS_AUDIENCE:'test'},{});assert.equal(r.status,403);});
test('wrong audience denied',async()=>{const r=await worker.fetch(new Request('https://crm.example.org/'),{ACCESS_AUDIENCE:'test'},{access:{aud:'other'}});assert.equal(r.status,403);});
test('domain normalization and input validation',()=>{assert.equal(organizationInput({name:' Test ',website:'https://www.example.org/a',source:'https://example.org/about'}).domain,'example.org');assert.throws(()=>organizationInput({name:'Test',website:'file:///etc/passwd',source:'https://example.org'}));});
test('no active membership cannot read CRM API',async()=>{const DB={prepare:()=>({bind:()=>({all:async()=>({results:[]})})})};const r=await worker.fetch(new Request('https://crm.example.org/api/v1/overview'),{ACCESS_AUDIENCE:'test',DB},{access:{aud:'test',getIdentity:async()=>({email:'test@example.org'})}});assert.equal(r.status,403);});
test('authenticated viewer may not write',async()=>{const DB={prepare:()=>({bind:()=>({all:async()=>({results:[{tenant_id:'a',role:'viewer',name:'Test',subscription_status:'active',paid_through:4102444800}]})})})};const r=await worker.fetch(new Request('https://crm.example.org/api/v1/organizations',{method:'POST',headers:{Origin:'https://crm.example.org'}}),{ACCESS_AUDIENCE:'test',DB},{access:{aud:'test',getIdentity:async()=>({email:'test@example.org'})}});assert.equal(r.status,403);});

function mockMember(member){
 const DB={prepare:()=>({bind:()=>({all:async()=>({results:member?[member]:[]})})})};
 return {env:{ACCESS_AUDIENCE:'test',DB},ctx:{access:{aud:'test',getIdentity:async()=>({email:'test@example.org'})}}};
}
test('unpaid owner sees account only and cannot read CRM API',async()=>{
 const {env,ctx}=mockMember({tenant_id:'a',role:'owner',name:'Test',subscription_status:'unpaid',paid_through:0});
 const root=await worker.fetch(new Request('https://crm.example.org/'),env,ctx);
 assert.equal(root.status,200);assert.match(await root.text(),/Subscription required/);
 for(const path of ['/api/v1/overview','/app.js','/app.css']){
  const r=await worker.fetch(new Request('https://crm.example.org'+path),env,ctx);
  assert.equal(r.status,402);
 }
});
test('new verified account sees registration without CRM',async()=>{
 const {env,ctx}=mockMember(null);const r=await worker.fetch(new Request('https://crm.example.org/'),env,ctx);
 assert.match(await r.text(),/Create your account/);
});
test('internal exemption opens CRM for verified member',async()=>{
 const {env,ctx}=mockMember({tenant_id:'a',role:'staff',name:'Test',internal_role:'developer',internal_active:1});
 const r=await worker.fetch(new Request('https://crm.example.org/'),env,ctx);
 assert.equal(r.status,200);assert.match(await r.text(),/CRM Command Center/);
});
test('expired subscriber blocked from direct writes',async()=>{
 const {env,ctx}=mockMember({tenant_id:'a',role:'owner',name:'Test',subscription_status:'active',paid_through:1});
 const r=await worker.fetch(new Request('https://crm.example.org/api/v1/organizations',{method:'POST',headers:{Origin:'https://crm.example.org','Content-Type':'application/json'},body:'{}'}),env,ctx);
 assert.equal(r.status,402);
});
test('registration does not accept requested founder role',async()=>{
 const {env,ctx}=mockMember(null);
 const r=await worker.fetch(new Request('https://crm.example.org/api/v1/register',{method:'POST',headers:{Origin:'https://crm.example.org','Content-Type':'application/json'},body:JSON.stringify({name:'Test',role:'founder'})}),env,ctx);
 assert.equal(r.status,400);
});
