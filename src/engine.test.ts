
import { describe, it, expect } from 'vitest';
import { calculateLine } from './engine';
import { models } from './data';
import type { Workload } from './types';

const base: Workload = {
  id: 'x',
  provider: 'OpenAI',
  modelId: 'gpt-5.6-terra',
  requests: 100000,
  inputTokens: 1000,
  outputTokens: 200,
  task: 'chat',
  quality: 'good',
  repeated: 0,
  batch: 0,
  cacheHitRate: 0,
  routableShare: 0
};

describe('cost engine', () => {
  it('keeps every declared task tier eligible in the model task list', () => {
    for (const model of models) {
      for (const task of Object.keys(model.taskTiers ?? {})) {
        expect(model.tasks === undefined || model.tasks.includes(task as import('./types').Task)).toBe(true);
      }
    }
  });

  it('calculates a positive baseline', () => {
    expect(calculateLine(base).current).toBeGreaterThan(0);
  });

  it('does not exceed baseline in savings', () => {
    const result = calculateLine(base);
    expect(result.optimized).toBeLessThanOrEqual(result.current);
  });

  it('does not claim prompt caching savings', () => {
    const result = calculateLine(base);
    expect(result.levers.find(x => x.name === 'Prompt caching')!.saved).toBe(0);
  });

  it('applies the documented batch discount only to the eligible traffic share', () => {
    const result = calculateLine({ ...base, provider: 'Groq', modelId: 'openai/gpt-oss-120b', task: 'agentic', quality: 'good', batch: 0.4 });
    expect(result.recommended.id).toBe('openai/gpt-oss-120b');
    expect(result.levers.find(x => x.name === 'Batch processing')!.saved).toBeCloseTo(result.recommendedCost * 0.4 * 0.5);
  });

  it('does not apply batch savings when no model discount is recorded', () => {
    const result = calculateLine({ ...base, task: 'code', quality: 'frontier', provider: 'OpenAI', modelId: 'gpt-5.6-terra', batch: 1 });
    expect(result.levers.find(x => x.name === 'Batch processing')!.saved).toBe(0);
  });

  it('applies observed Groq cache hits only to repeated non-batch input tokens', () => {
    const workload = { ...base, provider: 'Groq', modelId: 'openai/gpt-oss-120b', task: 'agentic' as const, repeated: 0.5, cacheHitRate: 0.8, batch: 0.25 };
    const result = calculateLine(workload);
    const expected = workload.requests / 1e6 * workload.inputTokens * result.recommended.input * 0.5 * 0.8 * 0.75 * result.recommended.cacheDiscount!;
    expect(result.recommended.id).toBe('openai/gpt-oss-120b');
    expect(result.levers.find(x => x.name === 'Prompt caching')!.saved).toBeCloseTo(expected);
  });

  it('does not claim cache savings without an observed cache-hit rate', () => {
    const result = calculateLine({ ...base, provider: 'Groq', modelId: 'openai/gpt-oss-120b', task: 'agentic' });
    expect(result.levers.find(x => x.name === 'Prompt caching')!.saved).toBe(0);
  });
  it('does not claim routing savings', () => {
    const result = calculateLine(base);
    expect(result.levers.find(x => x.name === 'Request routing')!.saved).toBe(0);
  });

  it('routes only the explicitly quality-validated share to a cheaper task-tier economy model', () => {
    const result = calculateLine({ ...base, task: 'classification', routableShare: 0.5 });
    const routing = result.levers.find(x => x.name === 'Request routing')!.saved;
    expect(routing).toBeGreaterThan(0);
    expect(routing).toBeCloseTo((result.recommendedCost - 100000 / 1e6 * (1000 * 0.1 + 200 * 0.1)) * 0.5);
  });
  it('applies the stated 20 percent commitment scenario after batch savings', () => {
    const result = calculateLine(base);
    const batchSaved = result.levers.find(x => x.name === 'Batch processing')!.saved;
    expect(result.levers.find(x => x.name === 'Committed-use discounts')!.saved).toBeCloseTo((result.recommendedCost - batchSaved) * 0.2);
    expect(result.optimized).toBeCloseTo(result.recommendedCost - batchSaved - (result.recommendedCost - batchSaved) * 0.2);
  });

  it('includes same-provider alternatives when they rank among the three cheapest', () => {
    const result = calculateLine({ ...base, provider: 'Anthropic', modelId: 'claude-sonnet-5-5', task: 'classification', quality: 'frontier' });
    expect(result.options.some(model => model.id === 'claude-sonnet-5-5')).toBe(true);
  });

  it('includes eligible alternatives from other providers', () => {
    const result = calculateLine({ ...base, task: 'classification', quality: 'cheapest' });
    expect(result.recommended.provider).not.toBe('OpenAI');
  });

  it('applies Mistral cached-input pricing only to observed repeated-prefix hits', () => {
    const workload = { ...base, provider: 'Mistral', modelId: 'mistral-small-4-0-26-03', task: 'code' as const, quality: 'good' as const, repeated: 0.4, cacheHitRate: 0.75 };
    const result = calculateLine(workload);
    const expected = workload.requests / 1e6 * workload.inputTokens * result.recommended.input * 0.4 * 0.75 * 0.9;
    expect(result.recommended.id).toBe('mistral-small-4-0-26-03');
    expect(result.levers.find(x => x.name === 'Prompt caching')!.saved).toBeCloseTo(expected);
  });

  it('uses the selected DeepSeek model cache-hit discount for off-peak estimates', () => {
    const workload = { ...base, task: 'code' as const, quality: 'frontier' as const, repeated: 0.5, cacheHitRate: 0.8 };
    const result = calculateLine(workload);
    const expected = workload.requests / 1e6 * workload.inputTokens * result.recommended.input * 0.5 * 0.8 * result.recommended.cacheDiscount!;
    expect(result.recommended.id).toBe('deepseek-v4-pro');
    expect(result.levers.find(x => x.name === 'Prompt caching')!.saved).toBeCloseTo(expected);
  });
  it('handles zero requests', () => {
    const result = calculateLine({ ...base, requests: 0 });
    expect(result.current).toBe(0);
    expect(result.optimized).toBe(0);
  });

  it('returns at most three comparison options', () => {
    expect(calculateLine(base).options.length).toBeLessThanOrEqual(3);
  });

  it('filters recommendations using the workload task fit', () => {
    const result = calculateLine({ ...base, task: 'agentic' });
    expect(result.options.every(model => model.tasks === undefined || model.tasks.includes('agentic'))).toBe(true);
  });

  it('uses the task-specific tier instead of the model global tier', () => {
    const result = calculateLine({ ...base, task: 'classification', quality: 'frontier' });
    expect(result.options.every(model => (model.taskTiers?.classification ?? 0) >= 3)).toBe(true);
    expect(result.options.some(model => model.id === 'claude-sonnet-5-5')).toBe(true);
  });

  it('reports zero savings when a required quality-tier upgrade costs more', () => {
    const result = calculateLine({ ...base, provider: 'DeepSeek', modelId: 'deepseek-flash', task: 'chat', quality: 'frontier' });
    expect(result.recommended.id).toBe('deepseek-v4-pro');
    expect(result.optimized).toBeGreaterThan(result.current);
    expect(result.savings).toBe(0);
  });

  it('does not recommend an economy model for code when no economy tier is listed', () => {
    const result = calculateLine({ ...base, task: 'code', quality: 'cheapest' });
    expect(result.options.every(model => (model.taskTiers?.code ?? 0) >= 1)).toBe(true);
    expect(result.options.some(model => model.id === 'gpt-5.6-luna')).toBe(false);
  });
});
