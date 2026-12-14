import test from 'node:test';
import assert from 'node:assert/strict';
import {companyProfile,correspondenceDisposition} from '../src/intelligence.js';
const fixture={industry:'Equipment',description:'Manufactures industrial equipment',source_url:'https://example.org/about',observed_at:'2026-01-01'};
test('source-backed profile accepted',()=>{assert.equal(companyProfile(fixture).industry,'Equipment');});
test('source and observation date required',()=>{assert.throws(()=>companyProfile({...fixture,source_url:''}));assert.throws(()=>companyProfile({...fixture,observed_at:'2026-02-30'}));});
test('no contact harvesting fields or addresses',()=>{assert.throws(()=>companyProfile({...fixture,email:'x@example.org'}));assert.throws(()=>companyProfile({...fixture,description:'Contact x@example.org'}));});
test('untrusted input never authorizes a send',()=>{assert.equal(correspondenceDisposition({kind:'inbound_question',authorized:false,sourceApproved:true}).status,'blocked');assert.equal(correspondenceDisposition({kind:'inbound_question',authorized:true,sourceApproved:true}).status,'draft_for_review');assert.equal(correspondenceDisposition({kind:'opt_out',authorized:true,sourceApproved:true}).status,'suppress_and_review');assert.equal(correspondenceDisposition({kind:'inbound_question',authorized:true,sourceApproved:true}).automaticSend,false);});
