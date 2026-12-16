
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

  it('does not claim batch processing savings', () => {
    const result = calculateLine(base);
    expect(result.levers.find(x => x.name === 'Batch processing')!.saved).toBe(0);
  });

  it('does not claim routing savings', () => {
    const result = calculateLine(base);
    expect(result.levers.find(x => x.name === 'Request routing')!.saved).toBe(0);
  });

  it('does not claim committed-use discounts', () => {
    const result = calculateLine(base);
    expect(result.levers.find(x => x.name === 'Committed-use discounts')!.saved).toBe(0);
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
});
