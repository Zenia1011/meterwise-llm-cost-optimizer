import {z} from 'zod';

const taskSchema=z.enum(['chat','classification','summarisation','code','rag','agentic']);
const qualitySchema=z.enum(['frontier','good','cheapest']);

const workloadSchema=z.object({
  provider:z.string().trim().min(1).max(80),
  modelId:z.string().trim().min(1).max(120),
  requests:z.number().finite().nonnegative().max(1_000_000_000),
  inputTokens:z.number().finite().nonnegative().max(2_000_000),
  outputTokens:z.number().finite().nonnegative().max(2_000_000),
  task:taskSchema,
  quality:qualitySchema,
  repeated:z.number().finite().min(0).max(1),
  batch:z.number().finite().min(0).max(1),
  cacheHitRate:z.number().finite().min(0).max(1).default(0),
  routableShare:z.number().finite().min(0).max(1).default(0)
}).strict();

/** Canonical complete workload payload used by saved/shareable reports. */
export const intakeSchema=z.object({workloads:z.array(workloadSchema).min(1).max(10)}).strict();
export type Intake=z.infer<typeof intakeSchema>;

/** Nullable extraction schema: unknown facts remain null for user review. */
const extractedWorkloadSchema=z.object({
  provider:z.string().nullable(),
  modelId:z.string().nullable(),
  requests:z.number().finite().nonnegative().max(1_000_000_000).nullable(),
  inputTokens:z.number().finite().nonnegative().max(2_000_000).nullable(),
  outputTokens:z.number().finite().nonnegative().max(2_000_000).nullable(),
  task:taskSchema.nullable(),
  quality:qualitySchema.nullable(),
  repeated:z.number().finite().min(0).max(1).nullable(),
  batch:z.number().finite().min(0).max(1).nullable(),
  cacheHitRate:z.number().finite().min(0).max(1).nullable(),
  routableShare:z.number().finite().min(0).max(1).nullable(),
  inferred:z.array(z.string()),
  confidence:z.number().min(0).max(1)
}).strict();

export const extractionSchema=z.object({
  workloads:z.array(extractedWorkloadSchema).min(1).max(10),
  clarifyingQuestions:z.array(z.string())
}).strict();

export type Extraction=z.infer<typeof extractionSchema>;

/** Validate untrusted model output before it can enter application state. */
export function validateIntakeOutput(output:unknown){return intakeSchema.safeParse(output);}
export function parseIntakeOutput(raw:string){
  try{return validateIntakeOutput(JSON.parse(raw) as unknown);}
  catch{return {success:false as const,error:new Error('The intake response was not valid JSON.')};}
}
