import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{organizationInput} from '../src/worker.js';
test('unauthenticated requests denied',async()=>{const r=await worker.fetch(new Request('https://crm.example.org/'),{ACCESS_AUDIENCE:'test'},{});assert.equal(r.status,403);});
test('wrong audience denied',async()=>{const r=await worker.fetch(new Request('https://crm.example.org/'),{ACCESS_AUDIENCE:'test'},{access:{aud:'other'}});assert.equal(r.status,403);});
test('domain normalization and input validation',()=>{assert.equal(organizationInput({name:' Test ',website:'https://www.example.org/a',source:'https://example.org/about'}).domain,'example.org');assert.throws(()=>organizationInput({name:'Test',website:'file:///etc/passwd',source:'https://example.org'}));});
test('no active membership denied',async()=>{const DB={prepare:()=>({bind:()=>({all:async()=>({results:[]})})})};const r=await worker.fetch(new Request('https://crm.example.org/'),{ACCESS_AUDIENCE:'test',DB},{access:{aud:'test',getIdentity:async()=>({email:'test@example.org'})}});assert.equal(r.status,403);});
test('authenticated viewer may not write',async()=>{const DB={prepare:()=>({bind:()=>({all:async()=>({results:[{tenant_id:'a',role:'viewer',name:'Test'}]})})})};const r=await worker.fetch(new Request('https://crm.example.org/api/v1/organizations',{method:'POST',headers:{Origin:'https://crm.example.org'}}),{ACCESS_AUDIENCE:'test',DB},{access:{aud:'test',getIdentity:async()=>({email:'test@example.org'})}});assert.equal(r.status,403);});
