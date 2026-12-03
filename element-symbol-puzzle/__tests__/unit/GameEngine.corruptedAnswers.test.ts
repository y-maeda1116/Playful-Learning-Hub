/**
 * Regression tests for issue #41 (2): corrupted persisted answers data
 *
 * When persisted answers data is corrupted (null / not an array),
 * submitAnswer must recover (treat it as empty) instead of throwing a
 * raw TypeError, so the game can continue after localStorage corruption.
 */

import { GameEngine } from '../../src/core/GameEngine';

describe('GameEngine - Corrupted Answers Recovery', () => {
  let engine: GameEngine;

  beforeEach(() => {
    engine = new GameEngine();
  });

  it('should recover from corrupted answers (null)', () => {
    const session = engine.startSession('matching', 3);
    (session as any).answers = null;

    const element = session.elements[0];
    const answer = engine.submitAnswer(session.sessionId, element.name);

    expect(answer.correct).toBe(true);
    expect(answer.elementId).toBe(element.id);
  });

  it('should restore answers as an array after recovery', () => {
    const session = engine.startSession('matching', 3);
    (session as any).answers = null;

    engine.submitAnswer(session.sessionId, session.elements[0].name);

    const updated = engine.getSession(session.sessionId);
    expect(Array.isArray(updated.answers)).toBe(true);
    expect(updated.answers).toHaveLength(1);
  });

  it('should recover from corrupted answers (non-array object)', () => {
    const session = engine.startSession('matching', 3);
    (session as any).answers = { corrupted: true };

    const answer = engine.submitAnswer(session.sessionId, session.elements[0].name);

    expect(answer.correct).toBe(true);
    expect(engine.getSession(session.sessionId).answers).toHaveLength(1);
  });

  it('should continue scoring correctly after recovery', () => {
    const session = engine.startSession('matching', 3);
    (session as any).answers = null;

    engine.submitAnswer(session.sessionId, session.elements[0].name);
    engine.submitAnswer(session.sessionId, 'definitely-wrong');

    const updated = engine.getSession(session.sessionId);
    expect(updated.answers).toHaveLength(2);
    expect(updated.correctCount).toBe(1);
    expect(updated.score).toBe(10);
  });
});
