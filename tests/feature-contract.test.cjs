const assert=require('node:assert/strict'),{normalizeRecord,migrationPatch,practiceDate,sameContent}=require('../src/data/record-model.js'),{esc,md}=require('../src/shared/components.js'),fs=require('node:fs'),vm=require('node:vm');
const row={id:'historic',title:'Test',tier:'PART 2',sections:Array(8).fill('x'),annotations:[{quote:'historic'}],materials:[{name:'file'}],knowledgePractice:[{key:'word:a',result:'good'}],practiceDate:'2026-12-19'};
const copy=structuredClone(row),result=normalizeRecord(row);assert.equal(result.tier,'P2');assert.deepEqual(row,copy);assert.deepEqual(result.annotations,row.annotations);assert.deepEqual(result.knowledgePractice,row.knowledgePractice);
assert.equal(practiceDate({practiceDate:'2026-02-30'}),'');assert(sameContent(row,copy));assert.deepEqual({...row,...migrationPatch(row)}.materials,row.materials);
assert.equal(esc('<img>'),'&lt;img&gt;');assert.match(md('# Heading\n**word**'),/<strong>word<\/strong>/);assert(!md('<script>').includes('<script>'));
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);assert.equal(scripts.at(-1),'src/app/bootstrap.js');assert.equal(scripts.length,new Set(scripts).size);for(const p of scripts)new vm.Script(fs.readFileSync(p,'utf8'));
console.log('PASS isolated record model, historical-field preservation, escaped UI renderer and module paths');
