/**
 * What every heating card shares: it receives `hass`, it validates its configuration, and it
 * builds the view the concrete card draws.
 */

import { LitElement } from 'lit';
import type { PropertyValues } from 'lit';

import { actionLabel, actionsSchema, fireAction, GestureHandler } from './actions';
import type { Actions } from './actions';
import { PLATFORM } from './discovery';
import type { HeatingControllerCardConfig, HomeAssistant } from './types';
import type { CardView } from './view';
import { buildView } from './view';

/**
 * The size hint for the sections view, in its grid units: 12 columns per section, rows of 56 px
 * with an 8 px gap. Without `rows` Home Assistant cannot tell how tall the card is meant to be.
 */
export interface GridOptions {
  columns: number;
  rows: number | 'auto';
  min_columns: number;
  min_rows: number;
}

/** Rows a card of `height` px needs in the sections grid (56 px rows, 8 px gaps). */
export function rowsFor(height: number): number {
  return Math.max(1, Math.ceil((height + 8) / 64));
}

const ACTION_KEYS = [
  'tap_action',
  'hold_action',
  'double_tap_action',
  'room_tap_action',
  'room_hold_action',
  'room_double_tap_action',
] as const;

const LABELS: Record<string, string> = {
  controller: 'Controller',
  room_controls: 'Room controls',
};

const HELPERS: Record<string, string> = {
  controller: 'Only needed when you run more than one heating controller.',
  room_controls: "A − / + stepper on every room that sets its thermostat's target.",
};

/** The editor form: the controller picker first, then whatever the card adds. */
export function configForm(extra: Record<string, unknown>[]): Record<string, unknown> {
  return {
    schema: [{ name: 'controller', selector: { device: { integration: PLATFORM } } }, ...extra],
    computeLabel: (schema: { name?: string }): string | undefined =>
      (schema.name === undefined ? undefined : LABELS[schema.name]) ?? actionLabel(schema.name),
    computeHelper: (schema: { name?: string }): string | undefined =>
      schema.name === undefined ? undefined : HELPERS[schema.name],
  };
}

export abstract class HeatingCard extends LitElement {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
    // Set by Home Assistant: "grid" in the sections view. Reflected for the styles.
    layout: { type: String, reflect: true },
  };

  declare public hass: HomeAssistant;
  declare public config: HeatingControllerCardConfig;
  declare public layout: string | undefined;

  protected _view?: CardView;

  private _gestures = new Map<string, GestureHandler>();

  /**
   * The gesture handler of one element (`key` stays the same across renders, so its timers
   * survive them), pointed at this render's actions and entity.
   */
  protected gesture(key: string, entity: string | undefined, actions: Actions): GestureHandler {
    let handler = this._gestures.get(key);
    if (handler === undefined) {
      handler = new GestureHandler();
      this._gestures.set(key, handler);
    }
    return handler.update(actions, (gesture) => {
      fireAction(this, entity, actions, gesture);
    });
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const handler of this._gestures.values()) {
      handler.dispose();
    }
    this._gestures.clear();
  }

  public setConfig(config: HeatingControllerCardConfig): void {
    if (typeof config !== 'object' || config === null) {
      throw new Error('Invalid configuration');
    }
    if (config.controller !== undefined && typeof config.controller !== 'string') {
      throw new Error('"controller" must be a device id');
    }
    if (config.room_controls !== undefined && typeof config.room_controls !== 'boolean') {
      throw new Error('"room_controls" must be true or false');
    }
    for (const key of ACTION_KEYS) {
      const action: unknown = config[key];
      if (
        action !== undefined &&
        (typeof action !== 'object' ||
          action === null ||
          typeof (action as { action?: unknown }).action !== 'string')
      ) {
        throw new Error(`"${key}" must be an action, e.g. { action: more-info }`);
      }
    }
    this.config = config;
  }

  /** Every card finds the controller itself, so none needs configuration. */
  public static getStubConfig(): HeatingControllerCardConfig {
    return {};
  }

  /** Which controller, when the house has more than one, and what a tap on the card does. */
  public static getConfigForm(): Record<string, unknown> {
    return configForm([actionsSchema('Interactions', '')]);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('hass') || changed.has('config')) {
      this._view = this.hass === undefined ? undefined : buildView(this.hass, this.config ?? {});
    }
  }
}
