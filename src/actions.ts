/**
 * Tap, hold and double tap, as Mushroom's cards and Home Assistant's own cards handle them.
 *
 * The card only recognises the gesture. What happens is the user's action config, run by Home
 * Assistant itself: the card fires `hass-action` with the config and the gesture, the same event
 * Mushroom fires, so every action the frontend knows (more-info, navigate, perform-action, url,
 * toggle, assist, none) works without the card knowing about it.
 */

import type { ActionConfig, HeatingControllerCardConfig } from './types';

export type Gesture = 'tap' | 'hold' | 'double_tap';

/** Held this long, a press is a hold (Mushroom and Home Assistant: 500 ms). */
export const HOLD_MS = 500;
/** A second tap within this long is a double tap (Mushroom and Home Assistant: 250 ms). */
export const DOUBLE_TAP_MS = 250;
/** A pointer that moves further than this is a scroll, not a press. */
const MOVE_PX = 10;

export interface Actions {
  tap_action: ActionConfig;
  hold_action: ActionConfig;
  double_tap_action: ActionConfig;
}

const MORE_INFO: ActionConfig = { action: 'more-info' };
const NONE: ActionConfig = { action: 'none' };

/** The boiler's actions, with Mushroom's defaults: tap and hold open it, double tap does nothing. */
export function boilerActions(config: HeatingControllerCardConfig): Actions {
  return {
    tap_action: config.tap_action ?? MORE_INFO,
    hold_action: config.hold_action ?? MORE_INFO,
    double_tap_action: config.double_tap_action ?? NONE,
  };
}

/** A room's actions, run on its thermostat; the same defaults. */
export function roomActions(config: HeatingControllerCardConfig): Actions {
  return {
    tap_action: config.room_tap_action ?? MORE_INFO,
    hold_action: config.room_hold_action ?? MORE_INFO,
    double_tap_action: config.room_double_tap_action ?? NONE,
  };
}

/** Hands one gesture to Home Assistant, which runs the configured action on `entity`. */
export function fireAction(
  node: HTMLElement,
  entity: string | undefined,
  actions: Actions,
  gesture: Gesture,
): void {
  node.dispatchEvent(
    new CustomEvent('hass-action', {
      detail: {
        config: { ...(entity === undefined ? {} : { entity }), ...actions },
        action: gesture,
      },
      bubbles: true,
      composed: true,
    }),
  );
}

const active = (action: ActionConfig): boolean => action.action !== 'none';

/**
 * Recognises the gestures on one element. A card keeps one per element across renders (the
 * timers live here) and wires its handlers into the template.
 *
 * Without a double tap action a tap runs at once; with one, a tap waits 250 ms for a second.
 * A hold runs when the press is released, as in Mushroom.
 */
export class GestureHandler {
  private actions: Actions = { tap_action: NONE, hold_action: NONE, double_tap_action: NONE };
  private run: (gesture: Gesture) => void = () => undefined;
  private holdTimer?: ReturnType<typeof setTimeout>;
  private doubleTimer?: ReturnType<typeof setTimeout>;
  private held = false;
  private moved = false;
  private start?: { x: number; y: number };

  /** Points the handler at this render's actions and what to call with a gesture. */
  public update(actions: Actions, run: (gesture: Gesture) => void): this {
    this.actions = actions;
    this.run = run;
    return this;
  }

  public get interactive(): boolean {
    return (
      active(this.actions.tap_action) ||
      active(this.actions.hold_action) ||
      active(this.actions.double_tap_action)
    );
  }

  public readonly down = (event: PointerEvent): void => {
    if (event.button !== 0) {
      return;
    }
    this.held = false;
    this.moved = false;
    this.start = { x: event.clientX, y: event.clientY };
    clearTimeout(this.holdTimer);
    if (active(this.actions.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
      }, HOLD_MS);
    }
  };

  public readonly move = (event: PointerEvent): void => {
    if (this.start === undefined) {
      return;
    }
    if (Math.hypot(event.clientX - this.start.x, event.clientY - this.start.y) > MOVE_PX) {
      this.moved = true;
      clearTimeout(this.holdTimer);
    }
  };

  public readonly cancel = (): void => {
    this.start = undefined;
    clearTimeout(this.holdTimer);
  };

  public readonly click = (event: MouseEvent): void => {
    event.stopPropagation();
    clearTimeout(this.holdTimer);
    this.start = undefined;
    if (this.moved) {
      this.moved = false;
      return;
    }
    if (this.held) {
      this.held = false;
      this.run('hold');
      return;
    }
    this.tap();
  };

  public readonly key = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    event.preventDefault();
    this.run('tap');
  };

  /** A hold shows no context menu, on touch screens least of all. */
  public readonly menu = (event: Event): void => {
    if (active(this.actions.hold_action)) {
      event.preventDefault();
    }
  };

  public dispose(): void {
    clearTimeout(this.holdTimer);
    clearTimeout(this.doubleTimer);
  }

  private tap(): void {
    if (!active(this.actions.double_tap_action)) {
      this.run('tap');
      return;
    }
    if (this.doubleTimer !== undefined) {
      clearTimeout(this.doubleTimer);
      this.doubleTimer = undefined;
      this.run('double_tap');
      return;
    }
    this.doubleTimer = setTimeout(() => {
      this.doubleTimer = undefined;
      this.run('tap');
    }, DOUBLE_TAP_MS);
  }
}

/** The editor fields for one set of actions, folded away as Mushroom's "Interactions". */
export function actionsSchema(title: string, prefix: '' | 'room_'): Record<string, unknown> {
  return {
    type: 'expandable',
    name: '',
    flatten: true,
    title,
    icon: 'mdi:gesture-tap',
    schema: [
      { name: `${prefix}tap_action`, selector: { ui_action: {} } },
      { name: `${prefix}hold_action`, selector: { ui_action: {} } },
      { name: `${prefix}double_tap_action`, selector: { ui_action: {} } },
    ],
  };
}

/** Labels for the action fields of `actionsSchema`. */
export function actionLabel(name: string | undefined): string | undefined {
  switch (name?.replace(/^room_/, '')) {
    case 'tap_action':
      return 'Tap';
    case 'hold_action':
      return 'Hold';
    case 'double_tap_action':
      return 'Double tap';
    default:
      return undefined;
  }
}
