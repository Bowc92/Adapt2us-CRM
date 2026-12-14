import test from 'node:test';
import assert from 'node:assert/strict';
import {assessComponent} from '../src/component-policy.js';
const fixture={license:'MIT',costRequired:false,paidFallback:false,proprietaryService:false,pinnedVersion:'1.0.0',licenseVerified:true,sbomReviewed:true,securityReviewed:true};
test('reviewed permissive dependency passes',()=>assert.equal(assessComponent(fixture).allowed,true));
test('paid or proprietary dependencies fail closed',()=>{for(const key of ['costRequired','paidFallback','proprietaryService'])assert.equal(assessComponent({...fixture,[key]:true}).allowed,false);});
test('missing evidence blocks admission',()=>{for(const key of ['pinnedVersion','licenseVerified','sbomReviewed','securityReviewed'])assert.equal(assessComponent({...fixture,[key]:undefined}).allowed,false);});
test('copyleft needs compliance approval',()=>{assert.equal(assessComponent({...fixture,license:'AGPL-3.0-only'}).allowed,false);assert.equal(assessComponent({...fixture,license:'AGPL-3.0-only',complianceApproved:true}).allowed,true);});
test('unknown license fails closed',()=>assert.equal(assessComponent({...fixture,license:'Commercial'}).allowed,false));
