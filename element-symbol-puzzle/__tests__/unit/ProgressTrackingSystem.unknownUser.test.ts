/**
 * Regression tests for issue #41 (1): unknown user progress reference
 *
 * A first-time visitor (before completing any session) must be able to
 * query progress without crashing. getProgress returns a default
 * progress object for unknown users instead of throwing.
 */

import { ProgressTrackingSystem } from '../../src/core/ProgressTrackingSystem';
import { GameOrchestrator } from '../../GameOrchestrator';

describe('ProgressTrackingSystem - Unknown User Defaults', () => {
  let progressSystem: ProgressTrackingSystem;

  beforeEach(() => {
    progressSystem = new ProgressTrackingSystem();
  });

  it('should return default progress for unknown user', () => {
    const progress = progressSystem.getProgress('first-time-user');

    expect(progress.userId).toBe('first-time-user');
    expect(progress.gradeLevel).toBe(3);
    expect(progress.sessionCount).toBe(0);
    expect(progress.totalSessionTime).toBe(0);
    expect(progress.averageAccuracy).toBe(0);
    expect(progress.streakDays).toBe(0);
    expect(progress.badges).toEqual([]);
    expect(progress.elementsLearned).toEqual({});
  });

  it('should not register unknown user in progress data', () => {
    progressSystem.getProgress('ghost-user');

    expect(progressSystem.getAllProgress().has('ghost-user')).toBe(false);
  });

  it('should return 0 mastery level for unknown user', () => {
    expect(progressSystem.calculateMasteryLevel('first-time-user')).toBe(0);
  });

  it('should return empty weak elements for unknown user', () => {
    expect(progressSystem.getWeakElements('first-time-user')).toEqual([]);
  });

  it('should still throw for invalid (empty) userId', () => {
    expect(() => progressSystem.getProgress('')).toThrow('Invalid userId');
    expect(() => progressSystem.getProgress('   ')).toThrow('Invalid userId');
  });
});

describe('GameOrchestrator - Unknown User Defaults', () => {
  it('should return default progress for a first-time visitor', () => {
    const orchestrator = new GameOrchestrator();

    const progress = orchestrator.getUserProgress();

    expect(progress.userId).toBe('default-user');
    expect(progress.sessionCount).toBe(0);
  });

  it('should return 0 streak days for a first-time visitor', () => {
    const orchestrator = new GameOrchestrator();

    expect(orchestrator.getStreakDays()).toBe(0);
  });
});
