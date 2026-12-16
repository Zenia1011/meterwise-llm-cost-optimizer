import {models} from './data'; import type {Workload,Model,LineResult,Quality} from './types';
const floor:Record<Quality,number>={frontier:3,good:2,cheapest:1};
const monthly=(m:Model,w:Workload)=>w.requests/1e6*(w.inputTokens*m.input+w.outputTokens*m.output);
export function calculateLine(w:Workload):LineResult{
 const currentModel=models.find(m=>m.id===w.modelId)??models[0];
 const baseline=monthly(currentModel,w);
 // Apply downgrade first; all subsequent levers apply only to this selected model.
 const eligible=models.filter(m=>m.tier>=floor[w.quality] && m.provider!==currentModel.provider || (m.tier>=floor[w.quality] && m.id===currentModel.id));
 const sorted=[...eligible].sort((a,b)=>monthly(a,w)-monthly(b,w));
 const recommended=sorted[0]??currentModel;
 const afterDowngrade=monthly(recommended,w);
 const cacheable=Math.min(1,Math.max(0,w.repeated));
 const cacheSaved=w.requests/1e6*w.inputTokens*cacheable*Math.max(0,recommended.input-recommended.cacheRead);
 const afterCache=Math.max(0,afterDowngrade-cacheSaved);
 const batchShare=Math.min(1,Math.max(0,w.batch));
 const batchSaved=afterCache*batchShare*.5; // Assumed 50% batch discount; provider support must be verified.
 const afterBatch=afterCache-batchSaved;
 const routeSaved=afterBatch*.2*.5; // Assumed 20% easy traffic routed to a model costing 50% less.
 const afterRoute=afterBatch-routeSaved;
 const committedSaved=afterRoute*.2; // Assignment assumption: flat 20% off list.
 const optimized=afterRoute-committedSaved;
 const levers=[{name:'Model downgrade',saved:Math.max(0,baseline-afterDowngrade),note:'Cheapest catalogue model meeting selected quality floor.'},{name:'Prompt caching',saved:Math.min(cacheSaved,afterDowngrade),note:`${Math.round(cacheable*100)}% repeated input assumed cacheable.`},{name:'Batch',saved:Math.min(batchSaved,afterCache),note:`${Math.round(batchShare*100)}% eligible traffic; assumed 50% discount.`},{name:'Routing',saved:Math.min(routeSaved,afterBatch),note:'Assumes 20% easy requests at half the selected model cost.'},{name:'Meterline capacity',saved:committedSaved,note:'Assignment assumption: additional flat 20% discount.'}];
 return {line:w,current:baseline,recommended,recommendedCost:afterDowngrade,options:sorted.slice(0,3),levers,optimized,savings:Math.max(0,baseline-optimized),reason:`${recommended.name} is the lowest estimated-cost option in the selected quality tier; validate task quality with your own eval set.`};
}
export const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
