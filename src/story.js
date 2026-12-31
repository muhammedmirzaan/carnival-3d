export const boyName = 'Mirzaan';
export const girlName = 'Amega';

export const createStoryScript = (boyName, girlName) => [
  {
    event: 'entrance',
    targetX: -10,
    dialogues: [
      { who: 'boy', text: `Happy New Year, ${girlName}. Our first one together—let’s make it count.`, delay: 2800 },
      { who: 'boy', text: 'Come here, stop fixing your coat and let me pull you inside.', delay: 2500 },
      { who: 'boy', text: 'Every light in this place feels brighter tonight just because you’re next to me.', delay: 3000 },
    ],
  },
  {
    event: 'ringToss',
    targetX: 0,
    dialogues: [
      { who: 'boy', text: `I’m winning that bear for you tonight, ${girlName}—no excuses.`, delay: 2600 },
      { who: 'boy', text: 'Even if I miss every single ring, I still got the best prize walking beside me.', delay: 3000 },
      { who: 'boy', text: 'Hold onto my hand, okay? I’m taking you somewhere better next.', delay: 2600 },
    ],
  },
  {
    event: 'ferrisWheel',
    targetX: 12,
    dialogues: [
      { who: 'boy', text: 'Up here, right before midnight, it’s just us and the sky.', delay: 2700 },
      { who: 'boy', text: `Best decision I made all year was asking you out, ${girlName}.`, delay: 2900 },
      { who: 'boy', text: 'Whatever this next year brings, I want to drag you to every single stop with me.', delay: 3200 },
    ],
  },
];

export const START_X = -14.2;

/**
 * Runs the async/await story timeline cleanly with cancellation guards so
 * Play, Replay, and Reset can never cause overlapping timelines.
 */
export class StoryController {
  constructor({ characters, dialogue, onStateChange, onStopChange }) {
    this.characters = characters;
    this.dialogue = dialogue;
    this.onStateChange = onStateChange;
    this.onStopChange = onStopChange;

    this.script = createStoryScript(boyName, girlName);
    this.isWalking = false;
    this.state = 'idle'; // 'idle' | 'playing' | 'finished'
    this.currentStop = 'entrance';
    this.runId = 0;
  }

  /**
   * Cancels any running wait or walk loop cleanly.
   */
  _isCancelled(id) {
    return id !== this.runId;
  }

  _setState(nextState) {
    this.state = nextState;
    if (this.onStateChange) this.onStateChange(nextState);
  }

  _setStop(stopEvent) {
    this.currentStop = stopEvent;
    if (this.onStopChange) this.onStopChange(stopEvent);
  }

  _wait(ms, id) {
    return new Promise((resolve) => {
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        resolve(!this._isCancelled(id));
      }, ms);

      const checkCancel = () => {
        if (settled) return;
        if (this._isCancelled(id)) {
          settled = true;
          window.clearTimeout(timer);
          resolve(false);
        } else {
          requestAnimationFrame(checkCancel);
        }
      };
      requestAnimationFrame(checkCancel);
    });
  }

  /**
   * Smoothly walks the couple along X using ease-in-out cubic pacing.
   */
  _walkTo(targetX, id) {
    const startX = this.characters.getPositionX();
    const distance = Math.abs(targetX - startX);
    if (distance < 0.05) return Promise.resolve(true);

    // Gentle romantic stroll speed (~2.4 units/sec)
    const durationMs = Math.max(1200, (distance / 2.4) * 1000);
    const startTime = performance.now();
    this.isWalking = true;

    return new Promise((resolve) => {
      const step = (now) => {
        if (this._isCancelled(id)) {
          this.isWalking = false;
          resolve(false);
          return;
        }
        const rawT = Math.min(1, (now - startTime) / durationMs);
        // Smooth ease-in-out curve
        const eased =
          rawT < 0.5
            ? 2 * rawT * rawT
            : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
        this.characters.setPositionX(startX + (targetX - startX) * eased);

        if (rawT < 1) {
          requestAnimationFrame(step);
        } else {
          this.isWalking = false;
          resolve(true);
        }
      };
      requestAnimationFrame(step);
    });
  }

  /**
   * Begins the story from the entrance approach through the Ferris wheel.
   */
  async play() {
    if (this.state === 'playing') return;

    this.runId += 1;
    const id = this.runId;

    this.dialogue.hide();
    this.characters.setPositionX(START_X);
    this._setStop('entrance');
    this._setState('playing');

    for (const stop of this.script) {
      this._setStop(stop.event);

      // Walk smoothly to this attraction
      const walked = await this._walkTo(stop.targetX, id);
      if (!walked) return;

      // Soft settle pause on arrival before speaking
      const settled = await this._wait(380, id);
      if (!settled) return;

      // Display only the boy's dialogue lines
      for (const line of stop.dialogues) {
        if (line.who !== 'boy') continue;
        if (this._isCancelled(id)) return;

        this.dialogue.show(line.text, boyName);
        const held = await this._wait(line.delay, id);
        if (!held) return;

        this.dialogue.hide();
        const gap = await this._wait(280, id);
        if (!gap) return;
      }

      // Brief loving glance before heading to the next stop
      const pause = await this._wait(450, id);
      if (!pause) return;
    }

    if (!this._isCancelled(id)) {
      this.isWalking = false;
      this._setState('finished');
    }
  }

  /**
   * Resets timeline and returns the couple cleanly to the starting position.
   */
  reset() {
    this.runId += 1;
    this.isWalking = false;
    this.dialogue.hide();
    this.characters.setPositionX(START_X);
    this._setStop('entrance');
    this._setState('idle');
  }

  /**
   * Cleanly cancels and replays the full story from the beginning.
   */
  replay() {
    this.reset();
    // Next frame guarantees clean UI state reset before launching
    requestAnimationFrame(() => {
      this.play();
    });
  }
}
