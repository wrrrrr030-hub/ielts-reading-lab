// Check-ins are optional article data. Practice dates, scores and training logs stay separate.
const ReviewLog=(()=>{
  const dayMs=86400000,offset=8*3600000;
  const localMinute=ms=>new Date(ms+offset).toISOString().slice(0,16);
  const day=(ms=Date.now())=>localMinute(ms).slice(0,10);
  const stamp=entry=>localMinute(Date.parse(entry.completedAt));
  const when=entry=>stamp(entry).replace('T',' ');
  const two=n=>String(n).padStart(2,'0');
  const clock=s=>two(Math.floor(s/60))+':'+two(s%60);
  const duration=s=>s>=60?Math.floor(s/60)+' 分'+(s%60?' '+s%60+' 秒':''):s+' 秒';
  const seconds=entry=>Number.isSafeInteger(entry.durationSeconds)&&entry.durationSeconds>0?entry.durationSeconds:0;
  const article=id=>id&&records.find(r=>r.id===id&&!isSummary(r));
  const byTime=(a,b)=>Date.parse(b.completedAt)-Date.parse(a.completedAt);
  const logs=row=>(Array.isArray(row?.reviewCheckins)?row.reviewCheckins:[])
    .filter(e=>e&&typeof e.id==='string'&&e.id&&typeof e.completedAt==='string'&&Number.isFinite(Date.parse(e.completedAt))&&Number.isFinite(new Date(Date.parse(e.completedAt)+offset).valueOf()))
    .sort(byTime);
  const lastLabel=e=>{
    const time=stamp(e),date=time.slice(0,10);
    return (date===day()?'今天':date.slice(0,4)===day().slice(0,4)?date.slice(5).replace('-','/'):date)+' '+time.slice(11);
  };
  const tick='<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 10 4 4 8-9"/></svg>';
  const watch='<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10" cy="11" r="7"/><path d="M8 1h4m-2 6v4l2 1.5m3-7 1.5-1.5"/></svg>';

  let filter='all';
  function filterControl(){
    return `<select id="reviewFilter" aria-label="复盘状态">${[['all','全部复盘状态'],['none','未打卡'],['done','已打卡'],['today','今天已打卡']].map(([key,name])=>
      `<option value="${key}" ${key===filter?'selected':''}>${name}</option>`).join('')}</select>`;
  }
  function matches(row){
    if(filter==='all')return true;
    const items=logs(row);
    return filter==='none'?!items.length:filter==='today'?items.some(e=>stamp(e).startsWith(day())):!!items.length;
  }
  function cell(row){
    const items=logs(row),last=items[0];
    const label=last?items.length+' 次复盘，上次 '+when(last):'记录复盘';
    return `<button class="review-entry" data-rv="${last?'history':'new'}" data-article="${esc(row.id)}"
      aria-label="${label} · ${esc(row.title)}" title="${label}">${last?
        `<b>${stamp(last).startsWith(day())?tick:''}${items.length} 次</b><small>${lastLabel(last)}</small>`:'＋ 打卡'}</button>`;
  }

  function events(rows){
    return rows.flatMap(row=>logs(row).map(entry=>({row,entry}))).sort((a,b)=>byTime(a.entry,b.entry));
  }
  function weekContent(){
    const now=Date.now(),days=Array.from({length:7},(_,i)=>day(now+(i-6)*dayMs));
    const week=days.map(()=>[]);
    for(const row of scoped())for(const entry of logs(row)){
      const index=days.indexOf(stamp(entry).slice(0,10));
      if(index!==-1)week[index].push({entry});
    }
    const recent=week.flat(),sum=recent.reduce((n,item)=>n+seconds(item.entry),0);
    return `<div class="rv-week-heading"><h3>复盘打卡</h3><button data-rv="all">全部记录 <span>›</span></button></div>
      <div class="rv-week-summary">近 7 天打卡 <b>${week.filter(d=>d.length).length} 天</b><i>·</i>复盘 <b>${recent.length} 次</b>${sum?'<i>·</i>已计时 '+duration(sum):''}</div>
      <div class="rv-days">${days.map((key,i)=>{
        const n=week[i].length;
        return `<button data-rv="day" data-day="${key}" class="${n?'rv-done':''} ${i===6?'rv-today':''}" aria-label="${key} 复盘 ${n} 次" title="${key} · ${n} 次">
          <small>${i===6?'今天':+key.slice(5,7)+'/'+key.slice(8)}</small>
          <span>${n?tick:''}</span></button>`;
      }).join('')}</div>`;
  }
  function overview(knowledgeSection){
    const group=document.createElement('div');
    group.className='rv-hub';
    const week=document.createElement('section');
    week.id='reviewWeek';
    week.innerHTML=weekContent();
    group.append(week,knowledgeSection);
    return group;
  }

  // Only an explicit timer measures elapsed time. A paused draft survives a same-tab refresh.
  const key=id=>'IELTSReadingLab.reviewTimer.v1.'+id;
  const drafts=new Map();
  let running=null,interval=null;
  function elapsed(id){
    if(!drafts.has(id)){
      let ms=0;
      try{ms=Number(sessionStorage.getItem(key(id)))}catch{}
      drafts.set(id,Number.isFinite(ms)&&ms>0?ms:0);
    }
    return drafts.get(id)+(running?.id===id?performance.now()-running.start:0);
  }
  function keep(id,ms){
    drafts.set(id,ms);
    try{if(ms)sessionStorage.setItem(key(id),String(ms));else sessionStorage.removeItem(key(id))}catch{}
  }
  function timerLabel(id){
    const ms=elapsed(id);
    return running?.id===id?'暂停 '+clock(Math.floor(ms/1000)):ms?'继续 '+clock(Math.floor(ms/1000)):'开始计时';
  }
  function paintTimer(){
    document.querySelectorAll('[data-rv="timer"]').forEach(b=>{
      const id=b.dataset.article;
      b.querySelector('span').textContent=timerLabel(id);
      b.setAttribute('aria-pressed',String(id===running?.id));
      b.parentElement.querySelector('[data-rv="reset"]').hidden=!elapsed(id);
    });
  }
  function pause(){
    if(!running)return;
    keep(running.id,elapsed(running.id));
    running=null;
    clearInterval(interval);
    paintTimer();
  }
  function toggleTimer(id){
    const alreadyRunning=running?.id===id;
    pause();
    if(alreadyRunning||document.hidden||selected!==id)return;
    running={id,start:performance.now()};
    interval=setInterval(paintTimer,1000);
    paintTimer();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else updateDay()});
  window.addEventListener('pagehide',pause);
  new MutationObserver(()=>{
    notice.textContent='';
    if(running&&(view!=='detail'||selected!==running.id||!$('reviewBar')))pause();
  }).observe($('work'),{childList:true});

  function actions(id){
    return `<div class="rv-actions" data-article="${esc(id)}">
      <button data-rv="reset" ${elapsed(id)?'':'hidden'}>重置</button>
      <button data-rv="timer" data-article="${esc(id)}" aria-pressed="${id===running?.id}" title="切换到其他标签页或离开文章会暂停计时">${watch}<span>${timerLabel(id)}</span></button>
      <button class="primary" data-rv="new">${tick}完成复盘</button>
    </div>`;
  }
  function reader(row){
    const items=logs(row);
    return `<div id="reviewBar" data-article="${esc(row.id)}">
      <button class="rv-last" data-rv="history"><b>复盘记录${items.length?' · '+items.length+' 次':''} ›</b>
        <small>${items.length?'上次 '+lastLabel(items[0]):'暂无记录'}</small></button>
      ${actions(row.id)}</div>`;
  }

  // Patch the latest stored row. Concurrent additions are preserved, stale edits are rejected.
  async function write(id,before,after){
    let problem='',updated;
    await tx('readwrite',store=>{
      const request=store.get(id);
      request.onsuccess=()=>{
        const row=request.result;
        if(!row||isSummary(row)){problem='这篇文章已移除，请刷新后再试。';return}
        if(row.reviewCheckins!=null&&!Array.isArray(row.reviewCheckins)){problem='这篇文章的记录格式异常，请先导出备份。';return}
        const items=[...(row.reviewCheckins||[])];
        const pos=items.findIndex(item=>item?.id===(before||after).id);
        if(before&&(pos<0||JSON.stringify(items[pos])!==JSON.stringify(before))){
          problem='该记录已在其他页面修改，请先刷新核对。';return;
        }
        if(!before&&pos>=0){problem='本次复盘已保存。';return}
        if(after&&(!before||stamp(after)!==stamp(before))){
          const known=logs(article(id));
          if(logs(row).some(e=>stamp(e)===stamp(after)&&!known.some(k=>k.id===e.id&&k.completedAt===e.completedAt))){
            problem='另一页刚在同一时间打过卡，请刷新后核对记录。';return;
          }
        }
        if(before)items.splice(pos,1);
        if(after)items.push(after);
        if(items.length)row.reviewCheckins=items;
        else delete row.reviewCheckins;
        store.put(row);
        updated=row;
      };
    });
    if(problem)throw Error(problem);
    records=records.map(row=>row.id===updated.id?updated:row);
    return updated;
  }

  const modal=document.createElement('dialog');
  modal.id='reviewDialog';
  modal.setAttribute('aria-labelledby','rvTitle');
  const notice=document.createElement('div');
  notice.id='reviewNotice';
  notice.setAttribute('role','status');
  document.body.append(modal,notice);
  let saving=false,noticeTimeout,source;
  function show(title,subtitle,body){
    notice.textContent='';
    modal.innerHTML=`<div class="rv-heading"><h3 id="rvTitle">${esc(title)}</h3><button type="button" data-rv="close" aria-label="关闭复盘窗口">×</button></div>
      <p class="rv-sub">${esc(subtitle)}</p>${body}<p id="rvError" role="alert" hidden></p>`;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    modal.querySelector('[data-rv="close"]').focus({preventScroll:true});
  }
  function history(where){
    pause();
    source=where;
    const row=article(where.id);
    let list=events(row?[row]:scoped());
    if(where.date)list=list.filter(({entry})=>stamp(entry).startsWith(where.date));
    const total=list.reduce((n,item)=>n+seconds(item.entry),0);
    const days=new Set(list.map(({entry})=>stamp(entry).slice(0,10))).size;
    show(row?'复盘记录':where.date?where.date+' · 复盘打卡':'全部复盘记录',
      row?row.title:'当前筛选范围内的文章 · 按北京时间统计',
      `<div class="rv-history-top"><span>${list.length} 次 · ${days} 天${total?' · 已计时 '+duration(total):''}</span>
        ${row?`<button class="primary" data-rv="add" data-article="${esc(row.id)}">＋ 记录复盘</button>`:''}</div>
        ${list.length?`<ol class="rv-timeline">${list.map(({row:r,entry},i)=>`
          <li data-article="${esc(r.id)}">
          ${row?'':`<button class="rv-link" data-rv="open">${esc(r.title)} ›</button>`}
          <div class="rv-event"><div>
            <time>${when(entry)}</time><span>${seconds(entry)?duration(seconds(entry)):'未计时'}</span>
          </div><button data-rv="edit" data-index="${i}">编辑</button></div>
          ${typeof entry.note==='string'&&entry.note?`<p>${esc(entry.note)}</p>`:''}
          </li>`).join('')}</ol>`:'<p class="empty-note">还没有打卡记录。</p>'}
        ${row?'<small>按北京时间记录，可在「记录复盘」中补录过去的时间。</small>':''}`);
    modal.querySelectorAll('[data-rv="edit"]').forEach(button=>{
      const {row,entry}=list[Number(button.dataset.index)];
      button.onclick=()=>editor(row,entry);
    });
  }
  function error(message){
    $('rvError').textContent=message;
    $('rvError').hidden=false;
  }
  async function commit(row,before,after,useTimer){
    if(saving)return;
    saving=true;
    modal.querySelectorAll('button').forEach(b=>b.disabled=true);
    let updated;
    try{updated=await write(row.id,before,after)}
    catch(e){
      error(e?.message||'保存失败，请检查本机浏览器存储空间。');
      modal.querySelectorAll('button').forEach(b=>b.disabled=false);
      return;
    }finally{saving=false}
    if(useTimer)keep(row.id,0);
    if(view==='detail'&&selected===row.id&&$('reviewBar')){
      $('reviewBar').outerHTML=reader(updated);
      paintTimer();
    }
    if($('reviewWeek'))$('reviewWeek').innerHTML=weekContent();
    if($('work').querySelector('.archive-panel'))redrawArchive();
    if(source)history(source);
    else {
      modal.close();
      const anchor=view==='detail'?$('reviewBar')?.querySelector('.rv-last'):
        [...document.querySelectorAll('.review-entry')].find(b=>b.dataset.article===row.id);
      (anchor||$('reviewFilter'))?.focus({preventScroll:true});
    }
    clearTimeout(noticeTimeout);
    notice.textContent=before?(after?'复盘记录已修改':'已删除这次打卡'):'已打卡 · 本篇累计复盘 '+logs(updated).length+' 次';
    noticeTimeout=setTimeout(()=>notice.textContent='',2300);
  }

  function editor(row,before=null){
    const timed=!before&&(running?.id===row.id||!!elapsed(row.id));
    if(timed)pause();
    const secs=before?seconds(before):timed?Math.max(1,Math.round(elapsed(row.id)/1000)):0;
    const memo=ReviewMemo.text(row);
    const initial=before?stamp(before):localMinute(Date.now());
    show(before?'编辑复盘记录':'复盘打卡',row.title,`
      ${memo?`<div class="rv-reminder"><b>复盘备注</b><p>${esc(memo)}</p></div>`:''}
      <form id="reviewForm">
        <label for="rvWhen">完成时间 <small>北京时间 · 可补录</small></label>
        <input type="datetime-local" id="rvWhen" value="${initial}" required>
        <fieldset><legend>复盘用时 <small>${timed?'已从计时器填入，可调整':'选填'}</small></legend>
          <div class="rv-duration">
            <input type="number" aria-label="分钟" id="rvMin" min="0" step="1" placeholder="0" value="${secs?Math.floor(secs/60):''}"> 分
            <input type="number" aria-label="秒" id="rvSec" min="0" max="59" step="1" placeholder="00" value="${secs?secs%60:''}"> 秒
          </div>
        </fieldset>
        <label for="rvNote">本次复盘心得 <small>选填</small></label>
        <textarea id="rvNote" rows="2" placeholder="这次弄清了什么？下次还要看哪道题？"></textarea>
        <div class="rv-buttons">
          ${before?'<button type="button" class="danger" id="rvDelete">删除本次</button>':''}
          <button type="button" data-rv="cancel">取消</button>
          <button type="submit" id="rvSave" class="primary">${before?'保存修改':'确认打卡'}</button>
        </div>
      </form>`);
    $('rvNote').value=typeof before?.note==='string'?before.note:'';
    if(before)$('rvDelete').onclick=()=>{
      if(confirm('删除 '+when(before)+' 的这次复盘记录？文章和复盘备注会保留。'))commit(row,before,null,false);
    };
    $('reviewForm').onsubmit=e=>{
      e.preventDefault();
      if(saving)return;
      const value=$('rvWhen').value;
      const ms=Date.parse(value+':00+08:00');
      if(!Number.isFinite(ms)||localMinute(ms)!==value||ms>Date.now()){
        error('请填写不晚于当前北京时间的有效日期和时间。');return;
      }
      const amount=Number($('rvMin').value)*60+Number($('rvSec').value);
      if(!Number.isSafeInteger(amount)||amount<0){error('请检查用时，分钟和秒都应为非负整数。');return}
      const entry={...before,id:before?.id||crypto.randomUUID(),
        completedAt:before&&value===initial?before.completedAt:new Date(ms).toISOString(),
        durationSeconds:amount||null,note:$('rvNote').value.trim()};
      const duplicate=logs(row).some(item=>item.id!==entry.id&&stamp(item)===value);
      if(duplicate&&(!before||value!==initial)&&!confirm('这篇文章在同一分钟已有打卡，仍要再记录一次吗？'))return;
      commit(row,before,entry,timed);
    };
  }
  modal.oncancel=e=>{if(saving)e.preventDefault()};
  modal.addEventListener('click',e=>{
    if(saving)return;
    const button=e.target.closest('[data-rv]');
    if(!button)return;
    const action=button.dataset.rv;
    if(action==='close')modal.close();
    if(action==='cancel')source?history(source):modal.close();
    const row=article(button.closest('[data-article]')?.dataset.article);
    if(!row)return;
    if(action==='open'){modal.close();detail(row.id)}
    if(action==='add')editor(row);
  });
  $('work').addEventListener('click',e=>{
    const button=e.target.closest('[data-rv]');
    if(!button)return;
    const action=button.dataset.rv;
    if(action==='all'||action==='day')return history({date:button.dataset.day});
    const row=article(button.closest('[data-article]')?.dataset.article);
    if(!row)return;
    if(action==='history')return history({id:row.id});
    if(action==='timer')return toggleTimer(row.id);
    if(action==='reset'&&confirm('重置本次计时？已完成的打卡会保留。')){
      pause();keep(row.id,0);paintTimer();
    }
    if(action==='new'){source=null;editor(row)}
  });
  $('work').addEventListener('change',e=>{
    if(e.target.id!=='reviewFilter')return;
    filter=e.target.value;
    redrawArchive();
    $('reviewFilter').focus({preventScroll:true});
  });
  let lastDay=day();
  function updateDay(){
    if(lastDay===day())return;
    lastDay=day();
    if($('reviewWeek'))$('reviewWeek').innerHTML=weekContent();
    if($('reviewFilter')&&!document.querySelector('dialog[open]'))redrawArchive();
  }
  setInterval(updateDay,60000);
  return Object.freeze({overview,cell,reader,actions,filterControl,matches,
    resetFilter:()=>{filter='all'},filtered:()=>filter!=='all'});
})();
