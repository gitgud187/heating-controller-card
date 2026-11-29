import { formatNumber } from './format';
import type { ColorName } from './ui';
import type { CardView } from './view';

/**
 * What the rooms are doing, in a few words, and how urgent that reads.
 *
 * A fraction rather than "2 of 4": the small cards are narrow, and "2/4 heating" says the same.
 */
export function roomsSummary(view: CardView): { text: string; tone: ColorName } {
  const total = view.rooms.length;
  if (total === 0) {
    return { text: 'No rooms configured', tone: 'grey' };
  }
  const heating = view.rooms.filter((room) => room.status === 'served').length;
  if (heating > 0) {
    return { text: `${heating}/${total} heating`, tone: 'orange' };
  }
  const waiting = view.rooms.filter((room) => room.status === 'waiting_for_valve').length;
  if (waiting > 0) {
    return { text: `${waiting}/${total} waiting`, tone: 'amber' };
  }
  const satisfied = view.rooms.filter((room) => room.status === 'satisfied').length;
  return {
    text: `${satisfied}/${total} satisfied`,
    tone: satisfied === total ? 'green' : 'grey',
  };
}

/**
 * The load as one line, with the threshold that matters next: the stop threshold while the boiler
 * runs, the start threshold while it is off and could start. Paused, locked out or unavailable,
 * no threshold applies.
 */
export function loadLine(view: CardView): string | undefined {
  const { load, startLoad, stopLoad, heating, state } = view.boiler;
  if (load === undefined) {
    return undefined;
  }
  const text = `Load ${formatNumber(load)} m²·K`;
  if (heating && stopLoad !== undefined) {
    return `${text} · stops below ${formatNumber(stopLoad)}`;
  }
  if (!heating && state === 'off' && startLoad !== undefined) {
    return `${text} · starts at ${formatNumber(startLoad)}`;
  }
  return text;
}
