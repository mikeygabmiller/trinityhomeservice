const test=require('node:test');const assert=require('node:assert/strict');
const {resolve,route}=require('./lead-origin.js');
const c=(q,r,p='/roof-cleaning/',old=null)=>resolve(q,r,p,old);
test('explicit paid campaign',()=>assert.deepEqual(c('?utm_source=chatgpt&utm_medium=cpc&utm_campaign=Q1-2027-CHATGPT-01',''),{channel:'chatgpt_paid_hint',landing:'/roof-cleaning/'}));
test('paid unrecognized campaign does not claim ChatGPT',()=>assert.equal(c('?utm_source=chatgpt&utm_medium=cpc&utm_campaign=unknown','').channel,'unknown'));
test('ChatGPT referrer/utm hint',()=>{assert.equal(c('','https://chatgpt.com/c/secret').channel,'chatgpt_unpaid_hint');assert.equal(c('?utm_source=chatgpt.com','').channel,'chatgpt_unpaid_hint')});
test('AI other referral',()=>assert.equal(c('','https://gemini.google.com/app').channel,'other_ai_referral_hint'));
test('search referrer not AI',()=>{assert.equal(c('','https://www.google.com/search?q=house').channel,'google_referral_hint');assert.equal(c('','https://www.bing.com/search').channel,'bing_referral_hint')});
test('Lookalike domains and raw personal fields ignored',()=>assert.deepEqual(c('?email=user%40test.invalid','https://chatgpt.com.example.invalid/private'),{channel:'unknown',landing:'/roof-cleaning/'}));
test('Retain first valid origin across internal quote link',()=>assert.deepEqual(c('','https://trinityexteriorco.com/roof-cleaning/','/book/',c('','https://chatgpt.com/')),{channel:'chatgpt_unpaid_hint',landing:'/roof-cleaning/'}));
test('Discard tampered source/route and exclude lights',()=>{assert.deepEqual(c('','','/book/',{channel:'private',landing:'/private'}),{channel:'unknown',landing:'/book/'});assert.equal(route('/lights/'),null)});
test('Explicit door hanger keeps separate campaign hint',()=>assert.equal(c('?utm_source=door_hanger','').channel,'other_campaign_hint'));
test('Explicit ads can replace prior unknown; preserve existing attribution forms',()=>assert.equal(c('?utm_source=google&utm_medium=cpc','','/book/',{channel:'unknown',landing:'/'}).channel,'google_paid_hint'));
test('Browser injection works when sessionStorage is blocked',()=>{const {readFileSync}=require('node:fs');const vm=require('node:vm');const fields={};const form={elements:{namedItem:n=>fields[n]},appendChild:i=>{fields[i.name]=i}};const win={location:{pathname:'/book/',search:'?utm_source=chatgpt.com'},document:{referrer:'',getElementById:()=>form,createElement:()=>({})},sessionStorage:{getItem(){throw Error()},setItem(){throw Error()}}};vm.runInNewContext(readFileSync(__dirname+'/lead-origin.js','utf8'),{window:win,URL,URLSearchParams});assert.equal(fields.discovery_channel.value,'chatgpt_unpaid_hint');assert.equal(fields.landing_route.value,'/book/')});

test('all four new city landing routes tracked without raw query data',()=>{for(const city of ['lynnwood','woodinville','mukilteo','north-seattle']){const path='/areas/'+city+'/';assert.equal(route(path),path);assert.deepEqual(c('?email=private%40test.invalid','https://chatgpt.com/',path),{channel:'chatgpt_unpaid_hint',landing:path})}});
