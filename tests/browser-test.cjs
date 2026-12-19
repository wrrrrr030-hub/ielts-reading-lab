'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[],remote=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1:8768/')||u.startsWith('blob:'))return route.continue();remote.push(u);return route.abort()});
  await page.goto('http://127.0.0.1:8768/');
  await page.getByText('本地数据库 · 0 篇文章 · 0 份综合资料',{exact:true}).waitFor();
  const fixture={id:'synthetic-history',title:'Synthetic history',tier:'P2',practiceDate:'2026-12-19',kind:'article',dateEstimated:false,created:'2026-12-19T00:00:00Z',score:'8/13',duration:'19 min',weaknesses:['detail'],quick:'**Review**',sections:Array.from({length:8},(_,i)=>'Synthetic section '+(i+1)),materials:[],annotations:[],knowledgePractice:[],unrecognizedLegacyField:{keep:['exact','bytes']}};
  await page.evaluate(row=>new Promise((resolve,reject)=>{const t=db.transaction('reviews','readwrite');t.objectStore('reviews').put(row);t.oncomplete=resolve;t.onerror=()=>reject(t.error)}),fixture);
  await page.reload();await page.getByText('本地数据库 · 1 篇文章 · 0 份综合资料',{exact:true}).waitFor();
  for(const width of [1440,390]){
   await page.setViewportSize({width,height:900});
   for(const name of ['home','archive','knowledge','klTraining','notebook','detail']){
    await page.evaluate(({name,id})=>window[name](...(name==='detail'?[id]:[])),{name,id:fixture.id});
    assert((await page.locator('#work').innerText()).trim().length>0,name);
   }
  }
  const stored=await page.evaluate(id=>req(db.transaction('reviews').objectStore('reviews').get(id)),fixture.id);
  assert.deepEqual(stored,fixture);
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  console.log('PASS desktop/mobile view smoke tests; exact historical fixture preservation; no external requests or page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
