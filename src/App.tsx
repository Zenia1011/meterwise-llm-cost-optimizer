import {useEffect,useMemo,useState} from 'react'; import {models} from './data'; import {calculateLine,money} from './engine'; import type {Workload,Task,Quality} from './types'; import {extractionSchema,intakeSchema} from './validate';
const fresh=():Workload=>({id:crypto.randomUUID(),provider:'OpenAI',modelId:'gpt-5.6-terra',requests:100000,inputTokens:1200,outputTokens:300,task:'chat',quality:'good',repeated:.3,batch:.2,cacheHitRate:0,routableShare:0});
const tasks:Task[]=['chat','classification','summarisation','code','rag','agentic'];
function App(){
 const [lines,setLines]=useState<Workload[]>(()=>{try{const stored=JSON.parse(localStorage.getItem('meterwise-lines')||'null');if(!Array.isArray(stored)||!stored.length)return [fresh()];return stored.map((w:Partial<Workload>)=>({...fresh(),...w,id:typeof w.id==='string'?w.id:crypto.randomUUID(),cacheHitRate:typeof w.cacheHitRate==='number'&&Number.isFinite(w.cacheHitRate)?w.cacheHitRate:0,routableShare:typeof w.routableShare==='number'&&Number.isFinite(w.routableShare)?w.routableShare:0}));}catch{return [fresh()]}});
 const [plain,setPlain]=useState(''); const [notice,setNotice]=useState(''); const [email,setEmail]=useState(''); const [company,setCompany]=useState(''); const [role,setRole]=useState('engineering'); const [spendBand,setSpendBand]=useState('unknown');
 useEffect(()=>localStorage.setItem('meterwise-lines',JSON.stringify(lines)),[lines]);
 useEffect(()=>{
  const reportId=new URLSearchParams(location.search).get('report');
  if(!reportId)return;
  if(!/^[0-9a-f-]{36}$/i.test(reportId)){setNotice('This share link is invalid.');return;}
  let active=true;
  fetch('/api/reports?id='+encodeURIComponent(reportId)).then(async response=>{
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||'Could not load this report.');
   const parsed=intakeSchema.safeParse({workloads:payload.workloads});
   if(!parsed.success)throw new Error('The saved report contains invalid workload data.');
   if(active){
    setLines(parsed.data.workloads.map(w=>({...w,id:crypto.randomUUID(),provider:models.find(m=>m.id===w.modelId)?.provider??w.provider})));
    setNotice('Shared report loaded. Workload details are editable; no lead contact details are included.');
   }
  }).catch(error=>{if(active)setNotice(error instanceof Error?error.message:'Could not load this report.');});
  return()=>{active=false;};
 },[]);
 const results=useMemo(()=>lines.map(calculateLine),[lines]);
 const total=results.reduce((s,r)=>s+r.current,0), optimized=results.reduce((s,r)=>s+r.optimized,0), saved=total-optimized, additionalSpend=Math.max(0,optimized-total); const leverTotals=results.reduce<Record<string,number>>((totals,result)=>{for(const lever of result.levers)totals[lever.name]=(totals[lever.name]||0)+lever.saved;return totals;},{});
 const contribution=Object.entries(leverTotals).filter(([,amount])=>amount>0).sort((a,b)=>b[1]-a[1]);
 const maxContribution=Math.max(1,...contribution.map(([,amount])=>amount));
 function patch(id:string,p:Partial<Workload>){setLines(old=>old.map(x=>x.id===id?{...x,...p}:x))}
 async function parsePlain(){
  try {
   const response=await fetch('/api/intake',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:plain})});
   if(response.ok){
    const parsed=extractionSchema.safeParse(await response.json());
    if(parsed.success){
     const drafts=parsed.data.workloads.map(item=>{
      const fallback=fresh();
      const provider=item.provider&&models.some(m=>m.provider===item.provider)?item.provider:fallback.provider;
      const candidates=models.filter(m=>m.provider===provider);
      const selected=candidates.find(m=>m.id===item.modelId)??candidates[0]??models[0];
      return {...fallback,provider,modelId:selected.id,requests:item.requests??fallback.requests,inputTokens:item.inputTokens??fallback.inputTokens,outputTokens:item.outputTokens??fallback.outputTokens,task:item.task??fallback.task,quality:item.quality??fallback.quality,repeated:item.repeated??fallback.repeated,batch:item.batch??fallback.batch,cacheHitRate:item.cacheHitRate??fallback.cacheHitRate,routableShare:item.routableShare??fallback.routableShare};
     });
     setLines(drafts);
     const inferred=parsed.data.workloads.flatMap(x=>x.inferred);
     const questions=parsed.data.clarifyingQuestions;
     setNotice('AI draft created. Review all values before using the estimate.'+(inferred.length?' Inferred fields: '+[...new Set(inferred)].join(', ')+'.':'')+(questions.length?' Clarify: '+questions.join(' '):''));
     return;
    }
   }
  } catch {/* deterministic fallback below */}
  const nums=[...plain.matchAll(/[0-9,.]+[ ]*(?:k|m)?/gi)].map(m=>{let n=parseFloat(m[0].replace(/,/g,''));if(/m/i.test(m[0]))n*=1e6;else if(/k/i.test(m[0]))n*=1e3;return n});
  const next=fresh(); if(nums[0])next.requests=nums[0]; if(/classif|tag|extract/i.test(plain))next.task='classification'; if(/summari/i.test(plain))next.task='summarisation'; if(/code/i.test(plain))next.task='code';
  setLines([next]);setNotice('AI intake unavailable; created a local draft instead. Review every field manually.');
 }
 async function share(){
  try {
   const response=await fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({workloads:lines})});
   const result=await response.json();
   if(!response.ok||!result.id){setNotice(result.error||'Report sharing is not configured.');return}
   const url=new URL('/api/share',location.origin);url.searchParams.set('report',result.id);
   const appUrl=new URL('/',location.origin);appUrl.searchParams.set('report',result.id);history.replaceState(null,'',appUrl.toString());
   await navigator.clipboard?.writeText(url.toString());
   setNotice('Private-field-free report link copied. Anyone with the link can view its workload details.');
  } catch {setNotice('Report sharing is unavailable. Configure Supabase report storage first.');}
 }
 async function saveLead(){
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setNotice('Enter a valid email address.');return}
  try {
   let reportId=new URLSearchParams(location.search).get('report');
   if(!reportId){
    const reportResponse=await fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({workloads:lines})});
    const reportData=await reportResponse.json();
    if(!reportResponse.ok||!reportData.id){setNotice(reportData.error||'Could not create a shareable report.');return}
    reportId=reportData.id;
    const reportUrl=new URL(location.href);reportUrl.search='';reportUrl.searchParams.set('report',String(reportId));history.replaceState(null,'',reportUrl.toString());
   }
   const reportUrl=new URL('/api/share',location.origin);reportUrl.searchParams.set('report',String(reportId));
   const response=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,company,role,spendBand,reportUrl:reportUrl.toString()})});
   const result=await response.json();
   setNotice(result.message||(result.saved?(result.emailSent?'Report saved and confirmation email sent.':'Report saved; confirmation email was not sent.'):(result.error||'Lead capture is unavailable.')));
  } catch {setNotice('Lead capture is unavailable. Your information was not confirmed as saved.');}
 }
 return <main><nav><div className="brand"><span className="mark">M</span> meterwise</div><span className="navtag">LLM COST OPTIMIZER</span><a href="#how">How it works ↗</a></nav>
 <section className="hero"><div className="eyebrow">YOUR LLM BILL, DECODED</div><h1>Spend less on AI.<br/><em>Keep the quality.</em></h1><p>Model-by-model cost analysis for the workloads you actually run. Find the savings hiding in your API bill.</p><div className="hero-pills"><span>✦ No login required</span><span>◷ Takes 2 minutes</span><span>↗ Shareable report</span></div></section>
 <section className="workspace"><div className="section-head"><div><div className="eyebrow">01 / YOUR WORKLOAD</div><h2>What are you running?</h2><p>Describe it naturally or fill in the details below. Estimates use dated text-token list rates plus only the batch, cache, routing and commitment assumptions shown below.</p></div><button className="add" onClick={()=>setLines(x=>[...x,fresh()])}>＋ Add workload</button></div>
 <div className="plain"><label htmlFor="plain">PLAIN-ENGLISH INTAKE <span>OPTIONAL</span></label><textarea id="plain" value={plain} onChange={e=>setPlain(e.target.value)} placeholder="e.g. We run a support bot, 80k chats/month, around 2k input and 400 output tokens. 30% shared system prompt..."/><button onClick={parsePlain} disabled={!plain.trim()}>Create draft from description →</button><small>AI extraction when server credentials are configured; otherwise uses a local draft fallback. Confirm every inferred field.</small></div>
 {lines.map((w,i)=><article className="workload" key={w.id}><div className="workload-top"><b>Workload {String(i+1).padStart(2,'0')}</b>{lines.length>1&&<button className="remove" onClick={()=>setLines(x=>x.filter(y=>y.id!==w.id))}>Remove ×</button>}</div><div className="fields">
 <Field label="PROVIDER"><select value={w.provider} onChange={e=>{const p=e.target.value;const m=models.find(x=>x.provider===p)!;patch(w.id,{provider:p,modelId:m.id})}}>{[...new Set(models.map(m=>m.provider))].map(p=><option key={p}>{p}</option>)}</select></Field>
 <Field label="CURRENT MODEL"><select value={w.modelId} onChange={e=>patch(w.id,{modelId:e.target.value,provider:models.find(m=>m.id===e.target.value)!.provider})}>{models.filter(m=>m.provider===w.provider).map(m=><option value={m.id} key={m.id}>{m.name}</option>)}</select></Field>
 <Field label="REQUESTS / MONTH"><input type="number" min="0" value={w.requests} onChange={e=>patch(w.id,{requests:+e.target.value})}/></Field>
 <Field label="INPUT TOKENS / REQUEST"><input type="number" min="0" value={w.inputTokens} onChange={e=>patch(w.id,{inputTokens:+e.target.value})}/></Field>
 <Field label="OUTPUT TOKENS / REQUEST"><input type="number" min="0" value={w.outputTokens} onChange={e=>patch(w.id,{outputTokens:+e.target.value})}/></Field>
 <Field label="TASK TYPE"><select value={w.task} onChange={e=>patch(w.id,{task:e.target.value as Task})}>{tasks.map(t=><option value={t} key={t}>{t}</option>)}</select></Field>
 <Field label="QUALITY REQUIREMENT"><select value={w.quality} onChange={e=>patch(w.id,{quality:e.target.value as Quality})}><option value="frontier">Must stay frontier</option><option value="good">Good enough is fine</option><option value="cheapest">Cheapest that works</option></select></Field>\n <Field label="BATCH-ELIGIBLE TRAFFIC (%)"><input type="number" min="0" max="100" value={Math.round(w.batch*100)} onChange={e=>patch(w.id,{batch:Math.min(100,Math.max(0,+e.target.value))/100})}/></Field>\n <Field label="REPEATED PREFIX SHARE (%)"><input type="number" min="0" max="100" value={Math.round(w.repeated*100)} onChange={e=>patch(w.id,{repeated:Math.min(100,Math.max(0,+e.target.value))/100})}/></Field>
 <Field label="OBSERVED CACHE-HIT RATE (%)"><input type="number" min="0" max="100" value={Math.round(w.cacheHitRate*100)} onChange={e=>patch(w.id,{cacheHitRate:Math.min(100,Math.max(0,+e.target.value))/100})}/></Field>
 <Field label="QUALITY-VALIDATED ROUTABLE TRAFFIC (%)"><input type="number" min="0" max="100" value={Math.round(w.routableShare*100)} onChange={e=>patch(w.id,{routableShare:Math.min(100,Math.max(0,+e.target.value))/100})}/></Field>
 
 </div></article>)}
 {notice&&<div className="notice" role="status">{notice}</div>}
 </section>
 <section className="results"><div className="eyebrow">02 / YOUR ESTIMATE</div><h2>The opportunity in your stack.</h2><div className="summary"><Metric label="CURRENT MONTHLY SPEND" value={money(total)}/><Metric label="OPTIMIZED ESTIMATE" value={money(optimized)} green/><Metric label="POTENTIAL ANNUAL SAVINGS" value={money(Math.max(0,saved)*12)} green/></div>{additionalSpend>0&&<div className="notice" role="status"><b>Quality-tier cost increase:</b> The selected quality requirements raise estimated spend by {money(additionalSpend)}/month compared with the current models. Review the recommended models and quality tiers before switching.</div>}{total<50&&<div className="notice" role="status"><b>Low-spend alert:</b> Your estimated current monthly spend is under $50. Model switching may save less than the engineering time needed to implement and validate it.</div>}{total>=50&&saved<50&&<div className="notice" role="status"><b>Efficiency alert:</b> Estimated savings are under $50/month. Your current model mix may already be cost-efficient for the selected quality tiers.</div>}{saved>1000&&<div className="meterline-cta"><b>Potential savings exceed $1,000/month.</b><p>Consider discussing a committed-capacity quote with Meterline. The 20% commitment scenario shown here is an assignment assumption, not a confirmed offer.</p></div>}<div className="contribution" role="img" aria-label="Estimated monthly savings contribution by optimization lever"><h3>Monthly savings contribution</h3>{contribution.length===0?<p>No positive savings identified for the current workload assumptions.</p>:contribution.map(([name,amount])=><div className="contribution-row" key={name}><div><span>{name}</span><b>{money(amount)}</b></div><div className="bar-track"><div className="bar-fill" style={{width:(amount/maxContribution*100)+'%'}}/></div></div>)}<small>Bars show sequential estimates: model selection, eligible batch, measured cache hits on non-batch traffic, quality-validated routing, then the illustrative commitment assumption.</small></div><p className="disclaimer">Illustrative estimate using standard text-token list prices checked on 16 Dec 2026. Actual bills vary by context length, caching, batch/priority tier, region, modality and provider terms. Model tiers are provisional; validate quality on your own evaluation set before switching.</p>
 {results.map((r,i)=><article className="result-card" key={r.line.id}><div className="result-head"><div><span className="eyebrow">WORKLOAD {i+1}</span><h3>{r.line.provider} · {models.find(m=>m.id===r.line.modelId)?.name}</h3></div><div className="saving">{money(r.savings)}<small>/ month estimated savings</small></div></div><div className="recommend"><span>RECOMMENDED MODEL</span><b>{r.recommended.name}</b><p>{r.reason}</p></div><div className="options">{r.options.map(m=><div key={m.id}><b>{m.name}</b><span>{money(r.line.requests/1e6*(r.line.inputTokens*m.input+r.line.outputTokens*m.output))}/mo</span><small>{m.taskTiers?.[r.line.task]===3?'Frontier':m.taskTiers?.[r.line.task]===2?'Mid-tier':'Economy'} · provisional · {m.id===r.recommended.id?'lowest estimated price in tier':m.taskTiers?.[r.line.task]===3?'higher-quality candidate; validate added cost':'alternative price/quality balance'}</small></div>)}</div><h4>Where the savings come from</h4>{r.levers.map(l=><div className="lever" key={l.name}><span>{l.name}<small>{l.note}</small></span><b>{money(l.saved)}</b></div>)}</article>)}
 <div className="share"><div><div className="eyebrow">03 / SAVE & SHARE</div><h3>Make the numbers useful.</h3><p>Save your report or share a sanitized estimate with your team.</p></div><div className="lead"><input aria-label="Email address" type="email" placeholder="you@company.com" value={email} onChange={e=>setEmail(e.target.value)}/><input aria-label="Company name (optional)" placeholder="Company (optional)" value={company} onChange={e=>setCompany(e.target.value)}/><select aria-label="Your role" value={role} onChange={e=>setRole(e.target.value)}><option value="founder">Founder</option><option value="engineering">Engineering</option><option value="product">Product</option><option value="finance">Finance</option><option value="other">Other</option></select><select aria-label="Monthly LLM spend" value={spendBand} onChange={e=>setSpendBand(e.target.value)}><option value="unknown">Monthly LLM spend (optional)</option><option value="under-50">Under $50</option><option value="50-250">$50–$250</option><option value="250-1000">$250–$1,000</option><option value="1000-5000">$1,000–$5,000</option><option value="5000-20000">$5,000–$20,000</option><option value="over-20000">Over $20,000</option></select><button onClick={saveLead}>Save report →</button><button className="secondary" onClick={share}>Copy share link ↗</button><small>Requires configured backend services. We use your details only to save this request and send its confirmation.</small></div></div>
 </section><section id="how" className="how"><div className="eyebrow">BUILT FOR ENGINEERS</div><h2>Less guesswork. More control.</h2><div className="how-grid"><div><b>01</b><h3>Map your workload</h3><p>Capture volume, tokens, task and quality needs.</p></div><div><b>02</b><h3>Compare model prices</h3><p>See a transparent token-cost estimate and the assumptions behind it.</p></div><div><b>03</b><h3>Validate before switching</h3><p>Run task-specific quality and latency evaluations before changing production traffic.</p></div></div></section>
 <footer><b>meterwise</b><span>Independent estimate · Not affiliated with Meterline's fictional assignment company</span></footer></main>
}
function Field({label,children}:{label:string;children:React.ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
function Metric({label,value,green}:{label:string;value:string;green?:boolean}){return <div className="metric"><span>{label}</span><b className={green?'green':''}>{value}</b></div>}
export default App;
