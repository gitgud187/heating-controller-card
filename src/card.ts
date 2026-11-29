/**
 * The card: one controller, its reason, its load and output, its rooms, its problems, and the two
 * controls the integration offers.
 *
 * It renders from the entity states only. Anything the entities do not carry is left out; the card
 * never guesses and never throws because something is missing.
 */

import { css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';

import { HeatingCard, rowsFor } from './base-card';
import type { GridOptions } from './base-card';
import { baseStyles } from './base-styles';
import { loadLine } from './summary';
import { formatMinutes, formatNumber } from './format';
import { BOILER_STATE, color, emptyBlock, icon, REASON_COLORS, ROOM_STATUS, shape } from './ui';
import type { ColorName } from './ui';
import type { CardView, Room } from './view';

export class HeatingControllerCard extends HeatingCard {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
  };

  static override styles = [
    baseStyles,
    css`
      ha-card {
        padding: 12px;
      }

      .content {
        container-type: inline-size;
      }

      .head {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .head-main {
        flex: 1 1 auto;
        min-width: 0;
      }

      .title {
        font-size: 1rem;
        font-weight: 500;
        letter-spacing: 0.1px;
      }

      .subtitle {
        margin-top: 2px;
        font-size: 0.82rem;
        color: var(--secondary-text-color);
      }

      .head-end {
        flex: none;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
      }

      /* The decision sentence, right under the title: the first thing to read. */
      .reason-line {
        margin-top: 3px;
        font-size: 0.84rem;
        line-height: 1.3;
      }

      .reason-code {
        margin-top: 4px;
        color: var(--secondary-text-color);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.58rem;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }

      .section {
        margin-top: 10px;
      }

      .section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .section-title {
        font-size: 0.66rem;
        font-weight: 500;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }

      .section-note {
        font-size: 0.72rem;
        color: var(--secondary-text-color);
      }

      .metric {
        display: flow-root;
      }

      .metric + .metric {
        margin-top: 10px;
      }

      .metric-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        margin-bottom: 7px;
      }

      .metric-label {
        font-size: 0.8rem;
        color: var(--secondary-text-color);
      }

      .metric-value {
        font-size: 0.95rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
      }

      .metric-value small {
        margin-left: 3px;
        font-size: 0.72rem;
        font-weight: 400;
        color: var(--secondary-text-color);
      }

      .output-stack {
        display: flex;
        height: 8px;
        overflow: hidden;
        border-radius: 4px;
        background: rgba(var(--rgb-grey-color, 158, 158, 158), 0.16);
      }

      .output-stack i {
        height: 100%;
      }

      /* The load shares the legend's line, pushed to its end. */
      .output-legend .load {
        margin-left: auto;
        font-variant-numeric: tabular-nums;
      }

      .output-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 12px;
        margin-top: 8px;
        font-size: 0.7rem;
        color: var(--secondary-text-color);
      }

      .output-legend span {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      .output-legend b {
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .swatch {
        width: 8px;
        height: 8px;
        border-radius: 2px;
        background: var(--d);
      }

      .rooms {
        display: flex;
        flex-direction: column;
      }

      .room {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        padding: 3px 0;
      }

      .room + .room {
        border-top: 1px solid var(--divider-color);
      }

      .room-body {
        flex: 1 1 auto;
        min-width: 0;
      }

      .room-line {
        display: flex;
        align-items: baseline;
        gap: 8px;
        min-width: 0;
      }

      .room-name {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        font-size: 0.88rem;
        font-weight: 500;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .room-valve {
        flex: none;
        font-size: 0.8rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        color: var(--secondary-text-color);
      }

      .room-valve.open {
        color: rgb(var(--rgb-orange-color, 255, 152, 0));
      }

      .room-sub {
        display: flex;
        align-items: baseline;
        gap: 8px;
        min-width: 0;
        font-size: 0.76rem;
        color: var(--secondary-text-color);
      }

      .room-status {
        flex: none;
        color: rgb(var(--c));
      }

      .room-temps {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-variant-numeric: tabular-nums;
      }

      .room-humidity {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-variant-numeric: tabular-nums;
      }

      .room-humidity svg {
        width: 11px;
        height: 11px;
        fill: currentColor;
        opacity: 0.7;
      }

      .room-share {
        flex: none;
        font-size: 0.7rem;
        font-variant-numeric: tabular-nums;
      }

      .room-tag {
        flex: none;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.14);
        color: rgb(var(--rgb-purple-color, 156, 39, 176));
        font-size: 0.62rem;
        font-weight: 500;
      }

      /* On a wide card the room rows become two columns of quiet tiles. */
      @container (min-width: 560px) {
        .rooms {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px 12px;
        }

        .room {
          padding: 8px;
          border-radius: 10px;
          background: var(--secondary-background-color);
        }

        .room + .room {
          border-top: 0;
        }
      }

      .problems {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .problem {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(var(--c), 0.09);
      }

      .problem-body {
        flex: 1 1 auto;
        min-width: 0;
      }

      .problem-title {
        font-size: 0.82rem;
        font-weight: 500;
      }

      .controls {
        display: flex;
        gap: 8px;
        margin-top: 8px;
      }

      .btn {
        flex: 1 1 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        height: 32px;
        padding: 0 12px;
        border: 0;
        border-radius: 10px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        font: 500 0.84rem/1 inherit;
        cursor: pointer;
        transition: background 0.15s ease;
      }

      .btn svg {
        width: 18px;
        height: 18px;
        fill: currentColor;
      }

      .btn:hover {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      }

      .btn.is-on {
        background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.18);
        color: rgb(var(--rgb-orange-color, 255, 152, 0));
      }

      .btn:disabled {
        opacity: 0.38;
        cursor: default;
        background: var(--secondary-background-color);
      }

      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 14px;
        margin-top: 8px;
        padding-top: 7px;
        border-top: 1px solid var(--divider-color);
        font-size: 0.7rem;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .meta span {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      .meta svg {
        width: 13px;
        height: 13px;
        fill: currentColor;
        opacity: 0.85;
      }
    `,
  ];

  public getCardSize(): number {
    return 4 + (this._view?.rooms.length ?? 0);
  }

  public getGridOptions(): GridOptions {
    // Its height follows the rooms and problems it shows, rounded up to whole rows (see below).
    return { columns: 6, rows: 'auto', min_columns: 3, min_rows: 2 };
  }

  private _resize?: ResizeObserver;
  private _observed?: HTMLElement;

  /**
   * Round the card's height up to whole rows of the sections grid (56 px rows, 8 px gaps), so its
   * edge lines up with the cards next to it however many rooms and problems it shows.
   */
  protected override updated(): void {
    const card = this.shadowRoot?.querySelector<HTMLElement>('ha-card');
    const content = card?.querySelector<HTMLElement>('.content');
    if (card === null || card === undefined || content === null || content === undefined) {
      return;
    }
    if (typeof ResizeObserver === 'undefined' || content === this._observed) {
      return;
    }
    this._observed = content;
    this._resize?.disconnect();
    this._resize = new ResizeObserver(() => {
      const style = getComputedStyle(card);
      // Padding and border count too: ha-card is border-box.
      const frame = [
        style.paddingTop,
        style.paddingBottom,
        style.borderTopWidth,
        style.borderBottomWidth,
      ].reduce((sum, value) => sum + (Number.parseFloat(value) || 0), 0);
      const rows = rowsFor(content.getBoundingClientRect().height + frame);
      card.style.minHeight = `${rows * 64 - 8}px`;
    });
    this._resize.observe(content);
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize?.disconnect();
    this._resize = undefined;
    this._observed = undefined;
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

    return html`<ha-card>
      <div class="content">
        ${this._head(view)} ${this._boiler(view)} ${this._rooms(view)} ${this._problems(view)}
        ${this._controls(view)} ${this._meta(view)}
      </div>
    </ha-card>`;
  }

  private _head(view: CardView): TemplateResult {
    const boiler = view.boiler;
    const state = BOILER_STATE[boiler.state] ?? BOILER_STATE['unavailable'];
    const showOutput = boiler.heating && boiler.output !== undefined;
    const reason = boiler.reason;
    const tone = reason === undefined ? 'grey' : (REASON_COLORS[reason.code] ?? 'grey');

    return html`<div class="head">
      ${shape(state?.icon ?? 'radiator-off', state?.color ?? 'grey')}
      <div class="head-main">
        <div class="title">${view.title}</div>
        ${
          reason === undefined
            ? html`<div class="subtitle">${boiler.label}</div>`
            : html`<div class="reason-line">
                <span class="dot" style="--c: ${color(tone)}"></span>${reason.message}
              </div>`
        }
      </div>
      <div class="head-end">
        ${
          showOutput
            ? html`<span class="hero"
                ><b>${formatNumber(boiler.output, 0)}</b><small>%</small></span
              >`
            : html`<span class="chip" style="--c: ${color(state?.color ?? 'grey')}"
                >${icon(state?.icon ?? 'radiator-off')}${boiler.label}</span
              >`
        }
        ${reason === undefined ? nothing : html`<span class="reason-code">${reason.code}</span>`}
      </div>
    </div>`;
  }

  /**
   * The output on the boiler's 0–100 % scale, empty while it is off, and the load as a line of
   * text with the threshold that matters next. The load has no natural maximum, so a bar of it
   * would read like a percentage it is not.
   */
  private _boiler(view: CardView): TemplateResult {
    return html`<div class="section">${this._output(view)}</div>`;
  }

  /** The value itself stands large in the head; here only the bar and what it is made of. */
  private _output(view: CardView): TemplateResult | typeof nothing {
    const { output, base, proportional, integral, heating } = view.boiler;
    const line = loadLine(view);
    if (output === undefined) {
      return line === undefined
        ? nothing
        : html`<div class="output-legend"><span class="load">${line}</span></div>`;
    }
    const value = heating ? output : 0;
    const terms =
      heating && base !== undefined && proportional !== undefined && integral !== undefined;

    /**
     * A term can be negative: a room above its target pulls the proportional term down, and the
     * integral decays through zero. The bar stacks what adds to the output, and the legend
     * carries the sign. Its track is the 0–100 % scale the boiler is driven on, so the coloured
     * part ends where the terms add up and the rest shows what stays unused.
     */
    return html`<div class="metric">
      <div class="output-stack" title="Output ${formatNumber(value, 0)} %">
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
      <div class="output-legend">
        ${
          terms
            ? html`<span
                  ><i class="swatch" style="--d: rgb(${color('primary')})"></i>Base
                  <b>${formatNumber(base)}</b></span
                >
                <span
                  ><i class="swatch" style="--d: rgb(${color('teal')})"></i>P
                  <b>${proportional > 0 ? '+' : ''}${formatNumber(proportional)}</b></span
                >
                <span
                  ><i class="swatch" style="--d: rgb(${color('purple')})"></i>I
                  <b>${integral > 0 ? '+' : ''}${formatNumber(integral)}</b></span
                >`
            : nothing
        }
        ${line === undefined ? nothing : html`<span class="load">${line}</span>`}
      </div>
    </div>`;
  }

  private _rooms(view: CardView): TemplateResult {
    return html`<div class="section">
      ${view.rooms.length === 0 ? this._noRooms() : html`<div class="rooms">${view.rooms.map((room) => this._room(room))}</div>`}
    </div>`;
  }

  private _noRooms(): TemplateResult {
    return emptyBlock(
      'radiator-off',
      'grey',
      'No rooms configured',
      'Add rooms in the integration.',
    );
  }

  private _room(room: Room): TemplateResult {
    const status = ROOM_STATUS[room.status ?? ''] ?? {
      icon: 'help-circle',
      color: 'grey' as ColorName,
    };
    const simple = room.status === 'window_open' || room.status === 'thermostat_off';
    const temps = this._temperatures(room, simple);
    const errorK =
      !simple &&
      room.errorK !== undefined &&
      room.errorK > 0 &&
      (room.status === 'served' || room.status === 'waiting_for_valve' || room.status === 'blocked')
        ? `${formatNumber(room.errorK)} K`
        : '';
    const valve = this._valve(room);
    const details = [temps, errorK].filter((part) => part !== '').join(' · ');

    return html`<div class="room">
      ${shape(status.icon, status.color, true)}
      <div class="room-body">
        <div class="room-line">
          <span class="room-name">${room.name}</span>
          ${valve === '' ? nothing : html`<span class="room-valve ${this._valveOpen(room) ? 'open' : ''}">${valve}</span>`}
        </div>
        <div class="room-sub">
          <span class="room-status" style="--c: ${color(status.color)}">${room.label}</span>
          ${details === '' ? nothing : html`<span class="room-temps">${details}</span>`}
          ${
            room.humidity === undefined
              ? nothing
              : html`<span class="room-humidity" title="Humidity"
                  >${icon('water')}${formatNumber(room.humidity, 0)} %</span
                >`
          }
          ${room.overheating ? html`<span class="room-tag">Overheating</span>` : nothing}
          ${
            room.share === undefined || room.share === 0
              ? nothing
              : html`<span class="room-share">${formatNumber(room.share)} m²·K</span>`
          }
        </div>
      </div>
    </div>`;
  }

  private _temperatures(room: Room, simple: boolean): string {
    if (room.current === undefined) {
      return '';
    }
    const current = `${formatNumber(room.current)} °C`;
    if (simple || room.target === undefined) {
      return current;
    }
    return `${formatNumber(room.current)} → ${formatNumber(room.target)} °C`;
  }

  private _valveOpen(room: Room): boolean {
    return room.valvePosition !== undefined ? room.valvePosition > 0 : room.valveOpen;
  }

  private _valve(room: Room): string {
    if (room.valvePosition !== undefined) {
      return `${Math.round(room.valvePosition)} %`;
    }
    if (!room.valveKnown) {
      return '';
    }
    return room.valveOpen ? 'Open' : 'Closed';
  }

  private _problems(view: CardView): TemplateResult | typeof nothing {
    if (view.problems.length === 0) {
      return nothing;
    }
    return html`<div class="section">
      <div class="section-head">
        <span class="section-title">Problems</span>
        <span class="section-note">${view.problems.length}</span>
      </div>
      <div class="problems">
        ${view.problems.map(
          (problem) =>
            html`<div class="problem" style="--c: ${color('red')}">
              ${shape('alert-circle', 'red', true)}
              <div class="problem-body">
                <div class="problem-title">${problem.title}</div>
              </div>
            </div>`,
        )}
      </div>
    </div>`;
  }

  private _controls(view: CardView): TemplateResult {
    const entities = view.entities;
    const paused = view.boiler.paused;
    const canClear = view.boiler.state === 'locked_out' && entities.clearLockout !== undefined;

    return html`<div class="controls">
      <button
        type="button"
        class="btn ${paused ? 'is-on' : ''}"
        ?disabled=${entities.pause === undefined}
        @click=${this._togglePause}
      >
        ${icon(paused ? 'play-circle' : 'pause')}${paused ? 'Resume' : 'Pause'}
      </button>
      <button type="button" class="btn" ?disabled=${!canClear} @click=${this._clearLockout}>
        ${icon('lock-open')}Clear lockout
      </button>
    </div>`;
  }

  private _meta(view: CardView): TemplateResult | typeof nothing {
    const { runMinutes, starts } = view.boiler;
    if (runMinutes === undefined && starts === undefined) {
      return nothing;
    }
    return html`<div class="meta">
      ${
        runMinutes === undefined
          ? nothing
          : html`<span>${icon('clock-outline')}Run time ${formatMinutes(runMinutes)}</span>`
      }
      ${starts === undefined ? nothing : html`<span>${icon('sync')}${starts} starts/h</span>`}
    </div>`;
  }

  private _togglePause = (): void => {
    const view = this._view;
    if (view?.entities.pause === undefined) {
      return;
    }
    void this.hass.callService(
      'switch',
      view.boiler.paused ? 'turn_off' : 'turn_on',
      {},
      { entity_id: view.entities.pause },
    );
  };

  private _clearLockout = (): void => {
    const view = this._view;
    if (view?.entities.clearLockout === undefined) {
      return;
    }
    void this.hass.callService('button', 'press', {}, { entity_id: view.entities.clearLockout });
  };
}

declare global {
  interface Window {
    customCards?: {
      type: string;
      name: string;
      description?: string;
      preview?: boolean;
      documentationURL?: string;
    }[];
  }
}
