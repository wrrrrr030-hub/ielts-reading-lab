const klPrevScope=changeScope;changeScope=function(){if(view==='knowledge'||view==='kltraining'){$('dates').hidden=$('period').value!=='custom';view==='knowledge'?knowledge(false):klTraining()}else klPrevScope()};
const klPrevTier=filterTier;filterTier=function(t){if(view==='knowledge'||view==='kltraining'){tierFilter=t;view==='knowledge'?knowledge(false):klTraining()}else klPrevTier(t)};
const klPrevDetail=detail;detail=function(id,t=-1){klPrevDetail(id,t);if(t===8)return;let toolbar=document.querySelector('.reader-toolbar');if(!toolbar)return;let b=document.createElement('button');b.textContent='跨文章查询';b.onclick=()=>klFromArticle('');toolbar.insertBefore(b,toolbar.firstElementChild);if(klBack){let x=document.createElement('button');x.textContent='← 返回知识库位置';x.onclick=klReturn;toolbar.insertBefore(x,toolbar.firstElementChild)}if(v18SourceReturn&&klSession?.token===v18SourceReturn.token){let x=document.createElement('button');x.textContent='← 返回当前训练';x.id='v18ReturnTraining';x.onclick=()=>{v18SourceReturn=null;klQuiz()};toolbar.insertBefore(x,toolbar.firstElementChild)}};
const klAnnotation=document.createElement('button');klAnnotation.id='klAnnotation';klAnnotation.textContent='跨文章查询';$('annotationBar').append(klAnnotation);klAnnotation.onclick=()=>{let q=pendingAnnotation?.quote?.trim();if(!q)return;closeAnnotationBar();window.getSelection()?.removeAllRanges();klFromArticle(q)};
const klOldHome=home;home=function(){klBack=null;klOrigin=null;klOldHome();let dash=$('work').querySelector('.dashboard');if(!dash)return;let sec=document.createElement('section');sec.innerHTML='<div class="section-heading"><h3>跨文章复习</h3><button id="klHome">打开知识库 ›</button></div><p class="muted">关联历史文章中的答案词、同义替换和重复错因，按当前 Part 与日期范围复习。</p><button id="klHomeTrain">开始专项训练</button>';let target=dash.querySelector('.summary-grid');if(target)target.after(ReviewLog.overview(sec));else dash.append(sec);$('klHome').onclick=()=>knowledge();$('klHomeTrain').onclick=klTraining};
const klOldInstructions=instructions;instructions=function(){klOldInstructions();let p=$('prompt');if(p)p.value+='\n可选新增 knowledgeTerms 数组，每项 {"word":"英文单词或短语","role":"answer/paraphrase/locator/vocabulary","meaning":"中文释义","context":"真实原文或题干证据","section":0,"question":"Q题号（可空）"}。只标记有明确证据的考点；不要猜测。保留八模块不变。同义替换模块优先使用 Markdown 表格，列名：原文表达 | 题干表达 | 语义桥梁。'};


// Reuse the dashboard route so filters and any saved training session survive.
$('readingHome').onclick=()=>{
  const editor=$('edit-module');
  if(editor&&editor.value!==editor.defaultValue
      &&!confirm('当前模块有未保存的修改，仍要返回学习概览吗？'))return;
  closeAnnotationBar();
  $('annotationPanel').hidden=true;
  home();
  document.querySelector('main > aside').scrollTop=0;
};
