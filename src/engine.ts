import {models} from './data';
import type {Workload,Model,LineResult,Quality} from './types';

const floor:Record<Quality,number>={frontier:3,good:2,cheapest:1};

const monthly=(m:Model,w:Workload)=>
  w.requests/1e6*(w.inputTokens*m.input+w.outputTokens*m.output);

export function calculateLine(w:Workload):LineResult{
  const currentModel=models.find(m=>m.id===w.modelId)??models[0];
  const baseline=monthly(currentModel,w);

  // Only compare models that meet the requested tier. Keep the current model
  // eligible even when it is the only match from its provider.
  const eligible=models.filter(m=>
    (m.taskTiers?.[w.task]??0)>=floor[w.quality] &&
    (m.tasks===undefined || m.tasks.includes(w.task)) &&
    (m.provider!==currentModel.provider || m.id===currentModel.id)
  );
  const sorted=[...eligible].sort((a,b)=>monthly(a,w)-monthly(b,w));
  const recommended=sorted[0]??currentModel;
  const afterDowngrade=monthly(recommended,w);

  // Do not claim caching, batch, routing or committed-use savings until the
  // relevant provider/model terms are verified and represented in the schema.
  const levers=[
    {
      name:'Model selection',
      saved:Math.max(0,baseline-afterDowngrade),
      note:'Estimated difference from selecting the lowest-priced catalogue option that meets the chosen tier. Validate quality with task-specific evaluations.'
    },
    {
      name:'Prompt caching',
      saved:0,
      note:'Not included: cache eligibility, read/write rates and cache lifetime vary by provider and model.'
    },
    {
      name:'Batch processing',
      saved:0,
      note:'Not included: batch availability, discount and turnaround terms must be verified for the selected provider and model.'
    },
    {
      name:'Request routing',
      saved:0,
      note:'Not included: routing savings require measured task mix, routing logic and quality evaluation.'
    },
    {
      name:'Committed-use discounts',
      saved:0,
      note:'Not included: no provider-specific commitment or volume contract has been verified.'
    }
  ];

  return {
    line:w,
    current:baseline,
    recommended,
    recommendedCost:afterDowngrade,
    options:sorted.slice(0,3),
    levers,
    optimized:afterDowngrade,
    savings:Math.max(0,baseline-afterDowngrade),
    reason:`${recommended.name} is the lowest estimated-cost option in the selected catalogue tier; validate task quality and confirm current provider pricing before relying on this estimate.`
  };
}

export const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
