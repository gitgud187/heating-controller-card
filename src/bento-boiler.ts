/**
 * The boiler as one bento tile: the output as the big value, why it runs (or does not) under it,
 * and the tile filled in its accent up to the output, as a dimmer tile fills to its brightness.
 */

import { css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';

import { boilerActions } from './actions';
import type { GridOptions } from './base-card';
import { HeatingCard } from './base-card';
import { bentoStyles, boilerTile, checkBentoConfig } from './bento';
import type { BentoConfig } from './bento';

const BOILER_ICONS: Record<string, string> = {
  on: 'mdi:fire',
  off: 'mdi:fire-off',
  paused: 'mdi:pause',
  locked_out: 'mdi:lock',
  unavailable: 'mdi:wifi-off',
};

export class HeatingControllerBentoBoiler extends HeatingCard {
  static override styles = [
    bentoStyles,
    css`
      .tile.fill {
        background: linear-gradient(
          90deg,
          color-mix(in srgb, var(--accent) 26%, var(--bento-base)) 0 var(--fill),
          color-mix(in srgb, var(--accent) 7%, var(--bento-base)) var(--fill) 100%
        );
      }

      .active .icon ha-icon {
        transform-origin: 50% 85%;
        /* a few flickers, then still: an endless one keeps a wall tablet busy */
        animation: flicker 1.6s ease-in-out 8;
      }

      @keyframes flicker {
        0%,
        100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.1, 1.16);
        }
      }
    `,
  ];

  declare public config: BentoConfig;

  public override setConfig(config: BentoConfig): void {
    super.setConfig(config);
    checkBentoConfig(config);
  }

  public getCardSize(): number {
    return 2;
  }

  public getGridOptions(): GridOptions {
    return { columns: 12, rows: 'auto', min_columns: 6, min_rows: 2 };
  }

  protected override render(): TemplateResult | typeof nothing {
    if (this.hass === undefined) {
      return nothing;
    }
    const view = this._view;
    if (view === undefined) {
      return html`<div class="tile alert" style="--alert: ${this._alertColor()}">
        <div class="main">
          <div class="value">Not found</div>
          <div class="name">Heating Controller</div>
          <div class="detail">Set the integration up first.</div>
        </div>
      </div>`;
    }

    const text = boilerTile(view, this.config);
    const output = view.boiler.output;
    const fill = text.active && !text.alert && output !== undefined;
    const g = this.gesture('boiler', view.entities.boiler, boilerActions(this.config ?? {}));
    const a = g.interactive;
    const iconName = this.config?.icon ?? BOILER_ICONS[view.boiler.state] ?? 'mdi:radiator';
    const classes = [
      'tile',
      text.alert ? 'alert' : text.active ? 'active' : '',
      fill ? 'fill' : '',
      a ? 'actionable' : '',
    ].join(' ');

    return html`<div
      class=${classes}
      style="--accent: ${this._accent()}; --alert: ${this._alertColor()}; --fill: ${
        fill ? `${Math.max(0, Math.min(100, output)).toFixed(1)}%` : '0%'
      }"
      role=${a ? 'button' : nothing}
      tabindex=${a ? 0 : nothing}
      @pointerdown=${a ? g.down : nothing}
      @pointermove=${a ? g.move : nothing}
      @pointercancel=${a ? g.cancel : nothing}
      @pointerleave=${a ? g.cancel : nothing}
      @click=${a ? g.click : nothing}
      @keydown=${a ? g.key : nothing}
      @contextmenu=${a ? g.menu : nothing}
    >
      <div class="main">
        <div class="value">${text.value}</div>
        <div class="icon"><ha-icon .icon=${iconName}></ha-icon></div>
        <div class="name">${text.name}</div>
        <div class="detail">${text.detail || ' '}</div>
      </div>
    </div>`;
  }

  private _accent(): string {
    return this.config?.accent ?? 'rgb(var(--rgb-deep-orange-color, 255, 112, 67))';
  }

  private _alertColor(): string {
    return this.config?.alert_color ?? 'var(--error-color, #db4437)';
  }
}
