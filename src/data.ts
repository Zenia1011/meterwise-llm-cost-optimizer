import type {Model} from './types';

// USD list prices per 1M text tokens. Provider snapshots, not quotes.
// The calculator currently prices standard uncached input/output only;
// cache rates are reference metadata and are not applied.
export const models:Model[]=[
  {id:'gpt-5.6-sol',provider:'OpenAI',name:'GPT-5.6 Sol',input:5,output:30,cacheRead:.5,cacheWrite:6.25,tier:3,source:'https://developers.openai.com/api/docs/pricing',tasks:['chat','classification','summarisation','code','rag','agentic']},
  {id:'gpt-5.6-terra',provider:'OpenAI',name:'GPT-5.6 Terra',input:2,output:12,cacheRead:.2,cacheWrite:2.5,tier:2,source:'https://developers.openai.com/api/docs/pricing',tasks:['chat','classification','summarisation','code','rag','agentic']},
  {id:'gpt-5.6-luna',provider:'OpenAI',name:'GPT-5.6 Luna',input:.2,output:1.2,cacheRead:.02,cacheWrite:.25,tier:1,source:'https://developers.openai.com/api/docs/pricing',tasks:['chat','classification','summarisation','rag']},
  {id:'claude-opus-5-5',provider:'Anthropic',name:'Claude Opus 5.5',input:4,output:20,cacheRead:.2,cacheWrite:5,tier:3,source:'https://platform.claude.com/docs/en/about-claude/pricing',tasks:['chat','summarisation','code','rag','agentic']},
  {id:'claude-sonnet-5-5',provider:'Anthropic',name:'Claude Sonnet 5.5',input:2,output:10,cacheRead:.1,cacheWrite:2.5,tier:3,source:'https://platform.claude.com/docs/en/about-claude/pricing',tasks:['chat','classification','summarisation','code','rag','agentic']},
  {id:'claude-haiku-4-5',provider:'Anthropic',name:'Claude Haiku 4.5',input:1,output:5,cacheRead:.1,cacheWrite:1.25,tier:2,source:'https://platform.claude.com/docs/en/about-claude/pricing',tasks:['chat','classification','summarisation','rag']},
  {id:'gemini-3.6-flash',provider:'Google',name:'Gemini 3.6 Flash',input:1.5,output:7.5,cacheRead:.15,cacheWrite:.15,tier:3,source:'https://ai.google.dev/gemini-api/docs/pricing',tasks:['chat','classification','summarisation','code','rag','agentic']},
  {id:'gemini-3.5-flash',provider:'Google',name:'Gemini 3.5 Flash',input:.75,output:4.5,cacheRead:.075,cacheWrite:.075,tier:2,source:'https://ai.google.dev/gemini-api/docs/pricing',tasks:['chat','classification','summarisation','code','rag']},
  {id:'gemini-3.5-flash-lite',provider:'Google',name:'Gemini 3.5 Flash-Lite',input:.3,output:2.5,cacheRead:.03,cacheWrite:.03,tier:1,source:'https://ai.google.dev/gemini-api/docs/pricing',tasks:['chat','classification','summarisation','rag']},
  {id:'gemini-3.1-flash-lite',provider:'Google',name:'Gemini 3.1 Flash-Lite',input:.25,output:1.5,cacheRead:.025,cacheWrite:.025,tier:1,source:'https://ai.google.dev/gemini-api/docs/pricing',tasks:['classification','summarisation','rag']},
  {id:'mistral-large-4-0',provider:'Mistral',name:'Mistral Large 4',input:.7,output:2.1,cacheRead:.07,cacheWrite:0,tier:3,source:'https://docs.mistral.ai/inference/pricing',tasks:['chat','classification','summarisation','code','rag','agentic']},
  {id:'mistral-small-4-0-26-03',provider:'Mistral',name:'Mistral Small 4',input:.15,output:.6,cacheRead:.015,cacheWrite:0,tier:2,source:'https://docs.mistral.ai/inference/pricing',tasks:['chat','classification','summarisation','code','rag']},
  {id:'ministral-3b-2512',provider:'Mistral',name:'Ministral 3 3B',input:.1,output:.1,cacheRead:.01,cacheWrite:0,tier:1,source:'https://docs.mistral.ai/inference/pricing',tasks:['classification','summarisation','rag']},
  {id:'openai/gpt-oss-120b',provider:'Groq',name:'GPT-OSS 120B (Groq)',input:.33,output:.71,cacheRead:.17,cacheWrite:0,tier:2,source:'https://console.groq.com/docs/model/openai/gpt-oss-120b',tasks:['chat','classification','summarisation','code','rag','agentic']}
];
