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
  // Article memos must round-trip without rewriting the eight source sections.
  page.setDefaultTimeout(6000);
  await page.setViewportSize({width:1440,height:900});
  const home=page.locator('#readingHome'),edit=page.locator('[data-review-memo="synthetic-history"]');
  const note='Q17 · only <img src=x> & "scope"\nQ20 · locate the verb';
  const open=page.locator('[data-open="synthetic-history"]');
  await home.click();
  await edit.click();
  await page.fill('#memoText',note);
  await page.click('#memoSave');
  await page.locator('#memoDialog').waitFor({state:'hidden'});
  assert.equal(await edit.textContent().then(x=>x.trim()),note);
  assert.equal(await edit.locator('img').count(),0);
  const read=()=>page.evaluate(id=>req(db.transaction('reviews').objectStore('reviews').get(id)),fixture.id);
  assert.deepEqual(await read(),{...fixture,reviewMemo:note});
  await page.reload();
  await page.click('[data-view="archive"]');
  await page.fill('#search','locate the verb');
  await page.check('#onlyWithMemo');
  assert.equal(await open.count(),1);
  await page.fill('#search','');
  await page.click('[data-tier="P2"]');
  await page.selectOption('#period','custom');
  await page.fill('#from','2026-12-19');
  await open.click();
  assert.equal(await page.textContent('#readerMemo p'),note);
  await page.click('#readFocus');
  await page.click('#annotationCount');
  await home.click();
  assert.equal(await page.textContent('.page-heading h2'),'学习概览');
  assert.equal(await page.evaluate(()=>window.scrollY),0);
  assert(await page.locator('[data-view="home"].active').isVisible());
  assert(await page.locator('#annotationPanel').isHidden());
  assert(await page.locator('#readingControls').isHidden());
  assert.equal(await page.getAttribute('[data-tier="P2"]','aria-pressed'),'true');
  assert.equal(await page.inputValue('#from'),'2026-12-19');
  assert(await page.isChecked('#onlyWithMemo'));

  await page.setViewportSize({width:390,height:840});
  assert(await edit.isVisible());
  await open.click();
  await edit.click();
  await page.fill('#memoText','Q21 · check synonyms');
  await page.press('#memoText','Control+Enter');
  await page.locator('#memoDialog').waitFor({state:'hidden'});
  assert.equal(await page.textContent('#readerMemo p'),'Q21 · check synonyms');
  await edit.click();
  await page.fill('#memoText','discard this change');
  await page.click('#memoCancel');
  assert.equal((await read()).reviewMemo,'Q21 · check synonyms');
  await home.focus();
  await home.press('Enter');
  assert(await page.locator('.dashboard').isVisible());
  await edit.click();
  page.once('dialog',d=>d.accept());
  await page.click('#memoRemove');
  await page.locator('#memoDialog').waitFor({state:'hidden'});
  assert.equal(await open.count(),0);
  await page.uncheck('#onlyWithMemo');
  assert(await open.isVisible());
  assert.deepEqual(await read(),fixture);
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  console.log('PASS add, reload, search, filter, escape, edit, cancel and remove memos on desktop/mobile, return home with active filters');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
