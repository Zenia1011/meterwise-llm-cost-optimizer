import {describe,it,expect} from 'vitest';
import {intakeSchema,parseIntakeOutput,validateIntakeOutput} from './validate';

const valid={workloads:[{provider:'OpenAI',modelId:'gpt-5.6-terra',requests:10,inputTokens:20,outputTokens:5,task:'chat',quality:'good',repeated:.2,batch:.1}]};

describe('structured intake validation',()=>{
  it('accepts a valid structured workload',()=>expect(intakeSchema.safeParse(valid).success).toBe(true));
  it('rejects negative request volume',()=>expect(intakeSchema.safeParse({workloads:[{...valid.workloads[0],requests:-1}]}).success).toBe(false));
  it('rejects invalid task enum',()=>expect(intakeSchema.safeParse({workloads:[{...valid.workloads[0],task:'vibes'}]}).success).toBe(false));
  it('rejects an LLM response with an unsupported field',()=>expect(validateIntakeOutput({workloads:[{...valid.workloads[0],guessedSavings:99}]}).success).toBe(false));
  it('rejects an LLM response with more than ten workload lines',()=>expect(validateIntakeOutput({workloads:Array.from({length:11},()=>valid.workloads[0])}).success).toBe(false));
  it('rejects non-finite numeric values from model output',()=>expect(validateIntakeOutput({workloads:[{...valid.workloads[0],requests:Infinity}]}).success).toBe(false));
  it('parses valid JSON model output through the schema',()=>expect(parseIntakeOutput(JSON.stringify(valid)).success).toBe(true));
  it('fails closed for malformed JSON model output',()=>expect(parseIntakeOutput('{not json').success).toBe(false));
});
