'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const original={"title":"社区种子图书馆（原创演示）｜A Community Seed Library (Demo)","tier":"P1","practiceDate":"2026-12-17","score":"2/3","duration":"04:20","kind":"article","weaknesses":["限定范围"],"quick":"原创演示，日期、成绩和用时均为虚构示例，不是真实用户记录。\n\n2/3｜04:20｜错题 Q2：only 的范围。","sections":["| 词汇 | 中文语境义 | 解题提示 |\n|---|---|---|\n| borrow | 借用 | 与 lend 区分 |\n| harvest | 收获 | after the harvest 表示时间 |\n| optional | 自愿的 | not compulsory |\n\n个人生词：演示未提供真实生词记录。","## A 段｜运行方式\n社区图书馆提供免费种子，归还自愿。\n## B 段｜使用限制\n工具工作坊仅周六举办，但取种不限于周六。","## A 段｜运行方式\nA community seed library lends packets of seeds to local residents without charge.\n译｜社区种子图书馆免费向当地居民出借小包种子。\nVisitors may return seeds after the harvest, but doing so is optional.\n译｜访客可以在收获后归还种子，但这并非强制。\n\n对应题目：Q1\n\n## B 段｜使用限制\nAlthough workshops are held only on Saturdays, residents can collect seeds on any weekday.\n译｜虽然工作坊只在周六举办，但居民可以在任何工作日领取种子。\nThe library also provides a short guide on growing plants in small spaces.\n译｜图书馆还提供一份关于在狭小空间种植植物的简短指南。\n\n对应题目：Q2、Q3","| 题号 | 题干 | 我的答案（演示） | 正确答案 | 结果 | 证据 |\n|---|---|---|---|---|---|\n| Q1 | Returning seeds is compulsory. | FALSE | FALSE | 正确 | doing so is optional |\n| Q2 | Residents can collect seeds only on Saturdays. | TRUE | FALSE | 错误 | residents can collect seeds on any weekday |\n| Q3 | The guide explains how to grow plants in small spaces. | TRUE | TRUE | 正确 | a short guide on growing plants in small spaces |","## Q2｜限定范围\n题干：Residents can collect seeds only on Saturdays.\n译｜居民只能在周六领取种子。\n我的答案：TRUE（模拟作答）\n正确答案：FALSE\n证据原文：“Although workshops are held only on Saturdays, residents can collect seeds on any weekday.”\n译｜虽然工作坊只在周六举办，但居民可以在任何工作日领取种子。\n逻辑：only 修饰工作坊举办时间，不修饰取种时间；原文明确反驳题干。\n潜在错误：可能将前半句时间限制迁移到后半句（演示推测）。\n下次动作：圈出 only，写出它实际修饰的动作，再核对题干。","| 原文 | 语义桥梁 | 题干或练习表达 |\n|---|---|---|\n| optional | 非强制 | not compulsory |\n| on any weekday | 任一工作日 | not restricted to Saturdays |\n| without charge | 不收费 | free of charge |","## Q2 长难句\nAlthough workshops are held only on Saturdays, residents can collect seeds on any weekday.\n主干：residents can collect seeds on any weekday.\n结构：Although 引导让步从句；only 限定 workshops are held 的时间。\n解题：分清两个动作及其各自时间条件。","## 专项复测（原创）\n1. Residents must pay for the seeds. TRUE / FALSE / NOT GIVEN?\n2. Workshops are held on Saturdays. TRUE / FALSE / NOT GIVEN?\n3. The library opened in 2010. TRUE / FALSE / NOT GIVEN?\n\n答案：1 FALSE；2 TRUE；3 NOT GIVEN。\n复习动作：判断题先划出主体、动作、限定词，再核对支持或反驳证据。"],"id":"portfolio-demo-seed-library","created":"2026-12-17T08:00:00.000Z","dateEstimated":false,"materials":[],"annotations":[],"knowledgePractice":[]};
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:1250},deviceScaleFactor:1,locale:'zh-CN',timezoneId:'Asia/Singapore',serviceWorkers:'block'});
 const page=await context.newPage(),errors=[],blocked=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',route=>{if(route.request().url().startsWith('http://127.0.0.1:8768/'))return route.continue();blocked.push(route.request().url());return route.abort()});
 const shot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:path.join(process.env.RUN_OUT,name+'.png'),animations:'disabled'})};
 await page.goto('http://127.0.0.1:8768/');
 await page.getByText('本地数据库 · 0 篇文章 · 0 份综合资料',{exact:true}).waitFor();
 await page.evaluate(row=>new Promise((resolve,reject)=>{const t=db.transaction('reviews','readwrite');t.objectStore('reviews').put(row);t.oncomplete=resolve;t.onerror=()=>reject(t.error)}),original);
 await page.reload();await page.getByText('本地数据库 · 1 篇文章 · 0 份综合资料',{exact:true}).waitFor();
 const read=()=>page.evaluate(id=>req(db.transaction('reviews').objectStore('reviews').get(id)),original.id);
 await page.click('[data-view="archive"]');await page.locator('[data-open="'+original.id+'"]').waitFor();await shot('reading-archive');
 await page.click('[data-open="'+original.id+'"]');await page.locator('[data-jump="4"]').click();await page.locator('[data-q="2"]').scrollIntoViewIfNeeded();await shot('reading-diagnosis');
 await page.click('[data-q="2"]');await page.locator('.evidence-flash').waitFor();assert.match(await page.locator('.evidence-flash').first().innerText(),/only on Saturdays/);await shot('reading-evidence');
 await page.click('#evidenceBack');assert(await page.locator('[data-q="2"]').isVisible()); 
 await page.click('[data-view="knowledge"]');await page.click('[data-kl-tab="pairs"]');assert.match(await page.locator('#klResults').innerText(),/optional/);await shot('reading-knowledge');
 assert.deepEqual(await read(),original);
 await page.click('[data-view="kltraining"]');await page.click('[data-v18-mode="recall"]');await page.selectOption('#v18Direction','forward');await page.selectOption('#v18Range','all');await page.selectOption('#v18Qty','5');await shot('reading-training-setup');await page.click('#v18Start');
 await page.waitForSelector('#v18Reveal');await page.fill('#v18Response','not compulsory');await page.click('#v18Reveal');await page.waitForSelector('.v18-answer');await shot('reading-recall');
 await page.click('[data-v18-rate="uncertain"]');await page.waitForSelector('#v18Reveal');
 while(await page.locator('#v18Reveal').count()){await page.click('#v18Reveal');await page.click('[data-v18-rate="good"]');await page.waitForFunction(()=>!document.querySelector('.v18-answer')||!!document.querySelector('#v18Retry'))}
 await page.waitForSelector('#v18Retry');await page.evaluate(()=>window.scrollTo(0,0));await shot('reading-summary');
 const final=await read();assert(final.knowledgePractice.length>0);assert.deepEqual({...final,knowledgePractice:[]},original);
 await page.reload();await page.getByText('本地数据库 · 1 篇文章 · 0 份综合资料',{exact:true}).waitFor();assert.deepEqual(await read(),final);
 assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
 console.log('PASS: actual archive, Q2 evidence jump and return, cross-article paraphrase index, recall and self-rating, persisted training; original record unchanged except isolated practice metadata; no remote requests or page errors.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
