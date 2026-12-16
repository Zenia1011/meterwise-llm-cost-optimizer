import type {Model} from './types';

// Standard USD list prices per 1M text tokens, checked against provider pricing
// documentation on 2026-12-16. These are not all-inclusive invoice estimates:
// context bands, cached tokens, batch/priority tiers, regional pricing, tools,
// modalities and account-specific terms may change the final bill.
export const models:Model[]=[
  {id:'gpt-6.3-astra',provider:'OpenAI',name:'GPT-6.3 Astra',input:8,output:40,cacheRead:.4,cacheWrite:10,tier:3,source:'https://developers.openai.com/api/docs/pricing'},
  {id:'gpt-6.2-sol',provider:'OpenAI',name:'GPT-6.2 Sol',input:2,output:10,cacheRead:.1,cacheWrite:2.5,tier:2,source:'https://developers.openai.com/api/docs/pricing'},
  {id:'gpt-6.1-terra',provider:'OpenAI',name:'GPT-6.1 Terra',input:1,output:5,cacheRead:.05,cacheWrite:1.25,tier:2,source:'https://developers.openai.com/api/docs/pricing'},
  {id:'gpt-6-luna',provider:'OpenAI',name:'GPT-6 Luna',input:.1,output:.5,cacheRead:.01,cacheWrite:.125,tier:1,source:'https://developers.openai.com/api/docs/pricing'},
  {id:'claude-sonnet-5-5',provider:'Anthropic',name:'Claude Sonnet 5.5',input:2,output:10,cacheRead:.1,cacheWrite:2.5,tier:3,source:'https://platform.claude.com/docs/en/about-claude/pricing'},
  {id:'claude-haiku-5-5',provider:'Anthropic',name:'Claude Haiku 5.5 (≤100K prompt)',input:.1,output:.5,cacheRead:.01,cacheWrite:.125,tier:1,source:'https://platform.claude.com/docs/en/about-claude/pricing'},
  {id:'gemini-3.6-flash',provider:'Google',name:'Gemini 3.6 Flash',input:1.5,output:7.5,cacheRead:.15,cacheWrite:.15,tier:2,source:'https://ai.google.dev/gemini-api/docs/pricing'},
  {id:'gemini-3.5-flash-lite',provider:'Google',name:'Gemini 3.5 Flash-Lite',input:.3,output:2.5,cacheRead:.03,cacheWrite:.03,tier:1,source:'https://ai.google.dev/gemini-api/docs/pricing'},
  {id:'gemini-3.1-pro-preview',provider:'Google',name:'Gemini 3.1 Pro Preview (≤200K prompt)',input:2,output:12,cacheRead:.2,cacheWrite:.2,tier:3,source:'https://ai.google.dev/gemini-api/docs/pricing'},
  {id:'mistral-large-4',provider:'Mistral',name:'Mistral Large 4',input:.7,output:2.1,cacheRead:.07,cacheWrite:.7,tier:3,source:'https://docs.mistral.ai/inference/pricing'},
  {id:'mistral-small-4',provider:'Mistral',name:'Mistral Small 4',input:.15,output:.6,cacheRead:0,cacheWrite:0,tier:2,source:'https://docs.mistral.ai/inference/pricing'},
  {id:'ministral-3-3b',provider:'Mistral',name:'Ministral 3 3B',input:.1,output:.1,cacheRead:0,cacheWrite:0,tier:1,source:'https://docs.mistral.ai/inference/pricing'},
  {id:'deepseek-flash',provider:'DeepSeek',name:'DeepSeek V4.1 Flash (peak rate)',input:.3,output:1.2,cacheRead:.006,cacheWrite:0,tier:1,source:'https://api-docs.deepseek.com/quick_start/pricing'},
  {id:'deepseek-v4-pro',provider:'DeepSeek',name:'DeepSeek V4 Pro (peak rate)',input:1.32,output:3.96,cacheRead:.044,cacheWrite:0,tier:3,source:'https://api-docs.deepseek.com/quick_start/pricing'},
  {id:'openai-gpt-oss-120b-groq',provider:'Groq',name:'GPT-OSS 120B (Groq)',input:.33,output:.71,cacheRead:.17,cacheWrite:0,tier:2,source:'https://console.groq.com/docs/model/openai/gpt-oss-120b'}
];
