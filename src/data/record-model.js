// Pure record validation and migration metadata. No storage access.
const ReadingRecordModel=(()=>{
function normalizeTier(v){let t=String(v??'').trim().toUpperCase();let m=t.match(/^(?:P|T|PASSAGE |PART )([123])$/);return m?'P'+m[1]:''}
function resolveTier(r){return normalizeTier(r.tier)}
function isSummary(r){return r.kind==='summary'||r.title.includes('跨文章错题总复盘')}
function practiceDate(r){let d=String(r.practiceDate||'');if(/^\d{4}-(0[1-9]|1[0-2])$/.test(d))return d;return /^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d?d:''}
function localDay(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dateLabel(r){let d=practiceDate(r);return d.length===7?d+'（月份补录）':d||'日期待补'}
function valid(r){if(!r||typeof r.title!=='string'||!r.title.trim()||!Array.isArray(r.sections)||r.sections.length!==8||!r.sections.every(s=>typeof s==='string'))throw Error('需要标题和八个正文模块');return {...r,title:r.title.trim(),tier:normalizeTier(r.tier),practiceDate:practiceDate(r),score:typeof r.score==='string'?r.score:'',duration:typeof r.duration==='string'?r.duration:'',quick:typeof r.quick==='string'?r.quick:'',weaknesses:Array.isArray(r.weaknesses)?r.weaknesses.filter(x=>typeof x==='string'):[],id:typeof r.id==='string'&&r.id?r.id:(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()),created:typeof r.created==='string'?r.created:new Date().toISOString(),materials:Array.isArray(r.materials)?r.materials:[]}}
function normalizeRecord(r){let n=valid({...r,tier:resolveTier(r)});n.kind=isSummary(n)?'summary':'article';if(!n.practiceDate&&!isSummary(n)){n.practiceDate='2026-11';n.dateEstimated=true}return n}
function sameContent(a,b){return a.sections.every((x,i)=>x===b.sections[i]) && (a.title.split('｜').pop().trim().toLowerCase()===b.title.split('｜').pop().trim().toLowerCase())}
function migrationPatch(r){return {tier:resolveTier(r),kind:isSummary(r)?'summary':'article',practiceDate:practiceDate(r)||(!isSummary(r)?'2026-11':''),dateEstimated:r.dateEstimated||(!practiceDate(r)&&!isSummary(r))}}
return Object.freeze({normalizeTier,resolveTier,isSummary,practiceDate,localDay,dateLabel,valid,normalizeRecord,sameContent,migrationPatch})
})();
if(typeof module!=='undefined')module.exports=ReadingRecordModel;
