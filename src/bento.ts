/**
 * The bento look: the tile language of a dashboard built from rounded, borderless tiles with a big
 * value top left, a round icon top right, a name and a grey detail line under it. An active tile
 * is tinted in its accent and its icon sits on a filled accent circle; a tile that needs a human is
 * tinted in the alert colour instead.
 *
 * What a tile says is worked out here, from the view, as pure functions the tests check; the
 * elements only draw it.
 */

import { css } from 'lit';

import { formatNumber } from './format';
import type { HeatingControllerCardConfig } from './types';
import type { Boiler, CardView, Room } from './view';

/** How one room is drawn: its own icon and accent, and optionally another name. */
export interface BentoRoomOptions {
  name?: string;
  icon?: string;
  color?: string;
}

export interface BentoConfig extends HeatingControllerCardConfig {
  /** The boiler tile's name, in place of the one that follows its state. */
  name?: string;
  icon?: string;
  /** The tint while the boiler heats. */
  accent?: string;
  /** The tint of a tile that needs a human. */
  alert_color?: string;
  /** Per room, by its name as the integration has it (case does not matter). */
  rooms?: Record<string, BentoRoomOptions>;
  /** Room tiles per row. */
  columns?: number;
}

/** What a tile shows. */
export interface TileText {
  value: string;
  name: string;
  detail: string;
  active: boolean;
  alert: boolean;
  /** Only the detail line is in the alert colour: worth noticing, not a problem. */
  note?: boolean;
}

const capitalise = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * The integration's sentence without its machine prefix: `off: no served room needs heat`
 * becomes `No served room needs heat`.
 */
export function plainReason(message: string | undefined): string {
  if (message === undefined) {
    return '';
  }
  return capitalise(message.replace(/^[a-z_]+:\s*/, '').trim());
}

const BOILER_VALUE: Record<string, string> = {
  off: 'Idle',
  paused: 'Paused',
  locked_out: 'Locked out',
  unavailable: 'Unavailable',
};

/** The room furthest below its target among those the boiler serves. */
function coldestServed(rooms: Room[]): Room | undefined {
  return rooms
    .filter((room) => room.status === 'served' && room.errorK !== undefined && room.errorK > 0)
    .sort((a, b) => (b.errorK ?? 0) - (a.errorK ?? 0))[0];
}

export function boilerTile(view: CardView, config: BentoConfig = {}): TileText {
  const boiler: Boiler = view.boiler;
  const problem = view.problems[0];
  const more = view.problems.length > 1 ? ` +${view.problems.length - 1}` : '';

  let value: string;
  let detail: string;
  if (boiler.heating) {
    value = boiler.output === undefined ? 'On' : `${Math.round(boiler.output)} %`;
    const cold = coldestServed(view.rooms);
    detail =
      cold === undefined
        ? plainReason(boiler.reason?.message)
        : `${cold.name} ${formatNumber(cold.errorK)}° below target`;
  } else {
    value = BOILER_VALUE[boiler.state] ?? capitalise(boiler.label || boiler.state);
    detail = plainReason(boiler.reason?.message);
  }

  return {
    value,
    name: config.name ?? (boiler.heating ? 'Heating' : 'Boiler'),
    detail: problem === undefined ? detail : `${problem.title}${more}`,
    active: boiler.heating,
    alert: problem !== undefined || boiler.state === 'locked_out',
  };
}

/** Statuses of a room that want a human. */
const ROOM_ALERTS: Record<string, string> = {
  blocked: 'Blocked',
  wall_invalid: 'Sensor problem',
  thermostat_invalid: 'Thermostat problem',
  valve_data_missing: 'No valve data',
};

const ROOM_DETAIL: Record<string, string> = {
  served: 'Heating',
  waiting_for_valve: 'Waiting for valve',
  satisfied: 'Warm enough',
  valve_settled: 'Warm enough',
  thermostat_off: 'Off',
};

export function roomTile(room: Room, options: BentoRoomOptions = {}): TileText {
  const status = room.status ?? '';
  const value = room.current === undefined ? '–' : `${formatNumber(room.current)}°`;
  const name = options.name ?? room.name;

  if (room.overheating) {
    return { value, name, detail: 'Overheating', active: false, alert: true };
  }
  const alert = ROOM_ALERTS[status];
  if (alert !== undefined) {
    return { value, name, detail: alert, active: false, alert: true };
  }
  if (status === 'window_open') {
    // As on the room tiles elsewhere on the dashboard: the line says it, the tile stays calm.
    return { value, name, detail: 'Window open', active: false, alert: false, note: true };
  }
  const heating = status === 'served';
  let detail = ROOM_DETAIL[status] ?? room.label;
  if (heating && room.valvePosition !== undefined) {
    detail = `${detail} · valve ${Math.round(room.valvePosition)} %`;
  }
  return { value, name, detail, active: heating, alert: false };
}

