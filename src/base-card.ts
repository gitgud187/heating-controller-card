/**
 * What every heating card shares: it receives `hass`, it validates its configuration, and it
 * builds the view the concrete card draws.
 */

import { LitElement } from 'lit';
import type { PropertyValues } from 'lit';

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

export abstract class HeatingCard extends LitElement {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
  };

  declare public hass: HomeAssistant;
  declare public config: HeatingControllerCardConfig;

  protected _view?: CardView;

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
    this.config = config;
  }

  /** Every card finds the controller itself, so none needs configuration. */
  public static getStubConfig(): HeatingControllerCardConfig {
    return {};
  }

  /** The only option: which controller, when the house has more than one. */
  public static getConfigForm(): Record<string, unknown> {
    return {
      schema: [{ name: 'controller', selector: { device: { integration: PLATFORM } } }],
      computeLabel: (schema: { name?: string }): string | undefined =>
        schema.name === 'controller' ? 'Controller' : undefined,
      computeHelper: (schema: { name?: string }): string | undefined =>
        schema.name === 'controller'
          ? 'Only needed when you run more than one heating controller.'
          : undefined,
    };
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('hass') || changed.has('config')) {
      this._view = this.hass === undefined ? undefined : buildView(this.hass, this.config ?? {});
    }
  }
}
