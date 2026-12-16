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

  // Assignment scenario: assume a flat 20% committed-capacity discount on
  // spend remaining after model selection and batch. This is hypothetical,
  // not a quote or a claim of provider eligibility.
  const commitmentSaved=afterBatch*.2;
  const optimized=Math.max(0,afterBatch-commitmentSaved);

  const levers=[
    {name:'Model selection',saved:modelSavings,note:'Estimated difference from selecting the lowest-priced catalogue option that meets the provisional task tier. Validate quality with your own evaluations.'},
    {name:'Prompt caching',saved:0,note:'Not included: repeated-prefix share alone does not establish cache hit rate, write frequency, TTL or provider eligibility.'},
    {name:'Batch processing',saved:batchSaved,note:batchRate>0?(`Assumes ${Math.round(w.batch*100)}% of traffic can wait for batch processing and applies the documented ${Math.round(batchRate*100)}% discount to that share.`):'Not applied: no verified batch discount is recorded for the selected model.'},
    {name:'Request routing',saved:0,note:'Not included: the intake does not yet capture an easy/hard request split or a measured fallback rate.'},
    {name:'Committed-use discounts',saved:commitmentSaved,note:'Illustrative assignment assumption: flat 20% discount on spend remaining after model selection and batch. Not a provider quote or confirmed offer.'}
  ];

  return {
    line:w,current:baseline,recommended,recommendedCost:afterDowngrade,
    options:sorted.slice(0,3),levers,optimized,
    savings:Math.max(0,baseline-optimized),
    reason:`${recommended.name} is the lowest estimated-cost option in the selected provisional task tier. Batch and a hypothetical 20% committed-capacity discount are applied only after model selection; validate quality, batch eligibility and commercial terms before acting.`
  };
}

export const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
