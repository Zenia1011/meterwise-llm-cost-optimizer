import type {Model} from './types';
// Rates are starter estimates, USD per 1M tokens. Verify every rate against the official URL
// in PRICING_SOURCES.md before using this calculator for a purchasing decision.
export const models:Model[]=[
{id:'gpt-4.1',provider:'OpenAI',name:'GPT-4.1',input:2,output:8,cacheRead:.5,cacheWrite:2,tier:3,source:'https://openai.com/api/pricing/'},
{id:'gpt-4.1-mini',provider:'OpenAI',name:'GPT-4.1 mini',input:.4,output:1.6,cacheRead:.1,cacheWrite:.4,tier:2,source:'https://openai.com/api/pricing/'},
{id:'gpt-4.1-nano',provider:'OpenAI',name:'GPT-4.1 nano',input:.1,output:.4,cacheRead:.025,cacheWrite:.1,tier:1,source:'https://openai.com/api/pricing/'},
{id:'claude-sonnet',provider:'Anthropic',name:'Claude Sonnet',input:3,output:15,cacheRead:.3,cacheWrite:3.75,tier:3,source:'https://www.anthropic.com/pricing#api'},
{id:'claude-haiku',provider:'Anthropic',name:'Claude Haiku',input:.8,output:4,cacheRead:.08,cacheWrite:1,tier:2,source:'https://www.anthropic.com/pricing#api'},
{id:'claude-small',provider:'Anthropic',name:'Claude Haiku (small workload tier)',input:.8,output:4,cacheRead:.08,cacheWrite:1,tier:1,source:'https://www.anthropic.com/pricing#api'},
{id:'gemini-pro',provider:'Google',name:'Gemini Pro',input:1.25,output:10,cacheRead:.3125,cacheWrite:1.25,tier:3,source:'https://ai.google.dev/gemini-api/docs/pricing'},
{id:'gemini-flash',provider:'Google',name:'Gemini Flash',input:.1,output:.4,cacheRead:.025,cacheWrite:.1,tier:2,source:'https://ai.google.dev/gemini-api/docs/pricing'},
{id:'gemini-flash-lite',provider:'Google',name:'Gemini Flash-Lite',input:.075,output:.3,cacheRead:.01875,cacheWrite:.075,tier:1,source:'https://ai.google.dev/gemini-api/docs/pricing'},
{id:'mistral-large',provider:'Mistral',name:'Mistral Large',input:2,output:6,cacheRead:2,cacheWrite:2,tier:3,source:'https://mistral.ai/technology/#pricing'},
{id:'mistral-small',provider:'Mistral',name:'Mistral Small',input:.1,output:.3,cacheRead:.1,cacheWrite:.1,tier:2,source:'https://mistral.ai/technology/#pricing'},
{id:'ministral',provider:'Mistral',name:'Ministral',input:.1,output:.1,cacheRead:.1,cacheWrite:.1,tier:1,source:'https://mistral.ai/technology/#pricing'},
{id:'deepseek-chat',provider:'DeepSeek',name:'DeepSeek Chat',input:.27,output:1.1,cacheRead:.07,cacheWrite:.27,tier:2,source:'https://api-docs.deepseek.com/quick_start/pricing'},
{id:'deepseek-reasoner',provider:'DeepSeek',name:'DeepSeek Reasoner',input:.55,output:2.19,cacheRead:.14,cacheWrite:.55,tier:3,source:'https://api-docs.deepseek.com/quick_start/pricing'},
{id:'deepseek-lite',provider:'DeepSeek',name:'DeepSeek Chat (economy proxy)',input:.27,output:1.1,cacheRead:.07,cacheWrite:.27,tier:1,source:'https://api-docs.deepseek.com/quick_start/pricing'},
{id:'llama-70b',provider:'Groq',name:'Llama 3.3 70B',input:.59,output:.79,cacheRead:.59,cacheWrite:.59,tier:3,source:'https://groq.com/pricing/'},
{id:'llama-8b',provider:'Groq',name:'Llama 3.1 8B',input:.05,output:.08,cacheRead:.05,cacheWrite:.05,tier:2,source:'https://groq.com/pricing/'},
{id:'llama-small',provider:'Groq',name:'Llama 3.1 8B (economy proxy)',input:.05,output:.08,cacheRead:.05,cacheWrite:.05,tier:1,source:'https://groq.com/pricing/'}
];
