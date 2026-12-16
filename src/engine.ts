import {models} from './data';
import type {Workload,Model,LineResult,Quality} from './types';

const floor:Record<Quality,number>={frontier:3,good:2,cheapest:1};
const monthly=(m:Model,w:Workload)=>w.requests/1e6*(w.inputTokens*m.input+w.outputTokens*m.output);

export function calculateLine(w:Workload):LineResult{
  const currentModel=models.find(m=>m.id===w.modelId)??models[0];
  const baseline=monthly(currentModel,w);
  const eligible=models.filter(m=>
    (m.taskTiers?.[w.task]??0)>=floor[w.quality] &&
    (m.tasks===undefined || m.tasks.includes(w.task)) &&
    (m.provider!==currentModel.provider || m.id===currentModel.id)
  );
  const sorted=[...eligible].sort((a,b)=>monthly(a,w)-monthly(b,w));
  const recommended=sorted[0]??currentModel;
  const afterDowngrade=monthly(recommended,w);
  const modelSavings=Math.max(0,baseline-afterDowngrade);

  // Batch is applied only to the user-declared eligible share and only when
  // the exact selected model has a documented provider batch discount.
  const batchRate=recommended.batchDiscount??0;
  const batchSaved=afterDowngrade*Math.min(1,Math.max(0,w.batch))*batchRate;
  const afterBatch=Math.max(0,afterDowngrade-batchSaved);

  // Only Groq GPT-OSS has a cache discount represented as a verified 50%
  // input-token discount with no separate cache-write fee. Apply it only to
  // repeated-prefix tokens with a user-supplied observed hit rate, and only
  // on non-batch traffic (Groq says the discounts do not stack).
  const cacheRate=recommended.cacheDiscount??0;
  const inputSpend=w.requests/1e6*w.inputTokens*recommended.input;
  const cacheSaved=inputSpend*Math.min(1,Math.max(0,w.repeated))*Math.min(1,Math.max(0,w.cacheHitRate??0))*(1-Math.min(1,Math.max(0,w.batch)))*cacheRate;
  const afterCache=Math.max(0,afterBatch-cacheSaved);

  // Route only the share the user says has passed their own quality checks
  // on the economy tier. Estimate that share against the cheapest tier-1
  // candidate for this task, outside batch traffic; no traffic split is guessed.
  const routingCandidate=[...models].filter(m=>(m.taskTiers?.[w.task]??0)===1 && (m.tasks===undefined || m.tasks.includes(w.task))).sort((a,b)=>monthly(a,w)-monthly(b,w))[0];
  const nonBatchRemaining=Math.max(0,afterDowngrade*(1-Math.min(1,Math.max(0,w.batch)))-cacheSaved);
  const routeShare=Math.min(1,Math.max(0,w.routableShare??0));
  const routeRate=routingCandidate&&afterDowngrade>0?Math.max(0,1-monthly(routingCandidate,w)/afterDowngrade):0;
  const routingSaved=nonBatchRemaining*routeShare*routeRate;
  const afterRouting=Math.max(0,afterCache-routingSaved);

  // Assignment scenario: assume a flat 20% committed-capacity discount on
  // spend remaining after model selection, batch, measured caching and quality-validated routing. This is hypothetical,
  // not a quote or a claim of provider eligibility.
  const commitmentSaved=afterRouting*.2;
  const optimized=Math.max(0,afterRouting-commitmentSaved);

  const levers=[
    {name:'Model selection',saved:modelSavings,note:'Estimated difference from selecting the lowest-priced catalogue option that meets the provisional task tier. Validate quality with your own evaluations.'},
    {name:'Prompt caching',saved:cacheSaved,note:cacheRate>0?'Applies the documented 50% Groq cached-input discount only to the repeated-prefix share, measured cache-hit rate and non-batch traffic. Batch and cache discounts are not stacked.':'Not applied: the selected model has no cache discount represented in the verified catalogue.'},
    {name:'Batch processing',saved:batchSaved,note:batchRate>0?(`Assumes ${Math.round(w.batch*100)}% of traffic can wait for batch processing and applies the documented ${Math.round(batchRate*100)}% discount to that share.`):'Not applied: no verified batch discount is recorded for the selected model.'},
    {name:'Request routing',saved:routingSaved,note:routingCandidate?'Applies only to the share you explicitly mark as quality-validated for the cheapest task-tier candidate; assumes that share can use the economy model without fallback.':'Not applied: no tier-1 candidate is listed for this task.'},
    {name:'Committed-use discounts',saved:commitmentSaved,note:'Illustrative assignment assumption: flat 20% discount on spend remaining after model selection, batch, measured caching and quality-validated routing. Not a provider quote or confirmed offer.'}
  ];

  return {
    line:w,current:baseline,recommended,recommendedCost:afterDowngrade,
    options:sorted.slice(0,3),levers,optimized,
    savings:Math.max(0,baseline-optimized),
    reason:`${recommended.name} is the lowest estimated-cost option in the selected provisional task tier. Batch, measured caching and quality-validated routing are applied after model selection, then a hypothetical 20% committed-capacity discount is applied; validate quality, batch eligibility and commercial terms before acting.`
  };
}

export const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
