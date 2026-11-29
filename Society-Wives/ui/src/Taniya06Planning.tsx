import {openPage,useData} from './lib';

type Beat={id:string;label:string;action:string};
type Scene={id:string;order:number;date:string;start:string|null;end:string|null;title:string;location:string;characters:string[];mentions?:string[];status:string;beats:Beat[]};
type TaniyaPlan={title:string;status:string;mode:string;scenes:Scene[];canonLocks:string[];groups:Record<string,{members:string[];role:string;cadence:string}>;excludedFromActiveEpisode06FemaleCoworkers:string[];historicalOfficeWomenPreserved:Record<string,string>;schedulePolicies:string[];futureAuthorDirection:Record<string,string>;authorApproval20261127?:Record<string,string>};
const displayDate=(d:string)=>d==='2026-01-03'?'Saturday · 3 January':d==='2026-01-04'?'Sunday · 4 January':'Monday · 5 January';
const time=(s:Scene)=>s.start&&s.end?s.start+'–'+s.end:'Unscheduled / future hold';
const label=(s:string)=>s.replace(/_/g,' ').toLowerCase();
export default function Taniya06Planning(){
 const {data:plan,loading,error}=useData<TaniyaPlan>('episode-06-taniya-plan.json');
 return <main className="page-width" id="taniya-episode06-plot">
  <header className="section-intro"><span className="eyebrow">Society Wives · Story Plot · Episode 06</span>
   <h1>Taniya · 3–5 January · Trainer, study groups &amp; CA office</h1>
   <p>Working Episode 06 schedule, updated with Taniya × Vivek's author-directed Day 1 first kiss, Day 2 Beat 02 stopping point, Day 3 pending morning session and the class break after it. The older EP06 beat sheet remains available below as historical planning, not automatically completed prose. Karan–Aman and Ayaan–Armaan study threads remain separate and unchanged.</p>
  </header>
  <div className="chapter-controls">
   <button className="button primary" type="button" onClick={()=>openPage('sw-timeline',{date:'2026-01-03'})}>Global Timeline · 3 Jan →</button>
   <button className="button subtle" type="button" onClick={()=>openPage('planning',{lead:'taniya',part:'05'})}>Earlier Episode 05 plot →</button>
   <a className="button subtle" href="https://github.com/developer-fandom-rush/DHIKA_STORY/blob/main/Society-Wives/source-vault/ep05-taniya-jan02.json" target="_blank" rel="noreferrer">Original Taniya EP05 source →</a>
  </div>
  {loading&&<p role="status">Loading Taniya Episode 06 plot…</p>}
  {error&&<p role="alert" className="error">Could not load Taniya Episode 06 plot: {error}</p>}
  {plan&&<>
   <section className="episode-plan-card" id="tan06-status">
    <h2>Planning status and source boundary</h2>
    <p><strong>{label(plan.status)}</strong></p>
    <p>Uncle and Gopal discoveries in Episode 05 were real. The later Gopal/Mahendra continuation was a dream. No separate Uncle fantasy is written into Saturday's first scene. Taniya remains Aditya's fiancée, not his wife.</p>
    <p>Vivek Rao (30, trainer) and Vivek Suri (55, CA senior partner) are distinct adults. Their appointments remain separate.</p>
   </section>
   <section className="episode-plan-card" id="taniya-vivek-current-continuity">
    <h2>Latest continuity · Vivek Day 1–3, then training break</h2>
    <p><strong>Saturday 3 January — Day 1:</strong> Taniya and Vivek's first passionate kiss is an author-directed working-plot addition. Private-clothing/fitness source setup remains; no other sexual action is inferred from the first kiss.</p>
    <p><strong>Sunday 4 January — Day 2:</strong> Saved working scene ends after <strong>Beat 02 at approximately 05:12 AM</strong>. Beat 01 is the greeting kiss. Beat 02 compares a brief kiss with a longer mutual kiss and Taniya initiates and states her preference. The generated visual references and conversation are preserved in the linked Google Doc. Previously proposed Beats 03–07 are <strong>not completed scenes</strong>; the older 05:45 training slot below is historical, not an extra encounter.</p>
    <p><strong>Monday 5 January — Day 3:</strong> Existing 05:00–05:45 AM training slot and the editor-proposed “Morning Secret” direction remain <strong>unwritten / open for approval</strong>. Do not treat its suggested kissing, outfit or routine as an already completed event.</p>
    <p><strong>From Tuesday 6 January:</strong> <strong>Classes on break until the author decides when and how they resume.</strong> The old Day 4–15 working titles are future ideas, <strong>not appointments</strong>. No automatic daily Vivek visit is scheduled.</p>
    <p className="source-note">Detailed author-worked beats and concept images: <a href="https://docs.google.com/document/d/1oitHtN4K_O7OTP_aciNcN7bB9LMMpH-OspHLX4v9MAk/edit?tab=t.bqejtl1pg9w0" target="_blank" rel="noreferrer">Taniya × Vivek master document · Tab 12 ↗</a>. This UI is the plot/continuity view, <strong>not the published prose Reader</strong>.</p>
    <p><button className="button subtle" type="button" onClick={()=>openPage('sw-timeline',{date:'2026-01-04'})}>See Day 2 stop in Global Timeline →</button></p>
   </section>
   <section className="episode-plan-card" id="taniya-chotu-replanning">
    <h2>Next discussion · Taniya × Guddu, then Punit</h2>
    <p>After Day 1–2's new romantic history and the pending Day 3 session, Taniya's choices and expectations for both Chotu visitors need re-planning. <strong>Do not simply recycle the old two reversals.</strong></p>
    <p><strong>Author-directed structure stays:</strong> same Tower C home; <strong>Guddu (society helper) first</strong>; he leaves completely before <strong>Punit (CA-office junior)</strong> visits alone. Original maroon-and-gold outfit for the two evening encounters; no overlap, invented work errands or shared private knowledge.</p>
    <p><strong>Date is not locked:</strong> Wednesday <strong>7 January</strong> is a candidate; the older Google Doc suggested Saturday 10 January. Weekday CA shift, independent visitor availability and Soniya/Rahul return must be reconciled. Neither kiss nor other physical outcome is approved for these solo visits yet.</p>
    <p className="source-note">Original solo-visit working setup: <a href="https://docs.google.com/document/d/1oitHtN4K_O7OTP_aciNcN7bB9LMMpH-OspHLX4v9MAk/edit?tab=t.yjpo692qldcn" target="_blank" rel="noreferrer">Taniya × Guddu/Punit · Tab 11 ↗</a>.</p>
    <p><button className="button subtle" type="button" onClick={()=>openPage('sw-timeline',{date:'2026-01-07'})}>See Chotu re-plan marker in Global Timeline →</button></p>
   </section>
   {plan.authorApproval20261127&&<section className="episode-plan-card" id="tan06-author-approved-pair-logic">
    <h2>Approved pair logic · separate purposes and reactions</h2>
    <p><strong>Approval scope:</strong> {plan.authorApproval20261127.scope}</p>
    <p><strong>Karan:</strong> {plan.authorApproval20261127.karanAccident}</p>
    <p><strong>Aman's independent motive:</strong> {plan.authorApproval20261127.karanAman}</p>
    <p><strong>Ayaan &amp; Armaan:</strong> {plan.authorApproval20261127.ayaanArmaan}</p>
   </section>}
   <section className="episode-plan-card" id="tan06-three-days">
    <h2>Original three-day source beat sheet (older Vivek outline)</h2>
    <p className="muted">This section preserves the older Episode 06 source. For Vivek's current first-kiss, Day 2 stop point, Day 3 open status and class break, use the latest-continuity card above instead.</p>
    {['2026-01-03','2026-01-04','2026-01-05'].map((d,i)=><details className="episode-outline" key={d} open={i===0}>
     <summary><strong>{displayDate(d)}</strong> · {plan.scenes.filter(x=>x.date===d).length} scene markers</summary>
     {plan.scenes.filter(x=>x.date===d).map(s=><article className="encounter-card" key={s.id} id={s.id}>
      <h3>{time(s)} · {s.title}</h3>
      <p className="muted"><strong>{s.location}</strong> · {label(s.status)}</p>
      <p><strong>Participants:</strong> {s.characters.length?s.characters.join(' · '):'None booked; future academic contact only'}</p>
      <ol>{s.beats.map(b=><li key={b.id}><strong>{b.label}:</strong> {b.action}</li>)}</ol>
     </article>)}
    </details>)}
   </section>
   <section className="episode-plan-card" id="tan06-groups">
    <h2>Study groups and recurring sessions</h2>
    {Object.entries(plan.groups).map(([k,g])=><article className="encounter-card" key={k}>
     <h3>{g.members.join(' · ')}</h3>
     <p>{g.role}</p><p className="muted"><strong>Cadence:</strong> {g.cadence}</p>
    </article>)}
   </section>
   <section className="episode-plan-card" id="tan06-office-women">
    <h2>Office women · preserved history, not newly activated</h2>
    <p>Per author direction, there are no new female CA colleague scenes in Taniya Episode 06. Existing names in earlier manuscripts are preserved and are <strong>not</strong> replaced by invented colleagues or new portraits.</p>
    {Object.entries(plan.historicalOfficeWomenPreserved).map(([n,h])=><p key={n}><strong>{n}:</strong> {h}</p>)}
   </section>
   <section className="episode-plan-card" id="tan06-boundaries"><h2>Timing and continuity rules</h2>
    <ul>{plan.schedulePolicies.map((s,i)=><li key={i}>{s}</li>)}</ul>
    <p className="muted">No final prose or image assets are added by this episode plan. The Sunday Karan–Aman crossover remains conditional on the five-lead availability gate.</p>
   </section>
  </>}
 </main>;
}
