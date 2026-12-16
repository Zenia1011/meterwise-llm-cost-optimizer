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
