import {describe,it,expect} from 'vitest';
import {intakeSchema,parseIntakeOutput,extractionSchema} from './validate';

const valid={workloads:[{provider:'OpenAI',modelId:'gpt-5.6-terra',requests:10,inputTokens:20,outputTokens:5,task:'chat',quality:'good',repeated:.2,batch:.1,cacheHitRate:.5,routableShare:.2}]};
const extracted={workloads:[{provider:null,modelId:null,requests:100,inputTokens:null,outputTokens:40,task:'chat',quality:null,repeated:null,batch:null,cacheHitRate:null,routableShare:null,inferred:['requests'],confidence:.65}],clarifyingQuestions:['Which model do you use?']};

describe('structured workload validation',()=>{
  it('accepts a valid structured workload',()=>expect(intakeSchema.safeParse(valid).success).toBe(true));
  it('rejects negative request volume',()=>expect(intakeSchema.safeParse({workloads:[{...valid.workloads[0],requests:-1}]}).success).toBe(false));
  it('rejects invalid task enum',()=>expect(intakeSchema.safeParse({workloads:[{...valid.workloads[0],task:'vibes'}]}).success).toBe(false));
  it('rejects unknown workload fields',()=>expect(intakeSchema.safeParse({workloads:[{...valid.workloads[0],guessedSavings:99}]}).success).toBe(false));
  it('rejects more than ten workload lines',()=>expect(intakeSchema.safeParse({workloads:Array.from({length:11},()=>valid.workloads[0])}).success).toBe(false));
  it('rejects non-finite numbers',()=>expect(intakeSchema.safeParse({workloads:[{...valid.workloads[0],requests:Infinity}]}).success).toBe(false));
  it('parses valid JSON through the schema',()=>expect(parseIntakeOutput(JSON.stringify(valid)).success).toBe(true));
  it('fails closed for malformed JSON',()=>expect(parseIntakeOutput('{not json').success).toBe(false));
});

describe('nullable AI extraction schema',()=>{
  it('accepts unknown facts as null and includes clarification questions',()=>expect(extractionSchema.safeParse(extracted).success).toBe(true));
  it('rejects out-of-range inferred ratios',()=>expect(extractionSchema.safeParse({workloads:[{...extracted.workloads[0],repeated:1.5}],clarifyingQuestions:[]}).success).toBe(false));
  it('rejects confidence outside zero to one',()=>expect(extractionSchema.safeParse({workloads:[{...extracted.workloads[0],confidence:1.1}],clarifyingQuestions:[]}).success).toBe(false));
  it('rejects an unsupported task from model output',()=>expect(extractionSchema.safeParse({workloads:[{...extracted.workloads[0],task:'whatever'}],clarifyingQuestions:[]}).success).toBe(false));
});
