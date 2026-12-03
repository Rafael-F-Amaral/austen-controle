import type { ShiftState } from '../types/supervisao';

export const SHIFT_MAX_SECONDS = Math.round(8.47 * 3600); // 30492 seconds

const MORNING_COFFEE_START = 9.5 * 3600; // 34200 (09:30)
const MORNING_COFFEE_END = 9.666 * 3600; // 34797.6 (~09:40)
const LUNCH_START = 12 * 3600; // 43200 (12:00)
const LUNCH_END = 13 * 3600; // 46800 (13:00)
const AFTERNOON_COFFEE_START = 15.5 * 3600; // 55800 (15:30)
const AFTERNOON_COFFEE_END = 15.666 * 3600; // 56397.6 (~15:40)

export function getAutoPauseReason(simTime: number): ShiftState['pauseReason'] {
  if (simTime >= MORNING_COFFEE_START && simTime < MORNING_COFFEE_END) {
    return 'cafe_manha';
  }
  if (simTime >= LUNCH_START && simTime < LUNCH_END) {
    return 'almoco';
  }
  if (simTime >= AFTERNOON_COFFEE_START && simTime < AFTERNOON_COFFEE_END) {
    return 'cafe_tarde';
  }
  return null;
}

export function getElapsedActiveSeconds(simTime: number): number {
  const start = 7 * 3600; // 07:00
  if (simTime <= start) return 0;
  if (simTime >= 17 * 3600) return SHIFT_MAX_SECONDS; // 8.47 hours * 3600

  let elapsed = simTime - start;

  // 1. Morning coffee (09:30 - 09:45, i.e., 34200 to 35100)
  const mcStart = 9.5 * 3600; // 34200
  const mcEnd = 9.75 * 3600; // 35100
  if (simTime >= mcEnd) {
    elapsed -= 900;
  } else if (simTime > mcStart) {
    elapsed -= simTime - mcStart;
  }

  // 2. Lunch (12:00 - 13:10, i.e., 43200 to 47400)
  const lStart = 12 * 3600; // 43200
  const lEnd = 13.16666 * 3600; // 47400
  if (simTime >= lEnd) {
    elapsed -= 4200;
  } else if (simTime > lStart) {
    elapsed -= simTime - lStart;
  }

  // 3. Afternoon coffee (15:30 - 15:36:48, i.e., 55800 to 56208)
  const acStart = 15.5 * 3600; // 55800
  const acEnd = 56208;
  if (simTime >= acEnd) {
    elapsed -= 408;
  } else if (simTime > acStart) {
    elapsed -= simTime - acStart;
  }

  return elapsed;
}

export function calculateRemainingShiftSeconds(simTime: number): number {
  const elapsed = getElapsedActiveSeconds(simTime);
  return Math.max(0, Math.round(SHIFT_MAX_SECONDS - elapsed));
}
