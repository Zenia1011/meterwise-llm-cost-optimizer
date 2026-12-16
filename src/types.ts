export type Task='chat'|'classification'|'summarisation'|'code'|'rag'|'agentic';
export type Quality='frontier'|'good'|'cheapest';
export type Model={
  id:string;
  provider:string;
  name:string;
  input:number;
  output:number;
  cacheRead:number;
  cacheWrite:number;
  tier:number;
  source:string;
  /** Optional task categories supported by the provisional catalogue rubric. */
  tasks?:Task[];
  /** Provisional task-specific tiers from MODEL_TIERS.md; absent means not shortlisted. */
  taskTiers?:Partial<Record<Task,number>>;
  /** Verified provider batch discount for this exact model; absent means unsupported/unverified. */
  batchDiscount?:number;
  /** Verified cache discount on successfully cached input tokens. */
  cacheDiscount?:number;
};
export type Workload={
  id:string;
  provider:string;
  modelId:string;
  requests:number;
  inputTokens:number;
  outputTokens:number;
  task:Task;
  quality:Quality;
  repeated:number;
  batch:number;
  /** Observed cache-hit rate among repeated-prefix tokens, from provider usage metrics. */
  cacheHitRate:number;
  /** Share of traffic explicitly quality-validated for routing to the economy task tier. */
  routableShare:number;
};
export type Lever={name:string;saved:number;note:string};
export type LineResult={
  line:Workload;
  current:number;
  recommended:Model;
  recommendedCost:number;
  options:Model[];
  levers:Lever[];
  optimized:number;
  savings:number;
  reason:string
};
