import { describe, expect, it } from 'vitest';
import { LESSONS } from '../constants';

describe('LESSONS', () => {
  it('contains seven lessons with sequential ids', () => {
    expect(LESSONS.map((lesson) => lesson.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('gives every lesson the copy the UI renders', () => {
    for (const lesson of LESSONS) {
      expect(lesson.title).toMatch(/^Day \d+ — /);
      expect(lesson.intro.length).toBeGreaterThan(0);
      expect(lesson.challenge.length).toBeGreaterThan(0);
      expect(lesson.badge.emoji.length).toBeGreaterThan(0);
      expect(lesson.badge.name.length).toBeGreaterThan(0);
    }
  });

  it('names the lesson after its day number', () => {
    for (const lesson of LESSONS) {
      expect(lesson.title.startsWith(`Day ${lesson.id} `)).toBe(true);
    }
  });

  it('gives every quiz question at least two options and an in-range answer', () => {
    for (const lesson of LESSONS) {
      expect(lesson.quiz.length).toBeGreaterThan(0);
      for (const question of lesson.quiz) {
        expect(question.q.length).toBeGreaterThan(0);
        expect(question.opts.length).toBeGreaterThanOrEqual(2);
        expect(new Set(question.opts).size).toBe(question.opts.length);
        expect(question.a).toBeGreaterThanOrEqual(0);
        expect(question.a).toBeLessThan(question.opts.length);
      }
    }
  });

  it('uses a unique badge name per lesson', () => {
    const names = LESSONS.map((lesson) => lesson.badge.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
