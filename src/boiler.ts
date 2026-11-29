/**
 * The boiler card: what the boiler is doing and why, how much load it is working against, and how
 * many rooms are behind it — the question the full card answers with rooms and problems as well.
 *
 * It carries no name: the icon says what it is, and at half a section's width "Heating Controller"
 * would be cut off anyway. The headline is what the rooms are doing, or the first problem.
 */

import { css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';

import { HeatingCard } from './base-card';
import type { GridOptions } from './base-card';
import { baseStyles } from './base-styles';
import { formatNumber } from './format';
import { roomsSummary } from './summary';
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

      .bar {
        position: relative;
        height: 10px;
        margin: 8px 0 0;
        border-radius: 5px;
        background: rgba(var(--rgb-grey-color, 158, 158, 158), 0.18);
      }

      .fill {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: 5px;
      }

      .fill.high {
        background: rgb(var(--rgb-orange-color, 255, 152, 0));
      }

      .fill.low {
        background: rgb(var(--rgb-amber-color, 255, 193, 7));
      }

      .fill.none {
        background: rgba(var(--rgb-grey-color, 158, 158, 158), 0.55);
      }

      .tick {
        position: absolute;
        top: -4px;
        bottom: -4px;
        width: 2px;
        border-radius: 2px;
        background: rgba(var(--rgb-grey-color, 158, 158, 158), 0.55);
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

    return html`<ha-card>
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
      ${this._load(view)}</ha-card
    >`;
  }

  private _load(view: CardView): TemplateResult {
    const { load, startLoad, stopLoad } = view.boiler;
    if (load === undefined) {
      return html`<div class="foot"><span></span></div>`;
    }

    const scale = Math.max(8, Math.ceil(load * 1.1));
    const width = Math.min(100, Math.max(0, (load / scale) * 100));
    const position = (value: number): number => Math.min(100, Math.max(0, (value / scale) * 100));
    const known = startLoad !== undefined || stopLoad !== undefined;
    const tone = known
      ? startLoad !== undefined && load >= startLoad
        ? 'high'
        : stopLoad !== undefined && load >= stopLoad
          ? 'low'
          : 'none'
      : view.boiler.heating
        ? 'high'
        : 'none';

    const marks = [
      stopLoad === undefined ? '' : `Stop ${formatNumber(stopLoad)}`,
      startLoad === undefined ? '' : `Start ${formatNumber(startLoad)}`,
    ]
      .filter((part) => part !== '')
      .join(' · ');

    return html`<div class="bar">
        <span class="fill ${tone}" style="width: ${width}%"></span>
        ${
          stopLoad === undefined
            ? nothing
            : html`<span class="tick" style="left: ${position(stopLoad)}%"></span>`
        }
        ${
          startLoad === undefined
            ? nothing
            : html`<span class="tick" style="left: ${position(startLoad)}%"></span>`
        }
      </div>
      <div class="foot">
        <span>${marks}</span>
        <span>${formatNumber(load)} m²·K</span>
      </div>`;
  }
}
