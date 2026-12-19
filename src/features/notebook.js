// Unified notebook: uses the same annotation records as the article reader.
let notebookQuery='', notebookMode='all';
const noteHasText=a=>typeof a.note==='string'&&a.note.trim().length>0;
function notebookGroups(rs,q='',mode='all'){
  q=q.trim().toLowerCase();
  return rs.map(r=>({r,items:annotationList(r).filter(a=>a&&a.quote).filter(a=>mode==='all'||(mode==='notes'?noteHasText(a):!noteHasText(a))).filter(a=>!q||[r.title,a.quote,a.note].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.section-b.section||a.start-b.start)})).filter(g=>g.items.length);
}
function notebook(reset=true){
  view='notebook';selected=null;if(observer)observer.disconnect();closeAnnotationBar();$('annotationPanel').hidden=true;list();
  $('work').innerHTML=`<div class="dashboard notebook-page"><div class="page-heading"><div><h2>笔记本</h2><p>按文章整理自己的笔记与高亮，点击引用返回原文。</p></div></div><div id="nbStats" class="nb-stats"></div><div class="nb-controls"><input id="nbSearch" placeholder="搜索单词、笔记或文章" aria-label="搜索笔记"><select id="nbMode" aria-label="笔记类型"><option value="all">全部标注</option><option value="notes">有笔记</option><option value="highlights">仅高亮</option></select><span id="nbResult" class="muted"></span></div><div id="nbGroups"></div></div>`;
  $('nbSearch').value=notebookQuery;$('nbMode').value=notebookMode;
  $('nbSearch').oninput=e=>{notebookQuery=e.target.value;renderNotebookGroups()};$('nbMode').onchange=e=>{notebookMode=e.target.value;renderNotebookGroups()};renderNotebookGroups();if(reset)window.scrollTo(0,0);
}
function renderNotebookGroups(){
  const rs=scoped(),all=notebookGroups(rs),groups=notebookGroups(rs,notebookQuery,notebookMode),anns=all.flatMap(g=>g.items);
  $('nbStats').innerHTML=`<div><span>已标注文章</span><strong>${all.length}</strong></div><div><span>个人笔记</span><strong>${anns.filter(noteHasText).length}</strong></div><div><span>仅高亮</span><strong>${anns.filter(a=>!noteHasText(a)).length}</strong></div>`;
  $('nbResult').textContent=`${groups.length} 篇 · ${groups.reduce((n,g)=>n+g.items.length,0)} 条`;
  const root=$('nbGroups');root.replaceChildren();
  if(!groups.length){let p=document.createElement('section');p.className='nb-empty';p.textContent=all.length?'没有匹配的笔记，请调整关键词或标注类型。':'当前分类与日期范围内暂无笔记。在文章正文中选中文字，添加高亮或笔记即可自动汇总。';root.append(p);return}
  for(const {r,items} of groups){
    const panel=document.createElement('section');panel.className='nb-group';
    const head=document.createElement('div');head.className='nb-group-head';const title=document.createElement('div');const h=document.createElement('h3');h.textContent=r.title;const meta=document.createElement('small');meta.textContent=[tierName(normalizeTier(r.tier)),dateLabel(r),items.length+' 条标注'].join(' · ');title.append(h,meta);const open=document.createElement('button');open.textContent='查看文章';open.onclick=()=>detail(r.id);head.append(title,open);panel.append(head);
    for(const a of items){const item=document.createElement('div');item.className='nb-row';const body=document.createElement('div');body.className='nb-body';const q=document.createElement('button');q.className='nb-source';q.textContent=a.quote;q.style.background=annotationColors[a.color]||annotationColors.yellow;q.title='返回原文位置';q.onclick=()=>jumpNotebook(r.id,a);const note=document.createElement('p');note.className='nb-text';note.textContent=noteHasText(a)?a.note:'仅高亮 · 暂无笔记';if(!noteHasText(a))note.classList.add('muted');const sub=document.createElement('small');sub.textContent=names[a.section]||'原文标注';body.append(q,note,sub);const edit=document.createElement('button');edit.className='nb-edit';edit.textContent=noteHasText(a)?'编辑':'添加笔记';edit.onclick=()=>editNotebook(r.id,a.id);item.append(body,edit);panel.append(item)}root.append(panel);
  }
}
function jumpNotebook(id,a){detail(id);requestAnimationFrame(()=>{let m=[...$('work').querySelectorAll('mark.lab-mark')].find(m=>m.dataset.annotation===a.id);let target=m||$('section-'+a.section);if(target){target.scrollIntoView({block:'center'});if(m){m.classList.add('lab-nb-flash');setTimeout(()=>m.classList.remove('lab-nb-flash'),1400)}else alert('原文位置已变化，已定位至所属模块。')}else alert('无法定位原文。')})}
function editNotebook(id,aid){let r=records.find(x=>x.id===id),a=annotationList(r).find(x=>x.id===aid);if(!a)return;let d=$('annotationDialog');$('annotationQuote').textContent=a.quote;$('annotationNote').value=a.note||'';$('annotationColor').value=a.color||'purple';$('annotationDelete').hidden=false;
  async function commit(remove){let current=records.find(x=>x.id===id);if(!current)return;let updated=annotationList(current).flatMap(x=>x.id!==aid?[x]:remove?[]:[{...x,note:$('annotationNote').value.trim(),color:$('annotationColor').value}]);try{await save({...current,annotations:updated});d.close();renderNotebookGroups()}catch(e){alert('保存失败：'+e.message)}}
  $('annotationSave').onclick=()=>commit(false);$('annotationDelete').onclick=()=>{if(confirm('删除这条笔记及高亮？'))commit(true)};d.showModal();$('annotationNote').focus();
}
const filterTierV11=filterTier;filterTier=function(t){if(view==='notebook'){tierFilter=t;notebook(false)}else filterTierV11(t)};
const changeScopeV11=changeScope;changeScope=function(){if(view==='notebook'){$('dates').hidden=$('period').value!=='custom';notebook(false)}else changeScopeV11()};


