/**
 * What the cards share: the palette, the shapes and the maps from an integration state to an
 * icon and a colour.
 */

import { html } from 'lit';
import type { TemplateResult } from 'lit';

import { iconPath } from './icons';

/**
 * The palette, with the Material value as a fallback.
 *
 * Home Assistant does not define every `--rgb-*` variable in every theme (grey is missing from
 * the default one), and an undefined variable in `rgba()` invalidates the whole declaration,
 * which would paint nothing at all. The fallback keeps the card drawn.
 */
export const COLORS = {
  grey: ['--rgb-grey-color', '158, 158, 158'],
  orange: ['--rgb-orange-color', '255, 152, 0'],
  amber: ['--rgb-amber-color', '255, 193, 7'],
  green: ['--rgb-green-color', '76, 175, 80'],
  red: ['--rgb-red-color', '244, 67, 54'],
  blue: ['--rgb-blue-color', '33, 150, 243'],
  purple: ['--rgb-purple-color', '156, 39, 176'],
  teal: ['--rgb-teal-color', '0, 150, 136'],
  primary: ['--rgb-primary-color', '3, 169, 244'],
} as const;

export type ColorName = keyof typeof COLORS;

/** A theme colour as a CSS value, with its fallback. */
export const color = (name: ColorName): string => `var(${COLORS[name][0]}, ${COLORS[name][1]})`;

export const icon = (name: string): TemplateResult =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${iconPath(name)}></path></svg>`;

export const shape = (name: string, tone: ColorName, small = false): TemplateResult =>
  html`<div class="shape ${small ? 'small' : ''}" style="--c: ${color(tone)}">${icon(name)}</div>`;

/** A small box for a card that has nothing to show. */
export const emptyBlock = (
  iconName: string,
  tone: ColorName,
  title: string,
  text: string,
): TemplateResult =>
  html`<div class="empty">
    ${shape(iconName, tone)}
    <div>
      <div class="empty-title">${title}</div>
      <div class="empty-sub">${text}</div>
    </div>
  </div>`;

export const ROOM_STATUS: Record<string, { icon: string; color: ColorName }> = {
  served: { icon: 'radiator', color: 'orange' },
  waiting_for_valve: { icon: 'timer-sand', color: 'amber' },
  satisfied: { icon: 'check-circle', color: 'green' },
  blocked: { icon: 'valve-closed', color: 'red' },
  window_open: { icon: 'window-open', color: 'blue' },
  thermostat_off: { icon: 'power', color: 'grey' },
  wall_invalid: { icon: 'alert-circle', color: 'red' },
  thermostat_invalid: { icon: 'alert-circle', color: 'red' },
  valve_data_missing: { icon: 'help-circle', color: 'red' },
  // The valve closed on its own near the target: the room is not a problem.
  valve_settled: { icon: 'valve-closed', color: 'grey' },
};

export const BOILER_STATE: Record<string, { icon: string; color: ColorName }> = {
  on: { icon: 'radiator', color: 'orange' },
  off: { icon: 'radiator-off', color: 'grey' },
  locked_out: { icon: 'lock', color: 'red' },
  paused: { icon: 'pause', color: 'blue' },
  unavailable: { icon: 'wifi-off', color: 'grey' },
};

/** How urgent a reason reads: starts green, running orange, waiting grey, trouble red. */
export const REASON_COLORS: Record<string, ColorName> = {
  start_load: 'green',
  start_starvation: 'green',
  running_load: 'orange',
  running_min_on: 'orange',
  running_excluded_hold: 'amber',
  waiting_load: 'grey',
  idle: 'grey',
  stop_load: 'grey',
  external_stop: 'grey',
  all_rooms_excluded: 'grey',
  min_off: 'amber',
  start_limit: 'amber',
  snapshot_incomplete: 'amber',
  snapshot_old: 'amber',
  no_open_valve: 'amber',
  paused: 'blue',
  lockout: 'red',
  max_run: 'red',
  no_progress: 'red',
  boiler_unavailable: 'red',
};
