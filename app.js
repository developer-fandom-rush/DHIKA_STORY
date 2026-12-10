"use strict";
const DOC="https://docs.google.com/document/d/1CSST1VjhIivB1X2pPM93JEHhTJAjyiV0nLCOnMXKbIA/edit";
const CAST={dhika:["Dhika","Dhka"],uncle:["Uncle","Uncleji"],aunty:["Aunty","Auntie"],bantu:["Bantu","Banty"],bobby:["Bobby"],twins:["Twin","Twins"],john:["John"],ron:["Ron"],chotu:["Chotu","Babu"],sharmi:["Sharmi","Shamri"],raj:["Raj"],pappu:["Pappu"],maami:["Maami","Bindu"],leo:["Leo"],iroh:["Iroh","Old man"],zuko:["Zuko","Young one"],stacy:["Stacy"],jared:["Jared"],kate:["Kate"],scott:["Scott"],stranger:["Stranger"]};
const FLAGS={
 dialogue:/^\s*(?:Dhika|John|Ron|Uncle(?: Iroh)?|Old Man|Young one|Aunty|Bantu|Bobby|Chotu|Babu|Sharmi|Raj|Maami|Leo|Zuko|Iroh|Pappu|Scott|Stacy|Kate)\s*:/i,
 memory:/remember|recalled|flashback|used to|earlier|back then/i,
 thought:/\bthought\b|\bwondered\b|\bsecretly\b|in (?:his|her) mind|thinking/i,
 imagined:/imagin|fantas|dream(?:ing|t)?\b/i,
 physical:/arriv|entered|stood|sitting|sat beside|walked|approached|came over|followed|held|touched|pulled|kissed|embraced|hugged/i,
 gaze:/look|saw|watch|gaze|glanc|stare|peek|eyes? met/i,
 touch:/touch|held|holding|hand on|caress|rubb|rub|pinch|grab|hug|kiss|tap|stroke/i,
 flirting:/teas|flirt|compliment|wink|blush/i,
 romance:/romanc|kiss|love|date|affection|caring/i,
 psychological:/felt|feel|thought|curious|nervous|excited|afraid|guilt|shy|wonder|fear|jealous|desire|embarrass|trust|attract/i,
 anatomical:/body|saree|kurti|dress|blouse|skirt|shirt|bra|panty|breast|chest|hands?|stomach|hip|lips|thigh|legs?|face|shoulder|eyes?|navel/i,
 sexual:/\bsex\b|sexual|arous|orgasm|masturbat|naked|nude|breast|cock|erect|penetrat|cum|pussy|foreplay/i
};
const el=id=>document.getElementById(id);
const caps=s=>s?s.charAt(0).toUpperCase()+s.slice(1):"";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const rex=s=>s.replace(/[|\\{}()[\]^$+*?.-]/g,"\\$&");
const RE=Object.fromEntries(Object.entries(CAST).map(pair=>[pair[0],pair[0]==="uncle"?/\bUncle(?:ji)?\b(?!\s+Iroh\b)/i:new RegExp("\\b(?:"+pair[1].map(rex).join("|")+")\\b","i")]));
const QUICK=[["Uncle","uncle"],["Twins","twins"],["Bantu","bantu"],["Bobby","bobby"],["Chotu","chotu"],["John / Ron","john"],["Sharmi","sharmi"],["Raj","raj"]];
let library=[],index=new Map(),results=[],limit=50,episodeNumber=1,PAIR_INDEX=null;
function kind(ep,i,s){
 const t=s.trim();if(!i)return "heading";
 if(ep.n===1&&i>=1&&i<=4)return "note";
 if(/^Part\s*\d+[A-Za-z]?:/i.test(t))return "part";
 if(/^Source:\s*https?:\/\//i.test(t))return "source";
 if(!t)return "blank";
 if(/^[-=+*_]{9,}$/.test(t))return "separator";
 return "story";
}
function parseArchive(data){
 return data.episodes.map(ep=>{
  const passages=ep.lines.map((line,i)=>{
   const raw=line[0]||"",txt=raw.replace(/\n$/,"");
   const p={id:ep.id+"-P"+String(i+1).padStart(4,"0"),i,raw,txt,offset:line[1],url:line[2],kind:kind(ep,i,txt),chars:Object.keys(RE).filter(c=>RE[c].test(txt)),tags:Object.keys(FLAGS).filter(x=>FLAGS[x].test(txt))};
   if(p.chars.includes("bantu")&&p.chars.includes("bobby")&&!p.chars.includes("twins"))p.chars.push("twins");
   return p;
  });
  // Keep the archive's storage order for evidence pointers and its stable IDs.
  const archivePassages=passages;
  const ordered=archivePassages.slice();
  if(ep.recoveredInsertion){
   const {start,count,before}=ep.recoveredInsertion;
   const recovered=ordered.splice(start,count);
   ordered.splice(before,0,...recovered);
  }
  // Supplemental blocks are appended in storage to preserve every original paragraph ID.
  // Present them at the text-anchored boundaries in source order.
  if(ep.referenceInsertions?.length){
   const groups=new Map();
   for(const ins of ep.referenceInsertions){
    if(!groups.has(ins.before))groups.set(ins.before,[]);
    groups.get(ins.before).push(ins);
   }
   ordered.length=0;
   for(let i=0;i<=ep.referenceOriginalCount;i++){
    for(const ins of groups.get(i)||[])ordered.push(...archivePassages.slice(ins.start,ins.start+ins.count));
    if(i<ep.referenceOriginalCount)ordered.push(archivePassages[i]);
   }
  }
  ordered.forEach((p,i)=>p.i=i);
  const record={...ep,passages:ordered,archivePassages};
  ordered.forEach(p=>index.set(p.id,{ep:record,p}));
  return record;
 });
}
function optionList(id,items,selected){
 el(id).innerHTML=items.map(x=>'<option value="'+esc(x.value)+'">'+esc(x.label)+'</option>').join("");
 if(selected!==undefined)el(id).value=selected;
}
function show(view){
 document.querySelectorAll(".view").forEach(x=>x.classList.toggle("hidden",x.id!==view+"-view"));
 document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.view===view));
 el("page-crumb").textContent=view==="search"?"Evidence Search":view==="reader"?"Episode Reader":"Relationship Atlas";
 if(view==="reader")reader();
 if(view==="network")network();
 window.scrollTo({top:0,behavior:"smooth"});
}
function navEpisodes(){
 const q=el("episode-filter").value.toLowerCase().trim();
 el("episode-nav").innerHTML=library.filter(e=>(e.id+" "+e.title).toLowerCase().includes(q)).map(e=>'<button class="episode-item'+(e.n===episodeNumber?" active":"")+'" data-episode="'+e.n+'"><strong>'+e.id+'</strong><span title="'+esc(e.title)+'">'+esc(e.title)+'</span></button>').join("")||'<p class="small muted">No matching episodes</p>';
}
function setup(){
 const people=Object.keys(CAST).map(k=>({value:k,label:caps(k)+(k==="john"?" / Ron":k==="chotu"?" / Babu":"")}));
 optionList("person-a",[{value:"",label:"Any character"},...people],"dhika");
 optionList("person-b",[{value:"",label:"None / only Character A"},...people],"uncle");
 optionList("network-person",people,"dhika");
 optionList("episode-select",[{value:"all",label:"All episodes"},...library.map(e=>({value:String(e.n),label:e.id+" — "+e.title}))],"all");
 optionList("reader-episode",library.map(e=>({value:String(e.n),label:e.id+" — "+e.title})),"1");
 el("episode-count").textContent=String(library.length);
 el("data-size").textContent=library.reduce((v,e)=>v+e.passages.length,0).toLocaleString()+" lines";
 const stats=[[library.length,"Episodes"],[library.reduce((s,e)=>s+e.passages.length,0).toLocaleString(),"Source paragraphs"],[library.reduce((s,e)=>s+e.parts,0),"Original parts"],[Object.keys(CAST).length,"Character labels"]];
 el("stats").innerHTML=stats.map(x=>'<div class="stat"><div class="value">'+x[0]+'</div><div class="caption">'+x[1]+'</div></div>').join("");
 el("quick-pairs").innerHTML=QUICK.map(x=>'<button type="button" data-pair="'+x[1]+'">Dhika · '+esc(x[0])+'</button>').join("");
 document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
 el("quick-pairs").addEventListener("click",e=>{const b=e.target.closest("[data-pair]");if(!b)return;el("person-a").value="dhika";el("person-b").value=b.dataset.pair;show("search");search();});
 el("search-btn").addEventListener("click",search);
 el("query").addEventListener("keydown",e=>{if(e.key==="Enter")search();});
 ["person-a","person-b","episode-select","evidence-mode","reference-mode","topic-mode"].forEach(id=>el(id).addEventListener("change",search));
 el("clear-btn").addEventListener("click",()=>{el("query").value="";el("person-a").value="dhika";el("person-b").value="uncle";el("episode-select").value="all";el("evidence-mode").value="indexed";el("reference-mode").value="all";el("topic-mode").value="all";search();});
 el("export-btn").addEventListener("click",exportSearch);
 el("loadmore-wrap").addEventListener("click",e=>{if(e.target.closest("[data-more]")){limit+=50;renderResults();}});
 el("results").addEventListener("click",e=>{
  const c=e.target.closest("[data-context]");if(c)context(c);
  const r=e.target.closest("[data-reader-link]");if(r){episodeNumber=Number(r.dataset.readerLink);el("reader-episode").value=String(episodeNumber);show("reader");}
 });
 el("episode-nav").addEventListener("click",e=>{const b=e.target.closest("[data-episode]");if(b){episodeNumber=Number(b.dataset.episode);el("reader-episode").value=String(episodeNumber);navEpisodes();show("reader");}});
 el("episode-filter").addEventListener("input",navEpisodes);
 el("reader-episode").addEventListener("change",()=>{episodeNumber=Number(el("reader-episode").value);reader();navEpisodes();});
 el("reader-find").addEventListener("input",reader);
 el("reader-copy").addEventListener("click",exportEpisode);
 el("network-person").addEventListener("change",network);
 el("network-grid").addEventListener("click",e=>{const b=e.target.closest("[data-other]");if(b){el("person-a").value=el("network-person").value;el("person-b").value=b.dataset.other;show("search");search();}});
 navEpisodes();search();
}
function nearby(ep,p,who,span=4){
 for(let k=Math.max(0,p.i-span);k<=Math.min(ep.passages.length-1,p.i+span);k++)
  if(ep.passages[k].kind==="story"&&ep.passages[k].chars.includes(who))return true;
 return false;
}
function pairEvidence(ep,p,a,b,mode){
 if(!a&&!b)return "text";
 if(!a||!b)return p.chars.includes(a||b)?"named character":null;
 const aHere=p.chars.includes(a),bHere=p.chars.includes(b);
 if(aHere&&bHere)return "same paragraph";
 if(mode==="same")return null;
 if(mode==="broad")return aHere||bHere?"one named character":null;
 if(aHere&&nearby(ep,p,b)||bHere&&nearby(ep,p,a))return "nearby named references";
 return null;
}
function settings(){return {phrase:el("query").value.trim(),a:el("person-a").value,b:el("person-b").value,episode:el("episode-select").value,mode:el("evidence-mode").value,reference:el("reference-mode").value,topic:el("topic-mode").value};}
function search(){
 const f=settings();results=[];
 const pairKey=f.a&&f.b&&f.a!==f.b?[f.a,f.b].sort().join("__"):null;
 const pair=pairKey?PAIR_INDEX?.pairs[pairKey]:null;
 const scope=(ep,p,other)=>{
  if(f.episode!=="all"&&String(ep.n)!==f.episode)return false;
  if(f.phrase&&![p.txt,other?.txt||""].some(x=>x.toLocaleLowerCase().includes(f.phrase.toLocaleLowerCase())))return false;
  const ps=other?[p,other]:[p];
  if(f.reference!=="all"&&!ps.some(x=>f.reference==="mentioned"?x.chars.length>0:x.tags.includes(f.reference)))return false;
  if(f.topic!=="all"&&!ps.some(x=>x.tags.includes(f.topic)))return false;
  return true;
 };
 if(pair&&["indexed","same","dialogue","discussed","ambiguous"].includes(f.mode)){
  const add=(items,evidence)=>{
   for(const row of items){
    const ep=library.find(e=>e.n===row[0]);if(!ep)continue;
    const p=ep.archivePassages[row[1]],other=row.length>2?ep.archivePassages[row[2]]:null;
    if(!p||p.kind!=="story"||!scope(ep,p,other))continue;
    results.push({ep,p,other,evidence});
   }
  };
  if(f.mode==="indexed"||f.mode==="same")add(pair.direct,"same-paragraph co-mention");
  if(f.mode==="indexed"||f.mode==="dialogue")add(pair.dialogue,"speaker exchange candidate");
  if(f.mode==="indexed"||f.mode==="discussed")add(pair.thirdParty,"third-party discussion");
  if(f.mode==="ambiguous")add(pair.ambiguousScene||[],"scene transition — unverified exchange");
 }else{
  for(const ep of library){
   if(f.episode!=="all"&&String(ep.n)!==f.episode)continue;
   for(const p of ep.passages){
    if(p.kind!=="story")continue;
    if(!scope(ep,p,null))continue;
    const a=f.a===f.b?f.a:f.a,b=f.a===f.b?"":f.b;
    const evidence=pairEvidence(ep,p,a,b,f.mode==="broad"?"broad":"nearby");
    if(evidence)results.push({ep,p,other:null,evidence:evidence==="nearby named references"?"proximity only — NOT an encounter":evidence});
   }
  }
 }
 results.sort((x,y)=>x.ep.n-y.ep.n||x.p.i-y.p.i||((x.evidence==="same-paragraph co-mention"?0:1)-(y.evidence==="same-paragraph co-mention"?0:1)));
 const name=f.a&&f.b?caps(f.a)+" × "+caps(f.b):caps(f.a||f.b)||"Entire archive";
 el("result-title").textContent=name+" — "+results.length.toLocaleString()+" evidence entries";
 el("result-subtitle").textContent="Exact source text with evidence classes. A mention, dialogue cue, or third-party discussion is NOT a verified physical encounter. No source passage has been removed.";
 results.forEach((r,i)=>r.uiId="match"+i);
 limit=50;renderResults();
}
function hilite(text,q){
 let h=esc(text);if(!q)return h;
 return h.replace(new RegExp("("+rex(esc(q))+")","gi"),"<mark>$1</mark>");
}
function card(x){
 const ep=x.ep,p=x.p,f=settings(),other=x.other;
 const tags=[...new Set([...p.tags,...(other?.tags||[])])].slice(0,7).map(t=>'<span class="pill'+(t==="psychological"?" mental":"")+'">'+esc(t)+"</span>").join("");
 const url=DOC+"?tab="+encodeURIComponent(ep.tabId);
 const secondary=other?'<div class="quote-line" style="margin-top:13px;padding-top:11px;border-top:1px dashed #40546a"><span class="line-id">'+other.id.split("-").pop()+'</span><p class="raw-line">'+hilite(other.raw,f.phrase)+'</p></div>':"";
 return '<article class="result-card"><div class="result-head"><div><span class="episode-chip">'+ep.id+'</span> <span class="episode-text">'+esc(ep.title)+'</span></div><span class="evidence">'+esc(x.evidence)+'</span></div><div class="result-body"><div class="quote-line"><span class="line-id">'+p.id.split("-").pop()+'</span><p class="raw-line">'+hilite(p.raw,f.phrase)+'</p></div>'+secondary+'<div class="pills">'+tags+'</div><div id="ctx-'+x.uiId+'" class="quote-context hidden"></div><div class="result-foot"><div><button class="text-button" data-context="'+p.id+'" data-area="ctx-'+x.uiId+'">+ Source context</button> · <button class="text-button" data-reader-link="'+ep.n+'">Read full episode</button></div><div>'+(p.offset==null?'':'<a href="'+url+'" target="_blank" rel="noopener">Google Doc ↗</a> ')+''+(p.url?'<a href="'+esc(p.url)+'" target="_blank" rel="noopener">Forum post ↗</a>':"")+'</div></div></div></article>';
}
function renderResults(){
 el("results").innerHTML=results.length?results.slice(0,limit).map(card).join(""):'<div class="no-results"><h3>No matching source lines</h3><p>Try broader pair evidence or remove topic and reference filters. No encounter is invented when a match is absent.</p></div>';
 el("loadmore-wrap").innerHTML=results.length>limit?'<button class="load-more" data-more="1">Show 50 more · '+(results.length-limit).toLocaleString()+' remaining</button>':"";
}
function context(button){
 const rec=index.get(button.dataset.context);
 if(!rec)return;
 const area=el(button.dataset.area||("ctx-"+rec.p.id));
 if(!area)return;
 if(!area.classList.contains("hidden")){area.classList.add("hidden");button.textContent="+ Source context";return;}
 const first=Math.max(0,rec.p.i-3),last=Math.min(rec.ep.passages.length,rec.p.i+7);
 area.innerHTML='<div class="section-label">CONTEXT — THREE PARAGRAPHS BEFORE AND AFTER</div>'+rec.ep.passages.slice(first,last).map(p=>'<div class="context-row'+(p.id===rec.p.id?" current":"")+'"><span class="line-id">'+p.id.split("-").pop()+'</span><div class="raw-line">'+hilite(p.raw,settings().phrase)+'</div></div>').join("");
 area.classList.remove("hidden");button.textContent="− Hide context";
}
function download(name,obj){
 const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:"application/json"}));
 const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function exportSearch(){
 const f=settings();
 download("DHIKA_evidence_"+(f.a||"all")+"_"+(f.b||"all")+".json",{
  source:DOC,sourceCorpus:"data/corpus.json",pairIndexVersion:PAIR_INDEX?.schemaVersion,filters:f,matchCount:results.length,
  warning:"Evidence categories are textual. Same-line co-mentions, speaker exchanges and third-party discussions are not proof of physical presence, romantic action, consent or relationship.",
  matches:results.map(({ep,p,other,evidence})=>({
    episode:ep.id,title:ep.title,passageId:p.id,googleDocOffset:p.offset,sourceUrl:p.url,evidence,
    charactersMentioned:p.chars,tags:p.tags,rawText:p.raw,
    supportingPassage:other?{passageId:other.id,rawText:other.raw,googleDocOffset:other.offset,sourceUrl:other.url}:null,
    context:ep.passages.slice(Math.max(0,p.i-3),Math.max(p.i+4,(other?.i||p.i)+2)).map(x=>({passageId:x.id,rawText:x.raw}))
  }))
 });
}
function reader(){
 const ep=library.find(e=>e.n===episodeNumber)||library[0];
 const q=el("reader-find").value.trim();
 el("reader-number").textContent=ep.id;el("reader-title").textContent=ep.title;
 el("reader-detail").textContent=ep.passages.length+" source paragraphs · "+ep.parts+" parts · "+(ep.standaloneReference?"Recovered reference text · source EP69":ep.referenceRecovery?"Google Docs archive + recovered reference text":ep.recoveredForumPart?"Google Docs archive + recovered forum post":"exact Google Docs text");
 const ep01Profile=ep.n===1?'<section class="reader-visual" aria-label="Dhika character reference"><h3>Dhika — Episode 01 visual profile</h3><p>Age: 29 · Height: 5 ft 6 in · Weight: 56 kg</p><p>Proposed fictional bust–waist–hip: 36–28–38 inches (not measured from a photograph; not original source canon).</p><p>Visual reference: brunette hair, expressive face, naturally curvy build. Outfits are illustrative.</p>'+['dhika-ep01-portrait.webp','dhika-reference-saree.webp','dhika-reference-black-dress.webp','dhika-reference-white-top.webp'].map(name=>'<figure class="reader-visual"><img src="./Society-Wives/assets/dhika-ep01/'+name+'" loading="lazy" alt="Dhika visual reference" onerror="this.closest(\'figure\').remove()"></figure>').join("")+'</section>':"";
 const partNav=ep.recoveredForumPart?'<nav aria-label="Episode parts" style="display:flex;gap:12px;flex-wrap:wrap;padding:12px 0">'+ep.passages.filter(p=>p.kind==="part").map(p=>'<button type="button" class="text-button" data-part-jump="'+p.id+'">'+esc(p.txt.split(":")[0])+'</button>').join("")+'</nav>':"";
 el("reader-body").innerHTML=partNav+ep01Profile+ep.passages.map(p=>{
  const mark=q&&p.txt.toLocaleLowerCase().includes(q.toLocaleLowerCase());
  // Image insertions are additive. Source text is never shortened or reworded.
  const image=ep.n!==4?"":p.raw.includes("As soon as Dhika opened the door")
   ?'<figure class="reader-visual"><img src="./Society-Wives/assets/dhika-ep04/dhika-ep04-door-opening.jpg" loading="lazy" alt="Dhika and Chotu at the door, EP04 visual interpretation"><figcaption>Dhika · Episode 04 — Doorway</figcaption></figure>'
   :p.raw.includes("Here my Chotu Babu")&&p.raw.includes("bent down to give it to him")
   ?'<figure class="reader-visual"><img src="./Society-Wives/assets/dhika-ep04/dhika-ep04-lemon-juice.jpg" loading="lazy" alt="Dhika offering a lemon drink to Chotu, EP04 visual interpretation"><figcaption>Dhika · Episode 04 — Lemon juice</figcaption></figure>':"";
  return '<div class="reader-line'+(p.kind==="note"?" note":p.kind==="part"?" part":mark?" matched":"")+'" id="'+p.id+'"><span class="num">'+p.id.split("-").pop()+'</span><div class="source-text">'+hilite(p.raw,q)+'</div>'+(p.url?'<a href="'+esc(p.url)+'" target="_blank" rel="noopener" title="Original source">↗</a>':'<span></span>')+'</div>'+image;
 }).join("");
 el("reader-body").querySelectorAll("[data-part-jump]").forEach(button=>button.addEventListener("click",()=>{
  const target=document.getElementById(button.dataset.partJump);
  if(target){history.replaceState(null,"","#episode="+ep.n+"&paragraph="+target.id);target.scrollIntoView({behavior:"smooth",block:"start"});}
 }));
}
function exportEpisode(){
 const ep=library.find(e=>e.n===episodeNumber);
 if(!ep)return;
 download(ep.id+"_source.json",{id:ep.id,title:ep.title,docTabId:ep.tabId,sourceDoc:DOC,passages:ep.passages.map(p=>({id:p.id,rawText:p.raw,docOffset:p.offset,sourceUrl:p.url,kind:p.kind}))});
}
function network(){
 const a=el("network-person").value,items=[];
 for(const b of Object.keys(CAST)){
  if(b===a)continue;
  const p=PAIR_INDEX?.pairs[[a,b].sort().join("__")];
  if(!p)continue;
  const count=p.counts.coMention+p.counts.speakerExchange+p.counts.thirdPartyDiscussion+(p.counts.sceneTransitionCandidate||0);
  items.push({b,count,counts:p.counts,eps:p.episodes.map(x=>"EP"+String(x).padStart(2,"0"))});
 }
 items.sort((x,y)=>y.count-x.count||x.b.localeCompare(y.b));
 el("network-summary").innerHTML='<div class="network-info"><strong>Relationship evidence, not inferred encounters.</strong> Recovered source portions are available in the reader and broad text search; the original relationship index has not been extended to them. Direct co-mentions, consecutive speaker turns, and third-party discussion are indexed separately. The Twins label requires the literal collective word or BOTH brothers named in one paragraph. Ron is not automatically the same person as John.</div>';
 el("network-grid").innerHTML=items.map(x=>'<button class="network-card" data-other="'+x.b+'"><div class="pair">'+caps(a)+' <strong>×</strong> '+caps(x.b)+'</div><div class="count">'+x.count.toLocaleString()+' evidence entries · '+x.eps.length+' episodes</div><div class="episodes">Same paragraph: '+x.counts.coMention+' · Speaker exchange: '+x.counts.speakerExchange+' · Third-party: '+x.counts.thirdPartyDiscussion+' · Review: '+(x.counts.sceneTransitionCandidate||0)+'<br>'+esc(x.eps.slice(0,14).join(" · "))+(x.eps.length>14?" · …":"")+'</div></button>').join("");
}
function applyReferenceSync(data,sync){
 if(sync?.schema_version!==1||!Array.isArray(sync.blocks))throw Error("Invalid reference recovery data");
 const byEpisode=new Map();
 const ids=new Set();
 let nextEpisode=null;
 for(const block of sync.blocks){
  const ep=data.episodes.find(e=>e.n===block.episode);
  const before=block.before_original_zero_based;
  if(!ep||ep.recoveredInsertion||ep.recoveredForumPart||ep.lines.length!==block.original_episode_row_count||
     !Number.isInteger(before)||before<1||before>ep.lines.length||
     !Array.isArray(block.lines)||!block.lines.length||block.lines.some(line=>typeof line!=="string")||
     typeof block.label!=="string"||typeof block.source_url!=="string"||ids.has(block.id))
    throw Error("Invalid recovery anchor: "+block.id);
  ids.add(block.id);
  // Reference EP69 is the start of a separate episode in the local numbering.
  if(block.id==="SYNC-29"){
   if(block.episode!==41||block.source_raw_first_line!==13917||block.source_raw_last_line!==14045||block.lines.length!==129||nextEpisode||data.episodes.some(e=>e.n===42))throw Error("Invalid EP42 source mapping");
   const title="Mexico Day 1 — Exciting Adventures - Part 1: The Beginning";
   nextEpisode={n:42,id:"EP42",title,tabId:null,parts:1,referenceRecovery:true,standaloneReference:true,lines:[["EP 42 — "+title+"\n",null,null],["Source: "+block.source_url+"\n",null,block.source_url],...block.lines.map(line=>[line+"\n",null,block.source_url])]};
   continue;
  }
  if(!byEpisode.has(ep))byEpisode.set(ep,[]);
  byEpisode.get(ep).push(block);
 }
 // Validate the entire manifest before mutating any episode.
 for(const [ep,blocks] of byEpisode){
  ep.referenceOriginalCount=ep.lines.length;
  ep.referenceInsertions=[];
  for(const block of blocks){
   const start=ep.lines.length;
   const source=block.source_url;
   const rows=[[block.label+"\n",null,null],["Source: "+source+"\n",null,source],...block.lines.map(line=>[line+"\n",null,source])];
   ep.lines.push(...rows);
   ep.referenceInsertions.push({start,count:rows.length,before:block.before_original_zero_based});
   ep.parts+=1;
  }
  ep.recoveredForumPart=true;
  ep.referenceRecovery=true;
 }
 if(nextEpisode)data.episodes.push(nextEpisode);
}
async function start(){
 try{
  // Recovered forum posts that are missing from the Google Docs archive. Each is appended after the episode's last original paragraph.
  const RECOVERED_PARTS=[
   {n:26,prefix:"EP26P2",file:"EP26_Part2_story.txt",rows:118,title:"Part 2: Raj's Birthday Party",url:"https://xossipy.com/thread-45358-post-4815494.html"},
   {n:27,prefix:"EP27P2",file:"EP27_Part2_story.txt",rows:166,title:"Part 2: Movie date with Chotu; drenching cheeks",url:"https://xossipy.com/thread-45358-post-4825938.html"},
   {n:28,prefix:"EP28P2",file:"EP28_Part2_story.txt",rows:105,title:"Part 2: Sexcapades with the twins part 2 - Day 1 (continued)",url:"https://xossipy.com/thread-45358-post-4845311.html"},
   // EP23 Part 1B is stored at the end to preserve IDs, then displayed before the original Part 2.
   {n:23,prefix:"EP23P1B",file:"EP23_Part1B_story.txt",rows:251,beforePart:2,title:"Part 1B: Swiss Day 5 night (forum post #520)",url:"https://xossipy.com/thread-45358-post-4772554.html"}
  ];
  const [response,pairResponse,...recoveredResponses]=await Promise.all([fetch("./data/corpus.json",{cache:"no-cache"}),fetch("./data/pair_evidence_v2.json",{cache:"no-cache"}),...RECOVERED_PARTS.map(part=>fetch("./data/"+part.file,{cache:"no-cache"}).catch(()=>null))]);
  // Episode reading requires only corpus.json. An optional pair index outage
  // must never prevent readers from opening original episodes.
  if(!response.ok)throw Error("Archive HTTP "+response.status);
  const data=await response.json();
  if(pairResponse.ok){
   try{
    const pairs=await pairResponse.json();
    if(pairs.summary?.paragraphs===10450&&Object.keys(pairs.pairs||{}).length===210)PAIR_INDEX=pairs;
    else console.warn("Pair index integrity check failed; original episodes remain available");
   }catch(error){console.warn("Pair index parse failed; original episodes remain available",error);}
  }else console.warn("Pair index HTTP "+pairResponse.status+"; original episodes remain available");
  // Append the recovered forum posts without changing any original archive paragraph IDs.
  for(const [k,part] of RECOVERED_PARTS.entries()){
   const partResponse=recoveredResponses[k];
   if(partResponse?.ok){
    try{
     const source=await partResponse.text();
     const rowPattern=new RegExp("^"+part.prefix+" L(\\d+) (.*)$");
     const rows=source.split(/\r?\n/).map(line=>line.match(rowPattern)).filter(Boolean);
     const ep=data.episodes.find(e=>e.n===part.n);
     if(!ep||rows.length!==part.rows||rows.some((row,i)=>Number(row[1])!==i+1))throw Error("EP"+part.n+" recovered part source numbering mismatch");
     if(part.beforePart){
      const before=ep.lines.findIndex(row=>row[0].startsWith("Part "+part.beforePart+":"));
      if(before<0)throw Error("Recovered part insertion heading missing");
      ep.recoveredInsertion={start:ep.lines.length,count:rows.length+2,before};
     }
     ep.lines.push([part.title+"\n",null,null],["Source: "+part.url+"\n",null,part.url],...rows.map(row=>[row[2]+"\n",null,part.url]));
     ep.parts+=1;
     ep.recoveredForumPart=true;
    }catch(error){console.warn("EP"+part.n+" Part 2 could not be loaded",error);}
   }else console.warn("EP"+part.n+" Part 2 source unavailable");
  }
  try{
   const syncResponse=await fetch("./data/source_sync.json",{cache:"no-cache"});
   if(!syncResponse.ok)throw Error("Reference sync HTTP "+syncResponse.status);
   applyReferenceSync(data,await syncResponse.json());
  }catch(error){console.warn("Supplemental reference unavailable; original archive preserved",error);}
  library=parseArchive(data);
  if(library.length!==41&&library.length!==42)throw Error("Incomplete archive: "+library.length+" episodes");
  el("loading").classList.add("hidden");el("search-view").classList.remove("hidden");
  setup();
  const ep=(location.hash.match(/episode=(\d+)/)||[])[1];
  if(ep&&library.some(x=>x.n===Number(ep))){
   episodeNumber=Number(ep);el("reader-episode").value=ep;show("reader");
   const paragraph=(location.hash.match(/paragraph=(EP[0-9]{2}-P[0-9]{4})/)||[])[1];
   if(paragraph){requestAnimationFrame(()=>{
    const line=document.getElementById(paragraph);
    if(line){line.classList.add("timeline-target");line.scrollIntoView({behavior:"instant",block:"center"});}
   });}
  }
 }catch(e){
  el("loading").innerHTML='<h2>Could not load source archive</h2><p>'+esc(e.message)+'</p><p>Ensure GitHub Pages is enabled for main / (root).</p>';
  console.error(e);
 }
}
start();