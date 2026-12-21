// A private, optional reminder on an article. It is independent of text highlights.
const ReviewMemo=(()=>{
  const text=row=>typeof row?.reviewMemo==='string'?row.reviewMemo.trim():'';

  function preview(row){
    const memo=text(row);
    return `<button type="button" data-review-memo="${esc(row.id)}" class="memo-preview${memo?' has-memo':''}"
      aria-label="${memo?'编辑':'添加'}复盘备注 · ${esc(row.title)}" title="${esc(memo||'添加复盘备注')}">
      <span>${esc(memo||'＋ 添加备注')}</span></button>`;
  }

  function reader(row){
    const memo=text(row);
    return `<div id="readerMemo" class="${memo?'has-memo':''}">
      ${memo?'<strong>复盘备注</strong>':''}
      <button type="button" data-review-memo="${esc(row.id)}">${memo?'编辑备注':'＋ 添加复盘备注'}</button>
      ${memo?`<p>${esc(memo)}</p>`:''}</div>`;
  }

  // A single read/write transaction keeps concurrent changes to all other fields.
  async function write(id,original,value){
    let problem='',updated;
    await tx('readwrite',store=>{
      const request=store.get(id);
      request.onsuccess=()=>{
        const latest=request.result;
        if(!latest){problem='找不到这篇文章，请先复制备注，再刷新页面。';return}
        if(text(latest)!==original&&text(latest)!==value){
          problem='另一页已修改此备注。请复制当前文字，刷新后核对两版内容。';
          return;
        }
        if(value)latest.reviewMemo=value;
        else delete latest.reviewMemo;
        store.put(latest);
        updated=latest;
      };
    });
    if(problem)throw Error(problem);
    records=records.map(row=>row.id===id?updated:row);
    list();
    return updated;
  }

  const dialog=document.createElement('dialog');
  dialog.id='memoDialog';
  dialog.setAttribute('aria-labelledby','memoHeading');
  dialog.setAttribute('aria-describedby','memoArticle');
  dialog.innerHTML=`<h3 id="memoHeading">复盘备注</h3>
    <p id="memoArticle"></p>
    <label for="memoText">下次复盘，先看哪里？</label>
    <textarea id="memoText" rows="4" autofocus placeholder="例如，Q17 漏看 only，Q21 没认出同义替换。先回原文找证据。"></textarea>
    <p id="memoError" role="alert" hidden></p>
    <div class="row">
      <button type="button" id="memoRemove" class="danger">删除备注</button>
      <button type="button" id="memoCancel">取消</button>
      <button type="button" id="memoSave" class="primary" aria-keyshortcuts="Control+Enter Meta+Enter">保存备注</button>
    </div>`;
  document.body.append(dialog);
  const input=$('memoText'),saveButton=$('memoSave'),remove=$('memoRemove'),cancel=$('memoCancel'),error=$('memoError');
  let id,original,saving=false;

  function open(row){
    id=row.id;
    original=text(row);
    $('memoArticle').textContent=row.title;
    input.value=original;
    error.hidden=true;
    remove.hidden=!original;
    dialog.showModal();
    input.focus();
    input.setSelectionRange(input.value.length,input.value.length);
  }
  async function commit(clear=false){
    if(saving)return;
    const value=clear?'':input.value.trim();
    if(value===original){dialog.close();return}
    if(!value&&!confirm('删除这篇文章的复盘备注？文章和原文批注会保留。'))return;
    saving=true;
    error.hidden=true;
    input.readOnly=saveButton.disabled=remove.disabled=cancel.disabled=true;
    try{
      const updated=await write(id,original,value);
      dialog.close();
      if(view==='detail'&&selected===id&&$('readerMemo')){
        $('readerMemo').outerHTML=reader(updated);
        $('readerMemo').querySelector('button').focus({preventScroll:true});
      }else if(view==='home'||view==='archive')redrawArchive(id);
    }catch(e){
      error.textContent='备注未保存。'+(e?.message||'请检查浏览器存储空间后重试。');
      error.hidden=false;
    }finally{
      input.readOnly=saveButton.disabled=remove.disabled=cancel.disabled=saving=false;
    }
  }
  $('work').addEventListener('click',event=>{
    const button=event.target.closest('[data-review-memo]');
    if(!button)return;
    const row=records.find(r=>r.id===button.dataset.reviewMemo);
    if(row&&!isSummary(row))open(row);
  });
  saveButton.onclick=()=>commit();
  remove.onclick=()=>commit(true);
  cancel.onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(saving)e.preventDefault()};
  input.onkeydown=e=>{
    if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)&&!e.isComposing){
      e.preventDefault();
      commit();
    }
  };
  return Object.freeze({text,preview,reader});
})();
