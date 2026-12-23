import type { ChildTurn } from './conversation';

// Decides from volume readings alone when the child spoke and when the turn is over.
// Volumes are in dBFS: 0 is the loudest, a quiet room is around -60.
const START_IGNORE_MS = 300; // the tap on the button and the microphone opening
const END_SILENCE_MS = 1600; // silence after speech that ends the turn
const NO_SPEECH_MS = 7000; // give up waiting
const MAX_MS = 15000;
const NO_SIGNAL_DB = -100; // iOS reports -120 or -160 until the first sound arrives; that is not a quiet room
const ABOVE_ROOM_DB = 10; // speech is at least this much louder than the room
const LOWEST_DB = -50;
const HIGHEST_DB = -25;

export function createTurnDetector(startedAt: number) {
  let readings = 0;
  let floor = Infinity; // quietest real reading so far = the room noise
  let firstLoud = 0;
  let lastLoud = 0;

  return {
    /** Takes one reading. `loud` = the child is heard now, `ended` = the turn is over. */
    add(db: number | undefined, now: number): { loud: boolean; ended: boolean } {
      let loud = false;
      if (typeof db === 'number' && Number.isFinite(db)) {
        readings++;
        if (db > NO_SIGNAL_DB) floor = Math.min(floor, db);
        const threshold = Math.min(HIGHEST_DB, Math.max(LOWEST_DB, floor + ABOVE_ROOM_DB));
        loud = now - startedAt > START_IGNORE_MS && db > threshold;
        if (loud) {
          firstLoud ||= now;
          lastLoud = now;
        }
      }
      const ended =
        (firstLoud > 0 && now - lastLoud > END_SILENCE_MS) ||
        (firstLoud === 0 && now - startedAt > NO_SPEECH_MS) ||
        now - startedAt > MAX_MS;
      return { loud, ended };
    },
    result(now: number): ChildTurn {
      // if no volume readings arrive at all (some devices / web), fall back to "held the turn long enough"
      const spoke = readings > 2 ? firstLoud > 0 : now - startedAt > 1200;
      const durationSec = spoke && firstLoud ? Math.max(0.3, (lastLoud - firstLoud) / 1000) : 0;
      // one loud reading is more likely a knock than a word
      const speech =
        lastLoud > firstLoud
          ? { from: (firstLoud - startedAt) / 1000, to: (lastLoud - startedAt) / 1000 }
          : undefined;
      return { spoke, durationSec, speech };
    },
  };
}
