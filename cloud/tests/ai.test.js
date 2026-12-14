import test from 'node:test';
import assert from 'node:assert/strict';
import {buildTask,runLocalTask,providerStatus} from '../src/ai.js';
const settings={LEMONADE_ENABLED:'true',LEMONADE_BASE_URL:'https://inference.adapt2us.com/api/v1',LEMONADE_MODEL:'test-model',LEMONADE_ACCESS_CLIENT_ID:'test',LEMONADE_ACCESS_CLIENT_SECRET:'test',LEMONADE_LOCAL_ONLY:'true'};
test('paid providers fail closed',async()=>{for(const provider of ['openai','gemini'])await assert.rejects(runLocalTask({task:'summarize',text:'Example',provider},settings,()=>{throw Error('Unexpected network call')}),/budget ledger/);});
test('default disabled',async()=>{assert.equal(providerStatus().lemonade,'disabled');await assert.rejects(runLocalTask({task:'summarize',text:'Example'}),/disabled/);});
test('task input bounded',()=>{assert.throws(()=>buildTask('send','Example'));assert.throws(()=>buildTask('extract','a'.repeat(4001)));});
test('untrusted endpoint rejected',async()=>{await assert.rejects(runLocalTask({task:'extract',text:'Example'},{...settings,LEMONADE_BASE_URL:'https://example.org/api/v1'}),/Private HTTPS/);});
test('mock local inference is review only',async()=>{const r=await runLocalTask({task:'summarize',text:'Example'},settings,async(url,init)=>{assert.equal(url,'https://inference.adapt2us.com/api/v1/chat/completions');assert.equal(JSON.parse(init.body).max_tokens,400);return Response.json({choices:[{message:{content:'Summary'}}]});});assert.equal(r.output,'Summary');assert.equal(r.reviewRequired,true);});
