import type { FlashcardItem, McqItem, OrderingItem } from '../src/lib/types';

const meta = { source: 'test', author: 'A', reviewer: 'B', reviewBy: '2030-01-01', explanation: 'Selgitus.' };

export function mcq(id: string, safetyCritical = false, topic = 'T1'): McqItem {
  return { ...meta, id, version: 1, type: 'mcq', topic, safetyCritical, question: 'K?', answer: 'õige', distractors: ['v1', 'v2'] };
}
export function card(id: string, safetyCritical = false, topic = 'T1'): FlashcardItem {
  return { ...meta, id, version: 1, type: 'flashcard', topic, safetyCritical, question: 'K?', answer: 'V' };
}
export function ordering(id: string, safetyCritical = false, topic = 'T1'): OrderingItem {
  return { ...meta, id, version: 1, type: 'ordering', topic, safetyCritical, question: 'K?', steps: ['a', 'b', 'c'] };
}

export const DAY = 24 * 60 * 60 * 1000;
export const T0 = new Date('2026-01-05T09:00:00Z');
