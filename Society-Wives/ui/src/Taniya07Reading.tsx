import { openPage, useData } from './lib';

type TaniyaScene={
 id:string;title:string;date:string;time:string;place:string;raw:string;notes:string[];
};
type TaniyaSource={
 title:string;subtitle:string;status:string;publicationNote:string;sourceDocument:string;
 scenes:TaniyaScene[];handover:string[];
};
const go=(scene?:string)=>openPage('reading',{episode:'07',character:'taniya',scene});

export default function Taniya07Reading({scene}:{scene:string|null}){
 const {data,loading,error}=useData<TaniyaSource>('episode-07-taniya-reader-working.json');
 const scenes=data?.scenes||[];
 const selected=scenes.find(s=>s.id===scene)||scenes[0];
 const index=scenes.findIndex(s=>s.id===selected?.id);
 return <main className="page-width ep0607-reader" id="episode-07-taniya-working-reader">
  <header className="section-intro">
   <span className="eyebrow">Society Wives · Taniya · Episode 07 · Mature working fiction</span>
   <h1>Episode 07 · {data?.title||'Two Personal Visits'}</h1>
   <p>{data?.subtitle||'Guddu first; Punit second — separately and at Taniya’s home.'}</p>
  </header>
  <p className="source-note"><strong>READER-VISIBLE WORKING DRAFT — AUTHOR REVIEW, NOT FINAL CANON.</strong> {data?.publicationNote||'The source is loading.'}</p>
  <p className="source-note"><strong>Proof of original source:</strong> <a href="https://github.com/developer-fandom-rush/DHIKA_STORY/blob/main/Society-Wives/episode-07-taniya-reader-working.json" target="_blank" rel="noreferrer">Reader's exact GitHub JSON ↗</a> · <a href="https://docs.google.com/document/d/1oitHtN4K_O7OTP_aciNcN7bB9LMMpH-OspHLX4v9MAk/edit?tab=t.yjpo692qldcn" target="_blank" rel="noreferrer">Taniya · Google Doc Tab 11 / author-review handover ↗</a>.</p>
  <div className="perspective-tabs" role="group" aria-label="Choose Taniya scene">
   {scenes.map((s,i)=><button key={s.id} type="button" className={s.id===selected?.id?'selected':''} aria-pressed={s.id===selected?.id} onClick={()=>go(s.id)}>{i===0?'Guddu · society':'Punit · CA office'}</button>)}
   <button type="button" onClick={()=>openPage('planning',{lead:'taniya',part:'06'})}>Earlier Episode 06 · plot</button>
  </div>
  {loading&&<p role="status">Loading Taniya Episode 07 working story…</p>}
  {error&&<p role="alert" className="error">Taniya Episode 07 source unavailable: {error}</p>}
  {data&&<div className="reader-layout">
   <aside className="scene-sidebar">
    <p className="aside-title">Taniya · two separate private visits</p>
    {scenes.map((s,i)=><button type="button" key={s.id} className={'scene-link'+(s.id===selected?.id?' active':'')} aria-pressed={s.id===selected?.id} onClick={()=>go(s.id)}>
     <span>Scene {i+1}<small className="ep03-scene-name">{s.title}</small></span>
    </button>)}
    <p className="source-note">Original maroon-and-gold outfit in both scenes. Guddu fully exits before Punit arrives. No joint scene.</p>
   </aside>
   <article className="reading-surface prose-exact">
    {selected&&<>
     <div className="story-toolbar"><span>Taniya · EP07 · Scene {index+1} of {scenes.length}</span><span>Working prose</span></div>
     <div className="source-scene ep0607-story-prose">
      <h2>{selected.title}</h2>
      <p className="ep0607-when">{selected.date} · {selected.time} · {selected.place}</p>
      {selected.raw.split(/\n\s*\n/).filter(Boolean).map((para,j)=>
       para.startsWith('[AUTHOR REVIEW')?<p key={j} className="source-note"><strong>{para}</strong></p>
       :<p key={j} className="ep03-paragraph" style={{whiteSpace:'pre-wrap'}}>{para}</p>)}
      {selected.notes.length>0&&<details className="source-footnote"><summary>Scene continuity and approval gates</summary>
       {selected.notes.map((n,j)=><p key={j}>{n}</p>)}
      </details>}
     </div>
     <div className="chapter-controls">
      <button className="button subtle" type="button" onClick={()=>index>0?go(scenes[index-1].id):openPage('planning',{lead:'taniya',part:'06'})}>← {index>0?'Previous scene':'EP06 planning'}</button>
      <span>Scene {index+1} / {scenes.length} · NOT FROZEN</span>
      <button className="button primary" type="button" onClick={()=>index<scenes.length-1?go(scenes[index+1].id):openPage('planning',{lead:'taniya',part:'06'})}>{index<scenes.length-1?'Next private encounter →':'Review previous timeline →'}</button>
     </div>
    </>}
   </article>
  </div>}
  {data&&<details className="source-footnote"><summary>Grok handover / author approval checklist</summary>
   {data.handover.map((h,i)=><p key={i}>{h}</p>)}
  </details>}
 </main>;
}
