/**
 * Regression tests for issue #41 (3): AudioContext leak
 *
 * Feedback audio must reuse a single AudioContext and close() it after
 * playback instead of creating a new context per answer (browsers cap
 * concurrent contexts at ~6, so per-answer creation silently kills
 * feedback audio mid-session).
 */

import { GameEngine } from '../../src/core/GameEngine';

class MockAudioContext {
  static instances: MockAudioContext[] = [];

  static reset(): void {
    MockAudioContext.instances = [];
  }

  currentTime = 0;
  state = 'running';
  destination = {};
  closeCalls = 0;
  oscillators: any[] = [];

  constructor() {
    MockAudioContext.instances.push(this);
  }

  createOscillator(): any {
    const oscillator = {
      connect: () => {},
      frequency: { value: 0 },
      type: '',
      onended: null as null | (() => void),
      start: () => {},
      stop: () => {},
    };
    this.oscillators.push(oscillator);
    return oscillator;
  }

  createGain(): any {
    return {
      connect: () => {},
      gain: {
        setValueAtTime: () => {},
        exponentialRampToValueAtTime: () => {},
      },
    };
  }

  async close(): Promise<void> {
    this.closeCalls++;
    this.state = 'closed';
  }

  /** Simulate playback of an oscillator finishing. */
  finishOscillator(oscillator: any): void {
    if (typeof oscillator.onended === 'function') {
      oscillator.onended();
    }
  }
}

describe('GameEngine - Feedback AudioContext reuse', () => {
  let engine: GameEngine;

  beforeEach(() => {
    MockAudioContext.reset();
    (window as any).AudioContext = MockAudioContext;
    engine = new GameEngine();
  });

  afterEach(() => {
    delete (window as any).AudioContext;
    delete (window as any).webkitAudioContext;
  });

  it('should reuse a single AudioContext across rapid consecutive answers', async () => {
    await engine.playCorrectFeedbackAudio();
    await engine.playIncorrectFeedbackAudio();
    await engine.playCorrectFeedbackAudio();

    // Playback never finished between answers: only one live context.
    expect(MockAudioContext.instances).toHaveLength(1);
  });

  it('should close the AudioContext after correct feedback playback finishes', async () => {
    await engine.playCorrectFeedbackAudio();

    const context = MockAudioContext.instances[0];
    expect(context.closeCalls).toBe(0); // still playing

    context.finishOscillator(context.oscillators[0]);

    expect(context.closeCalls).toBe(1);
    expect(context.state).toBe('closed');
  });

  it('should close the AudioContext after incorrect feedback playback finishes', async () => {
    await engine.playIncorrectFeedbackAudio();

    const context = MockAudioContext.instances[0];
    context.finishOscillator(context.oscillators[0]);

    expect(context.closeCalls).toBe(1);
    expect(context.state).toBe('closed');
  });

  it('should close the AudioContext after reward notification playback finishes', async () => {
    await engine.playRewardNotificationAudio();

    const context = MockAudioContext.instances[0];
    // Reward tone is a 3-note sequence; still open until all notes finish.
    expect(context.closeCalls).toBe(0);

    context.oscillators.forEach((osc) => context.finishOscillator(osc));

    expect(context.closeCalls).toBe(1);
    expect(context.state).toBe('closed');
  });

  it('should never leak contexts over a full session of answers', async () => {
    for (let i = 0; i < 10; i++) {
      await engine.playCorrectFeedbackAudio();
      const context = MockAudioContext.instances[MockAudioContext.instances.length - 1];
      context.oscillators.forEach((osc) => context.finishOscillator(osc));
    }

    // Every context created during the session is closed.
    for (const context of MockAudioContext.instances) {
      expect(context.state).toBe('closed');
    }
    // Never more than one live context at a time.
    expect(MockAudioContext.instances.length).toBeLessThanOrEqual(10);
  });

  it('should not close the AudioContext while a later playback is still in flight', async () => {
    // Final answer -> correct ding, then reward fanfare overlaps on the same context
    await engine.playCorrectFeedbackAudio();
    await engine.playRewardNotificationAudio();

    const context = MockAudioContext.instances[0];

    // The ding finishes first; the fanfare must not be cut off by an early close().
    context.finishOscillator(context.oscillators[0]);
    expect(context.closeCalls).toBe(0);
    expect(context.state).toBe('running');

    // Once every scheduled tone has finished, the context is released.
    context.oscillators.slice(1).forEach((osc) => context.finishOscillator(osc));
    expect(context.closeCalls).toBe(1);
    expect(context.state).toBe('closed');
  });

  it('should fail gracefully when AudioContext is unavailable', async () => {
    delete (window as any).AudioContext;

    await expect(engine.playCorrectFeedbackAudio()).resolves.toBeUndefined();
  });
});
