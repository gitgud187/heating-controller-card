/**
 * The one-line tile: for a dashboard overview next to the light and switch cards.
 *
 * It carries the boiler's state, how hard it runs, and a single line that says what is going on.
 * The full reason does not fit at this width and belongs on the big card.
 */

import { css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';

import { boilerActions } from './actions';
import { HeatingCard } from './base-card';
import type { GridOptions } from './base-card';
import { baseStyles } from './base-styles';
import { formatNumber } from './format';
import { BOILER_STATE, color, emptyBlock, shape } from './ui';
import type { ColorName } from './ui';
import { roomsSummary } from './summary';

export class HeatingControllerTile extends HeatingCard {
  static override styles = [
    baseStyles,
    css`
      /* Mushroom's 36 px icon, 9 px above and below and the 1 px border fill one 56 px row. */
      ha-card {
        padding: 9px 12px;
      }

      .shape {
        width: var(--mush-icon-size, 36px);
        height: var(--mush-icon-size, 36px);
      }

      .head {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .main {
        flex: 1 1 auto;
        min-width: 0;
        /* Two lines of text no taller than the icon. */
        line-height: 1.25;
      }

      .title {
        overflow: hidden;
        font-size: 0.88rem;
        font-weight: 500;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .line {
        display: flex;
        align-items: baseline;
        gap: 6px;
        min-width: 0;
        margin-top: 2px;
        font-size: 0.76rem;
        color: var(--secondary-text-color);
        white-space: nowrap;
      }

      .line .dot {
        margin-right: 0;
      }

      .text {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .end {
        flex: none;
        white-space: nowrap;
      }

      .state {
        font-size: 0.76rem;
        font-weight: 500;
        color: rgb(var(--c));
      }
    `,
  ];

  public getCardSize(): number {
    return 1;
  }

  public getGridOptions(): GridOptions {
    return { columns: 6, rows: 1, min_columns: 3, min_rows: 1 };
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
        <div class="main">
          <div class="title">${view.title}</div>
          <div class="line" style="--c: ${color(summary.tone)}">
            <span class="dot"></span><span class="text">${summary.text}</span>
          </div>
        </div>
        <div class="end">
          ${
            boiler.heating && boiler.output !== undefined
              ? html`<span class="hero"
                  ><b>${formatNumber(boiler.output, 0)}</b><small>%</small></span
                >`
              : html`<span class="state" style="--c: ${color(state?.color ?? 'grey')}"
                  >${boiler.label}</span
                >`
          }
        </div>
      </div>
    </ha-card>`;
  }
}
