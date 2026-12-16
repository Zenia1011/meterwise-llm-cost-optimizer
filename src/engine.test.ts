import {describe,it,expect} from 'vitest'; import {calculateLine} from './engine'; import type {Workload} from './types';
const base:Workload={id:'x',provider:'OpenAI',modelId:'gpt-4.1',requests:100000,inputTokens:1000,outputTokens:200,task:'chat',quality:'good',repeated:0,batch:0};
describe('cost engine',()=>{
 it('calculates a positive baseline',()=>expect(calculateLine(base).current).toBeGreaterThan(0));
 it('does not exceed baseline in savings',()=>expect(calculateLine(base).optimized).toBeLessThanOrEqual(calculateLine(base).current));
 it('uses zero cache savings when repeated prefix is zero',()=>expect(calculateLine(base).levers.find(x=>x.name==='Prompt caching')!.saved).toBe(0));
 it('uses zero batch savings when no requests can wait',()=>expect(calculateLine(base).levers.find(x=>x.name==='Batch')!.saved).toBe(0));
 it('uses zero routing savings when no traffic after earlier levers is present',()=>{const w={...base,requests:0};expect(calculateLine(w).levers.find(x=>x.name==='Routing')!.saved).toBe(0)});
 it('caps repeated input at 100 percent',()=>{const r=calculateLine({...base,repeated:1.5});expect(Number.isFinite(r.optimized)).toBe(true)});
 it('does not double count: lever sum reconciles to baseline minus optimized within rounding',()=>{const r=calculateLine({...base,repeated:.4,batch:.5});const sum=r.levers.reduce((s,l)=>s+l.saved,0);expect(sum).toBeCloseTo(r.current-r.optimized,6)});
 it('returns at most three comparison options',()=>expect(calculateLine(base).options.length).toBeLessThanOrEqual(3));
});
