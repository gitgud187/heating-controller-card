/**
 * The boiler card: what the boiler is doing and why, how hard it runs, the load against the
 * threshold that matters next, and how many rooms are behind it — the question the full card answers with rooms and problems as well.
 *
 * It carries no name: the icon says what it is, and at half a section's width "Heating Controller"
 * would be cut off anyway. The headline is what the rooms are doing, or the first problem.
 */

import { css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';

import { boilerActions } from './actions';
import { HeatingCard } from './base-card';
import type { GridOptions } from './base-card';
import { baseStyles } from './base-styles';
import { formatNumber } from './format';
import { loadLine, roomsSummary } from './summary';
import { BOILER_STATE, color, emptyBlock, icon, REASON_COLORS, shape } from './ui';
import type { ColorName } from './ui';
import type { CardView } from './view';

export class HeatingControllerBoiler extends HeatingCard {
  static override styles = [
    baseStyles,
    css`
      ha-card {
        padding: 10px 12px;
      }

      /* Mushroom's icon size, as on the tile and the Mushroom cards beside it. */
      .shape {
        width: var(--mush-icon-size, 36px);
        height: var(--mush-icon-size, 36px);
      }

      .head {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .headline {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        font-size: 0.88rem;
        font-weight: 500;
        color: rgb(var(--c));
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .reason {
        display: flex;
        align-items: baseline;
        gap: 6px;
        margin-top: 6px;
        font-size: 0.78rem;
      }

      .reason .dot {
        margin-right: 0;
      }

      /* One line, so the card fits its two rows; the full card shows the whole sentence. */
      .text {
        min-width: 0;
        overflow: hidden;
        color: var(--primary-text-color);
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .end {
        flex: none;
        text-align: right;
        white-space: nowrap;
      }

      /* The output on the boiler's 0–100 % scale, empty while it is off. */
      .bar {
        display: flex;
        height: 8px;
        margin: 10px 0 0;
        overflow: hidden;
        border-radius: 4px;
        background: rgba(var(--rgb-grey-color, 158, 158, 158), 0.18);
      }

      .bar i {
        height: 100%;
      }

      .foot {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        margin-top: 5px;
        font-size: 0.68rem;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
    `,
  ];

  public getCardSize(): number {
    return 2;
  }

  public getGridOptions(): GridOptions {
    return { columns: 6, rows: 2, min_columns: 3, min_rows: 2 };
  }

  protected override render(): TemplateResult | typeof nothing {
    if (this.hass === undefined) {
      return nothing;
    }
    const view = this._view;
    if (view === undefined) {
      return html`<ha-card>
        ${emptyBlock(
          'alert',
          'amber',
          'Heating Controller not found',
          'Set the integration up, or point this card at a controller in its settings.',
        )}
      </ha-card>`;
    }

    const boiler = view.boiler;
    const state = BOILER_STATE[boiler.state] ?? BOILER_STATE['unavailable'];
    const problem = view.problems[0];
    const summary =
      problem === undefined
        ? roomsSummary(view)
        : {
            text: `${problem.title}${view.problems.length > 1 ? ` +${view.problems.length - 1}` : ''}`,
            tone: 'red' as ColorName,
          };
    const reasonTone =
      boiler.reason === undefined ? 'grey' : (REASON_COLORS[boiler.reason.code] ?? 'grey');

    // The whole card runs the boiler actions, as a Mushroom entity card does.
    const g = this.gesture('boiler', view.entities.boiler, boilerActions(this.config ?? {}));
    const a = view.entities.boiler !== undefined && g.interactive;
    return html`<ha-card
      class="${a ? 'actionable' : ''}"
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
      <div class="head">
        ${shape(state?.icon ?? 'radiator-off', state?.color ?? 'grey', true)}
        <div class="headline" style="--c: ${color(summary.tone)}">${summary.text}</div>
        <div class="end">
          ${
            boiler.heating && boiler.output !== undefined
              ? html`<span class="hero"
                  ><b>${formatNumber(boiler.output, 0)}</b><small>%</small></span
                >`
              : html`<span class="chip" style="--c: ${color(state?.color ?? 'grey')}"
                  >${icon(state?.icon ?? 'radiator-off')}${boiler.label}</span
                >`
          }
        </div>
      </div>
      <div class="reason" style="--c: ${color(reasonTone)}">
        <span class="dot"></span
        ><span class="text" title=${boiler.reason?.message ?? boiler.label}
          >${boiler.reason?.message ?? boiler.label}</span
        >
      </div>
      ${this._output(view)}</ha-card
    >`;
  }

  private _output(view: CardView): TemplateResult {
    const { output, base, proportional, integral, heating } = view.boiler;
    const value = heating && output !== undefined ? output : 0;
    const terms =
      heating && base !== undefined && proportional !== undefined && integral !== undefined;
    const line = loadLine(view);
    return html`<div class="bar">
        ${
          terms
            ? html`<i
                  style="flex: 0 0 ${Math.max(0, base)}%; background: rgb(${color('primary')})"
                ></i>
                <i
                  style="flex: 0 0 ${Math.max(0, proportional)}%; background: rgb(${color('teal')})"
                ></i>
                <i
                  style="flex: 0 0 ${Math.max(0, integral)}%; background: rgb(${color('purple')})"
                ></i>`
            : html`<i style="flex: 0 0 ${value}%; background: rgb(${color('primary')})"></i>`
        }
      </div>
      <div class="foot"><span>${line ?? ''}</span></div>`;
  }
}
