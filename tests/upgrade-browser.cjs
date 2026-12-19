'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const previous=process.env.LEGACY_READING_HTML;
 assert(previous,'Provide the pinned previous production index.html');
 const html=fs.readFileSync(previous,'utf8');
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  const context=await browser.newContext(),base='http://127.0.0.1:8768/',errors=[],remote=[];
  await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(base)||u.startsWith('blob:'))return route.continue();remote.push(u);return route.abort()});
  const old=await context.newPage();old.on('pageerror',e=>errors.push(e.message));
  await old.route(base,route=>route.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await old.goto(base);await old.getByText('本地数据库 · 0 篇文章 · 0 份综合资料',{exact:true}).waitFor();
  const history={id:'historic',title:'Historic article',tier:'P2',practiceDate:'2026-12-18',kind:'article',dateEstimated:false,created:'2026-12-18T00:00:00Z',score:'8/13',duration:'19 min',weaknesses:['detail'],quick:'**Historical note**',sections:Array.from({length:8},(_,i)=>'Synthetic section '+(i+1)),materials:[],annotations:[],knowledgePractice:[],unrecognizedLegacyField:{keep:['exact','bytes']}};
  const latest={...history,id:'recent',title:'Recently saved article',practiceDate:'2026-12-19',created:'2026-12-19T00:00:00Z',quick:'Latest saved learning record'};
  const save=(page,row)=>page.evaluate(row=>save(row),row);
  await save(old,history);await save(old,latest);
  const candidate=await context.newPage();candidate.on('pageerror',e=>errors.push(e.message));
  await candidate.goto(base);await candidate.getByText('本地数据库 · 2 篇文章 · 0 份综合资料',{exact:true}).waitFor();
  const read=p=>p.evaluate(()=>req(db.transaction('reviews').objectStore('reviews').getAll()));
  assert.deepEqual(await read(candidate),[history,latest]);
  const updated={...latest,quick:'Recently completed learning record from original version'};
  await save(old,updated);
  // Startup migration reads the latest committed rows, not a stale snapshot.
  await candidate.reload();await candidate.getByText('本地数据库 · 2 篇文章 · 0 份综合资料',{exact:true}).waitFor();
  assert.deepEqual(await read(candidate),[history,updated]);
  await candidate.evaluate(id=>detail(id),'recent');
  assert((await candidate.locator('#work').innerText()).includes('Recently completed learning record'));
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  console.log('PASS actual previous production runtime -> modular runtime, exact historic and newly committed rows; latest old-tab save preserved on new startup');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
