import {z} from 'zod';

const workloadSchema=z.object({
  provider:z.string().trim().min(1).max(80),
  modelId:z.string().trim().min(1).max(120),
  requests:z.number().finite().nonnegative().max(1_000_000_000),
  inputTokens:z.number().finite().nonnegative().max(2_000_000),
  outputTokens:z.number().finite().nonnegative().max(2_000_000),
  task:z.enum(['chat','classification','summarisation','code','rag','agentic']),
  quality:z.enum(['frontier','good','cheapest']),
  repeated:z.number().finite().min(0).max(1),
  batch:z.number().finite().min(0).max(1)
}).strict();

/** Canonical structured response contract for the plain-English intake model. */
export const intakeSchema=z.object({
  workloads:z.array(workloadSchema).min(1).max(10)
}).strict();

export type Intake=z.infer<typeof intakeSchema>;

/** Validate untrusted model output before it can enter application state. */
export function validateIntakeOutput(output:unknown){
  return intakeSchema.safeParse(output);
}

/** Parse JSON text returned by an LLM, failing closed on malformed JSON/schema. */
export function parseIntakeOutput(raw:string){
  try {
    return validateIntakeOutput(JSON.parse(raw) as unknown);
  } catch {
    return {success:false as const,error:new Error('The intake response was not valid JSON.')};
  }
}
