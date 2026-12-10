const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const source=fs.readFileSync("app.js","utf8");
const stripped=source.replace(/\bstart\(\);\s*$/,"");
assert.notEqual(stripped,source);
const ctx=vm.createContext({});
vm.runInContext(stripped+"\nthis.parseArchiveForTest=parseArchive;",ctx);
const data=JSON.parse(fs.readFileSync("data/corpus.json","utf8"));
const ep=data.episodes.find(e=>e.n===23);
const rows=fs.readFileSync("data/EP23_Part1B_story.txt","utf8").split(/\r?\n/).map(l=>l.match(/^EP23P1B L(\d+) (.*)$/)).filter(Boolean);
assert.equal(rows.length,251);
assert.ok(rows.every((r,i)=>Number(r[1])===i+1));
const originalCount=ep.lines.length;
const before=ep.lines.findIndex(row=>row[0].startsWith("Part 2:"));
assert.equal(before,220);
ep.recoveredInsertion={start:originalCount,count:rows.length+2,before};
ep.lines.push(["Part 1B: restored\n",null,null],["Source: https://example.com\n",null,null],...rows.map(r=>[r[2]+"\n",null,null]));
const [record]=ctx.parseArchiveForTest({episodes:[ep]});
assert.equal(record.passages[before].id,"EP23-P0299");
assert.equal(record.passages[before].kind,"part");
assert.equal(record.passages[before+253].id,"EP23-P0221");
assert.equal(record.archivePassages[220].id,"EP23-P0221");
assert.equal(record.archivePassages[298].id,"EP23-P0299");
assert.ok(record.passages.every((p,i)=>p.i===i));
assert.equal(new Set(record.passages.map(p=>p.id)).size,record.passages.length);
console.log("PASS: EP23 chronological display, stable IDs and evidence pointers");

const syncData=JSON.parse(fs.readFileSync("data/source_sync.json","utf8"));
const syncedCorpus=JSON.parse(fs.readFileSync("data/corpus.json","utf8"));
const original=JSON.parse(JSON.stringify(syncedCorpus));
vm.runInContext("this.applyReferenceSyncForTest=applyReferenceSync;",ctx);
ctx.applyReferenceSyncForTest(syncedCorpus,syncData);
const synced=ctx.parseArchiveForTest(syncedCorpus);
assert.equal(synced.length,42);
const mexicoBlock=syncData.blocks.find(b=>b.id==="SYNC-29");
const mexico=synced.find(r=>r.n===42);
assert.equal(mexico.id,"EP42");
assert.ok(mexico.title.includes("Mexico Day 1"));
assert.deepEqual(Array.from(mexico.passages.slice(2),p=>p.raw),mexicoBlock.lines.map(s=>s+"\n"));
assert.ok(!synced.find(r=>r.n===41).passages.some(p=>p.txt===mexicoBlock.label));
assert.equal(new Set(syncData.blocks.flatMap(b=>b.forum_pid_candidates)).size,23);
for(const ep of original.episodes){
 const record=synced.find(r=>r.n===ep.n);
 const oldIds=Array.from(record.archivePassages.slice(0,ep.lines.length),p=>p.id);
 assert.deepEqual(oldIds,ep.lines.map((_,i)=>ep.id+"-P"+String(i+1).padStart(4,"0")));
 assert.equal(new Set(Array.from(record.passages,p=>p.id)).size,record.passages.length);
 assert.ok(record.passages.every((p,i)=>p.i===i));
 for(const block of syncData.blocks.filter(b=>b.episode===ep.n&&b.id!=="SYNC-29")){
  const heading=record.passages.findIndex(p=>p.txt===block.label);
  assert.ok(heading>=0,block.id);
  const body=Array.from(record.passages.slice(heading+2,heading+2+block.lines.length),p=>p.raw);
  assert.deepEqual(body,block.lines.map(s=>s+"\n"),block.id);
  if(block.before_original_paragraph)assert.ok(heading<record.passages.findIndex(p=>p.id===block.before_original_paragraph),block.id);
  if(block.after_original_paragraph)assert.ok(heading>record.passages.findIndex(p=>p.id===block.after_original_paragraph),block.id);
 }
}
console.log("PASS: reference recovery preserves original IDs and exact recovered line order");