/** The options for a room, matched on its name without regard to case. */
export function roomOptions(config: BentoConfig, room: Room): BentoRoomOptions {
  const wanted = room.name.toLocaleLowerCase();
  for (const [key, options] of Object.entries(config.rooms ?? {})) {
    if (key.toLocaleLowerCase() === wanted) {
      return options;
    }
  }
  return {};
}

/**
 * The rooms in the order of the `rooms` option; rooms it does not name follow in their own order.
 */
export function orderRooms(config: BentoConfig, rooms: Room[]): Room[] {
  const keys = Object.keys(config.rooms ?? {}).map((key) => key.toLocaleLowerCase());
  const rank = (room: Room): number => {
    const index = keys.indexOf(room.name.toLocaleLowerCase());
    return index === -1 ? keys.length : index;
  };
  return rooms
    .map((room, index) => ({ room, index }))
    .sort((a, b) => rank(a.room) - rank(b.room) || a.index - b.index)
    .map(({ room }) => room);
}

/** Checks the bento options; Home Assistant shows the error. */
export function checkBentoConfig(config: BentoConfig): void {
  for (const key of ['name', 'icon', 'accent', 'alert_color'] as const) {
    if (config[key] !== undefined && typeof config[key] !== 'string') {
      throw new Error(`"${key}" must be text`);
    }
  }
  if (
    config.columns !== undefined &&
    (!Number.isInteger(config.columns) || config.columns < 1 || config.columns > 4)
  ) {
    throw new Error('"columns" must be a whole number from 1 to 4');
  }
  if (config.rooms !== undefined) {
    if (typeof config.rooms !== 'object' || config.rooms === null || Array.isArray(config.rooms)) {
      throw new Error('"rooms" must map a room name to its options');
    }
    for (const [room, options] of Object.entries(config.rooms)) {
      if (typeof options !== 'object' || options === null) {
        throw new Error(`"rooms.${room}" must be options, e.g. { icon: mdi:sofa }`);
      }
    }
  }
}

/**
 * The tile. Colours are mixed from `--accent` and `--alert`, which the element sets from its
 * config, so the theme's card background stays the base of every tint.
 */
export const bentoStyles = css`
  :host {
    display: block;
    /* fill the grid slot, so a tile is as tall as its neighbours in the row */
    height: 100%;
    color: var(--primary-text-color);
    --bento-base: var(--ha-card-background, var(--card-background-color));
    --bento-on-accent: var(--card-background-color, #1c1c1c);
  }

  .tile {
    position: relative;
    box-sizing: border-box;
    height: 100%;
    min-height: 99px;
    padding: 12px 14px;
    border-radius: var(--ha-card-border-radius, 18px);
    background: var(--bento-base);
    display: flex;
    flex-direction: column;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;
  }

  .tile.active {
    background: color-mix(in srgb, var(--accent) 16%, var(--bento-base));
  }

  .tile.alert {
    background: color-mix(in srgb, var(--alert) 20%, var(--bento-base));
  }

  .main {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: 1fr min-content min-content;
    grid-template-areas: 'v i' 'n n' 'd d';
    column-gap: 8px;
  }

  .actionable {
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
  }

  .actionable:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
    border-radius: 12px;
  }

  .value {
    grid-area: v;
    font-size: 30px;
    font-weight: 500;
    line-height: 1.1;
    letter-spacing: -1px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .detail.note {
    color: var(--alert);
  }

  .alert .value {
    color: color-mix(in srgb, var(--alert) 80%, var(--primary-text-color));
  }

  .icon {
    grid-area: i;
    align-self: start;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    --mdc-icon-size: 22px;
  }

  .active .icon {
    background: var(--accent);
    color: var(--bento-on-accent);
  }

  .alert .icon {
    background: var(--alert);
    color: var(--bento-on-accent);
  }

  .name {
    grid-area: n;
    margin-top: 4px;
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .detail {
    grid-area: d;
    font-size: 12px;
    color: var(--secondary-text-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      animation: none !important;
    }
  }
`;
