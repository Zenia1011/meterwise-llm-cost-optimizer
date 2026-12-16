
import { describe, it, expect } from 'vitest';
import { calculateLine } from './engine';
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
  batch: 0
};

describe('cost engine', () => {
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
    const result = calculateLine({ ...base, provider: 'OpenAI', modelId: 'gpt-5.6-terra', batch: 1 });
    expect(result.levers.find(x => x.name === 'Batch processing')!.saved).toBe(0);
  });

  it('does not claim routing savings', () => {
    const result = calculateLine(base);
    expect(result.levers.find(x => x.name === 'Request routing')!.saved).toBe(0);
  });

  it('applies the stated 20 percent commitment scenario after batch savings', () => {
    const result = calculateLine(base);
    const batchSaved = result.levers.find(x => x.name === 'Batch processing')!.saved;
    expect(result.levers.find(x => x.name === 'Committed-use discounts')!.saved).toBeCloseTo((result.recommendedCost - batchSaved) * 0.2);
    expect(result.optimized).toBeCloseTo(result.recommendedCost - batchSaved - (result.recommendedCost - batchSaved) * 0.2);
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

  it('does not recommend an economy model for code when no economy tier is listed', () => {
    const result = calculateLine({ ...base, task: 'code', quality: 'cheapest' });
    expect(result.options.every(model => (model.taskTiers?.code ?? 0) >= 1)).toBe(true);
    expect(result.options.some(model => model.id === 'gpt-5.6-luna')).toBe(false);
  });
});
