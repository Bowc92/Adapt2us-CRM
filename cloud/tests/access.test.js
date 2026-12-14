import test from 'node:test';
import assert from 'node:assert/strict';
import {entitlement,validIdentity} from '../src/access.js';
test('unregistered and unpaid denied',()=>{assert.equal(entitlement(null,100).allowed,false);assert.equal(entitlement({role:'owner'},100).allowed,false);});
test('active future paid period required',()=>{assert.equal(entitlement({role:'staff',subscription_status:'active',paid_through:101},100).allowed,true);for(const status of ['unpaid','past_due','canceled'])assert.equal(entitlement({role:'owner',subscription_status:status,paid_through:101},100).allowed,false);assert.equal(entitlement({role:'owner',subscription_status:'active',paid_through:100},100).allowed,false);});
test('only explicitly active internal grants waive payment',()=>{for(const role of ['founder','developer','engineer'])assert.deepEqual(entitlement({internal_role:role,internal_active:1},100),{allowed:true,reason:'internal',role:'owner'});assert.equal(entitlement({internal_role:'founder',internal_active:0},100).allowed,false);assert.equal(entitlement({role:'owner',internal_role:'admin',internal_active:1},100).allowed,false);});
test('identity is required',()=>{assert.equal(validIdentity('dev@example.org'),true);assert.equal(validIdentity('dev'),false);assert.equal(validIdentity(null),false);});
