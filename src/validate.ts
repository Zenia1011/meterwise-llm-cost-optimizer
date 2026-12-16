import {z} from 'zod';
export const intakeSchema=z.object({workloads:z.array(z.object({provider:z.string(),modelId:z.string(),requests:z.number().nonnegative(),inputTokens:z.number().nonnegative(),outputTokens:z.number().nonnegative(),task:z.enum(['chat','classification','summarisation','code','rag','agentic']),quality:z.enum(['frontier','good','cheapest']),repeated:z.number().min(0).max(1),batch:z.number().min(0).max(1)})).min(1).max(10)});
export type Intake=z.infer<typeof intakeSchema>;
