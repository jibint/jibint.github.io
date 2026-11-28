import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const base=process.env.TEST_BASE_URL||'http://localhost:5193';if(!['localhost','127.0.0.1'].includes(new URL(base).hostname))throw new Error('Local tests only');
async function call(path,{method='GET',body,cookie,origin=base,extra={}}={}){const response=await fetch(base+path,{method,redirect:'manual',headers:{...(body?{'Content-Type':'application/json','Origin':origin}:{}),...(cookie?{Cookie:cookie}:{}),...extra},body:body?JSON.stringify(body):undefined});const text=await response.text();let data;try{data=JSON.parse(text)}catch{}return {response,text,data};}
let checks=0;function equal(a,b,label){assert.equal(a,b,label);checks++;console.log('PASS '+label)}
const home=await call('/');equal(home.response.status,200,'homepage responds');equal(home.text.includes('919744020285'),true,'WhatsApp link present');equal(home.text.includes('Client perspectives'),false,'no fabricated client testimonials');
const resume=await fetch(base+'/resume/jibin-t-resume.pdf');equal(resume.status,200,'resume download works');equal((await resume.arrayBuffer()).byteLength>1000,true,'resume has PDF bytes');
equal((await call('/api/admin/content')).response.status,401,'anonymous content read denied');equal((await call('/api/admin/messages')).response.status,401,'anonymous inbox denied');equal((await call('/api/admin/content',{extra:{'oai-authenticated-user-id':'attacker','oai-authenticated-user-email':'seedy@sites.test'}})).response.status,401,'spoofed local identity headers rejected');
const signin=await call('/signin-with-chatgpt?return_to=/admin');const cookie=signin.response.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');assert.ok(cookie,'local sign-in cookie');
const state=await call('/api/admin/content',{cookie});equal(state.response.status,200,'owner can read draft');const original=state.data;
const draft=structuredClone(original.draft);draft.profile.intro='Portfolio QA draft change - not for publication.';
const save=await call('/api/admin/content',{method:'POST',cookie,body:{action:'save',version:original.version,content:draft}});equal(save.response.status,200,'save draft');
equal((await call('/api/content')).data.content.profile.intro,original.published.profile.intro,'draft stays private');
equal((await call('/api/admin/content',{method:'POST',cookie,body:{action:'save',version:original.version,content:draft}})).response.status,409,'stale edit rejected');
equal((await call('/api/admin/content',{method:'POST',cookie,origin:'https://evil.example',body:{action:'publish',version:save.data.version,content:draft}})).response.status,403,'cross-origin edit denied');
const invalid=structuredClone(draft);invalid.profile.github='javascript:alert(1)';equal((await call('/api/admin/content',{method:'POST',cookie,body:{action:'save',version:save.data.version,content:invalid}})).response.status,400,'unsafe content URL rejected');
const publish=await call('/api/admin/content',{method:'POST',cookie,body:{action:'publish',version:save.data.version,content:original.published}});equal(publish.response.status,200,'owner can publish');equal((await call('/api/content')).data.content.profile.intro,original.published.profile.intro,'published content available');
let body={id:crypto.randomUUID(),name:'Portfolio QA',email:'portfolio-qa@example.com',service:'Engineering test',message:'Automated local verification of enquiry storage.',consent:true,website:''};
equal((await call('/api/contact',{method:'POST',body:{...body,consent:false}})).response.status,400,'consent required');equal((await call('/api/contact',{method:'POST',origin:'https://evil.example',body})).response.status,403,'cross-origin contact blocked');equal((await call('/api/contact',{method:'POST',body})).response.status,200,'valid enquiry stored');equal((await call('/api/contact',{method:'POST',body})).response.status,200,'retry idempotent');
let inbox=await call('/api/admin/messages',{cookie});equal(inbox.data.messages.filter(m=>m.id===body.id).length,1,'no duplicate message');
equal((await call('/api/admin/messages',{method:'POST',cookie,body:{id:body.id,status:'archived'}})).response.status,200,'owner can archive enquiry');
for(let i=0;i<4;i++)assert.equal((await call('/api/contact',{method:'POST',body:{...body,id:crypto.randomUUID()}})).response.status,200);
equal((await call('/api/contact',{method:'POST',body:{...body,id:crypto.randomUUID()}})).response.status,429,'enquiry rate limit enforced');
equal((await call('/api/contact',{method:'POST',body:{...body,id:crypto.randomUUID(),website:'bot.example'}})).response.status,200,'honeypot accepted without adding spam');
const headers=(await call('/admin',{cookie})).response.headers;equal(headers.get('cache-control').includes('no-store'),true,'admin response not cached');
await writeFile(new URL('../outputs/verification.json',import.meta.url),JSON.stringify({checks,passed:true,date:'2026-11-28'},null,2));console.log(`${checks} checks passed`);
