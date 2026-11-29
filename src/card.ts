/**
 * The card: one controller, its reason, its load and output, its rooms, its problems, and the two
 * controls the integration offers.
 *
 * It renders from the entity states only. Anything the entities do not carry is left out; the card
 * never guesses and never throws because something is missing.
 */

import { css, html, nothing } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';

import { configForm, HeatingCard, rowsFor } from './base-card';
import type { GridOptions } from './base-card';
import { actionsSchema, boilerActions, roomActions } from './actions';
import type { Actions } from './actions';
import { baseStyles } from './base-styles';
import { loadLine } from './summary';
import { formatMinutes, formatNumber } from './format';
import { BOILER_STATE, color, emptyBlock, icon, REASON_COLORS, ROOM_STATUS, shape } from './ui';
import type { ColorName } from './ui';
import type { CardView, Room } from './view';

/** At most this much extra padding above and below each room, in px. */
const MAX_ROOM_EXTRA = 8;

/** A tap on a plant problem opens Home Assistant's repairs, where the integration's issues are. */
const REPAIRS: Actions = {
  tap_action: { action: 'navigate', navigation_path: '/config/repairs' },
  hold_action: { action: 'none' },
  double_tap_action: { action: 'none' },
};

/** A stepper sends its target this long after the last press, as Mushroom's climate card does. */
const STEPPER_DELAY_MS = 2000;

export class HeatingControllerCard extends HeatingCard {
  static override styles = [
    baseStyles,
    css`
      ha-card {
        padding: 12px;
      }

      /*
       * Its rows are "auto": the content sets the height (rounded up to whole rows in updated()).
       * Filling 100% of the cell, as the fixed-size cards do, would keep the cell at its old
       * height and let a longer card run over the cards below it.
       */
      :host([layout='grid']),
      :host([layout='grid']) ha-card {
        height: auto;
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
      /* Shrinks rather than wraps, so the line keeps its height whatever it says. */
      .output-legend .load {
        flex: 0 1 auto;
        min-width: 0;
        margin-left: auto;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-variant-numeric: tabular-nums;
      }

      .output-legend .problem {
        display: inline-block;
        color: rgb(var(--rgb-red-color, 244, 67, 54));
        font-weight: 500;
      }

      .output-legend .problem svg {
        width: 12px;
        height: 12px;
        margin-right: 4px;
        vertical-align: -2px;
        fill: currentColor;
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
        /* --room-extra: the rest of the last grid row, spread over the rooms (see updated()). */
        padding: calc(3px + var(--room-extra, 0px)) 0;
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

      /* The name stays truncated inside its actionable wrapper. */
      .room-line > .actionable {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
      }

      /* Mushroom's climate stepper, at 30 instead of 42 px, so it fits a room line. */
      .stepper {
        flex: none;
        display: flex;
        align-items: center;
        height: 30px;
        border-radius: var(--mush-control-border-radius, 12px);
        background: var(--secondary-background-color);
      }

      .stepper button {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        padding: 0;
        border: 0;
        border-radius: var(--mush-control-border-radius, 12px);
        background: none;
        color: var(--primary-text-color);
        cursor: pointer;
      }

      .stepper button:disabled {
        opacity: 0.38;
        cursor: default;
      }

      .stepper button:not(:disabled):hover {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      }

      .stepper svg {
        width: 16px;
        height: 16px;
        fill: currentColor;
      }

      .stepper-value {
        min-width: 34px;
        text-align: center;
        font-size: 0.84rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
      }

      .stepper.pending .stepper-value {
        color: rgb(var(--rgb-primary-color, 3, 169, 244));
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

      /* Always at the right edge, under the valve, whatever the line holds before it. */
      .room-humidity {
        flex: none;
        margin-left: auto;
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
          border-radius: var(--mush-control-border-radius, 12px);
          background: var(--secondary-background-color);
        }

        .room + .room {
          border-top: 0;
        }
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
        border-radius: var(--mush-control-border-radius, 12px);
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

  /** The controller, the room controls, and what a tap on the boiler and on a room does. */
  public static override getConfigForm(): Record<string, unknown> {
    return configForm([
      { name: 'room_controls', selector: { boolean: {} } },
      actionsSchema('Interactions', ''),
      actionsSchema('Room interactions', 'room_'),
    ]);
  }

  public getGridOptions(): GridOptions {
    // Its height follows the rooms and problems it shows, rounded up to whole rows (see below).
    return { columns: 6, rows: 'auto', min_columns: 3, min_rows: 2 };
  }

  private _resize?: ResizeObserver;
  private _observed?: HTMLElement;
  private _roomExtra = 0;

  /**
   * Round the card's height up to whole rows of the sections grid (56 px rows, 8 px gaps), so its
   * edge lines up with the cards next to it however many rooms and problems it shows.
   */
  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('layout')) {
      // Measure again: the observer only fires on a size change.
      this._observed = undefined;
    }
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
      // Whole rows only mean something in the sections grid; elsewhere the height follows the
      // content, as it does for Mushroom's cards.
      if (this.layout !== 'grid') {
        card.style.removeProperty('min-height');
        card.style.removeProperty('--room-extra');
        this._roomExtra = 0;
        return;
      }
      const style = getComputedStyle(card);
      // Padding and border count too: ha-card is border-box.
      const frame = [
        style.paddingTop,
        style.paddingBottom,
        style.borderTopWidth,
        style.borderBottomWidth,
      ].reduce((sum, value) => sum + (Number.parseFloat(value) || 0), 0);
      // The room rows carry `--room-extra` padding on both sides; take it out to get the height
      // the content needs, then hand what is left of the last row back to the rooms.
      const rooms = content.querySelectorAll('.room').length;
      const natural = content.getBoundingClientRect().height - 2 * rooms * this._roomExtra;
      const height = rowsFor(natural + frame) * 64 - 8;
      const slack = height - natural - frame;
      const extra = rooms === 0 ? 0 : Math.min(MAX_ROOM_EXTRA, Math.floor(slack / rooms) / 2);
      if (extra !== this._roomExtra) {
        this._roomExtra = extra;
        card.style.setProperty('--room-extra', `${extra}px`);
      }
      card.style.minHeight = `${height}px`;
    });
    this._resize.observe(content);
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize?.disconnect();
    this._resize = undefined;
    this._observed = undefined;
    // A target still waiting for its delay is sent now rather than lost with the view.
    for (const [entityId, { value, timer }] of this._pending) {
      clearTimeout(timer);
      void this.hass.callService(
        'climate',
        'set_temperature',
        { temperature: value },
        { entity_id: entityId },
      );
    }
    this._pending.clear();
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
        ${this._head(view)} ${this._boiler(view)} ${this._rooms(view)} ${this._controls(view)}
        ${this._meta(view)}
      </div>
    </ha-card>`;
  }

  private _head(view: CardView): TemplateResult {
    const boiler = view.boiler;
    const state = BOILER_STATE[boiler.state] ?? BOILER_STATE['unavailable'];
    const showOutput = boiler.heating && boiler.output !== undefined;
    const reason = boiler.reason;
    const tone = reason === undefined ? 'grey' : (REASON_COLORS[reason.code] ?? 'grey');

    const gesture = this.gesture('boiler', view.entities.boiler, boilerActions(this.config ?? {}));
    const actionable = view.entities.boiler !== undefined && gesture.interactive;
    return html`<div
      class="head ${actionable ? 'actionable' : ''}"
      role=${actionable ? 'button' : nothing}
      tabindex=${actionable ? 0 : nothing}
      @pointerdown=${actionable ? gesture.down : nothing}
      @pointermove=${actionable ? gesture.move : nothing}
      @pointercancel=${actionable ? gesture.cancel : nothing}
      @pointerleave=${actionable ? gesture.cancel : nothing}
      @click=${actionable ? gesture.click : nothing}
      @keydown=${actionable ? gesture.key : nothing}
      @contextmenu=${actionable ? gesture.menu : nothing}
    >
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

  /**
   * The end of the legend line: the load with its next threshold, or, while the plant has a
   * problem (boiler, outdoor sensor, lockout), that problem in red. Room problems show in their
   * room. Either way it is one line, so a problem never changes the card's height.
   */
  private _status(view: CardView): TemplateResult | typeof nothing {
    const plant = view.problems.filter((problem) => problem.room === undefined);
    const first = plant[0];
    if (first === undefined) {
      const line = loadLine(view);
      return line === undefined ? nothing : html`<span class="load">${line}</span>`;
    }
    const more = plant.length > 1 ? ` +${plant.length - 1}` : '';
    const gesture = this.gesture('problems', undefined, REPAIRS);
    return html`<span
      class="load problem actionable"
      role="button"
      tabindex="0"
      title=${plant.map((problem) => problem.title).join('\n')}
      @pointerdown=${gesture.down}
      @pointermove=${gesture.move}
      @pointercancel=${gesture.cancel}
      @pointerleave=${gesture.cancel}
      @click=${gesture.click}
      @keydown=${gesture.key}
      @contextmenu=${gesture.menu}
      >${icon('alert-circle')}${first.title}${more}</span
    >`;
  }

  /** The value itself stands large in the head; here only the bar and what it is made of. */
  private _output(view: CardView): TemplateResult | typeof nothing {
    const { output, base, proportional, integral, heating } = view.boiler;
    const line = this._status(view);
    if (output === undefined) {
      // An empty bar rather than none, so the card keeps its height without an output value.
      return html`<div class="metric">
        <div class="output-stack"></div>
        ${line === nothing ? nothing : html`<div class="output-legend">${line}</div>`}
      </div>`;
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
        ${line}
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
    const stepper = this.config?.room_controls === true ? this._stepper(room) : nothing;
    // With the stepper the target stands there, so the line keeps only the current temperature.
    const temps = this._temperatures(room, simple || stepper !== nothing);
    const errorK =
      !simple &&
      room.errorK !== undefined &&
      room.errorK > 0 &&
      (room.status === 'served' || room.status === 'waiting_for_valve' || room.status === 'blocked')
        ? `${formatNumber(room.errorK)} K`
        : '';
    const valve = this._valve(room);
    // The load share joins the details on the left, so the right edge stays the same in every
    // room: valve on the first line, humidity on the second.
    const share =
      room.share === undefined || room.share === 0 ? '' : `${formatNumber(room.share)} m²·K`;
    const details = [temps, errorK, share].filter((part) => part !== '').join(' · ');

    // The icon and the name run the room actions on its thermostat, as a Mushroom card's icon
    // and name do; the stepper beside them keeps its own presses.
    const gesture =
      room.thermostat === undefined
        ? undefined
        : this.gesture(`room:${room.id}`, room.thermostat, roomActions(this.config ?? {}));
    const actionable = gesture?.interactive === true ? gesture : undefined;
    const bind = (content: unknown, focusable: boolean): TemplateResult =>
      actionable === undefined
        ? html`${content}`
        : html`<span
            class="actionable"
            role="button"
            tabindex=${focusable ? 0 : -1}
            title=${room.name}
            @pointerdown=${actionable.down}
            @pointermove=${actionable.move}
            @pointercancel=${actionable.cancel}
            @pointerleave=${actionable.cancel}
            @click=${actionable.click}
            @keydown=${actionable.key}
            @contextmenu=${actionable.menu}
            >${content}</span
          >`;
    return html`<div class="room">
      ${bind(shape(status.icon, status.color, true), false)}
      <div class="room-body">
        <div class="room-line">
          ${bind(html`<span class="room-name">${room.name}</span>`, true)}
          ${valve === '' ? nothing : html`<span class="room-valve ${this._valveOpen(room) ? 'open' : ''}">${valve}</span>`}
        </div>
        <div class="room-sub">
          <span class="room-status" style="--c: ${color(status.color)}">${room.label}</span>
          ${details === '' ? nothing : html`<span class="room-temps">${details}</span>`}
          ${room.overheating ? html`<span class="room-tag">Overheating</span>` : nothing}
          ${
            room.humidity === undefined
              ? nothing
              : html`<span class="room-humidity" title="Humidity"
                  >${icon('water')}${formatNumber(room.humidity, 0)} %</span
                >`
          }
        </div>
      </div>
      ${stepper}
    </div>`;
  }

  /**
   * Targets a stepper has shown but not yet sent, by thermostat. As in Mushroom's climate card a
   * press changes the number at once and the service is called once the presses stop, so five
   * presses send one command to the valve, not five.
   */
  private _pending = new Map<string, { value: number; timer: ReturnType<typeof setTimeout> }>();

  private _stepper(room: Room): TemplateResult | typeof nothing {
    const entityId = room.thermostat;
    const climate = entityId === undefined ? undefined : this.hass.states[entityId];
    const current = climate?.attributes['temperature'];
    if (entityId === undefined) {
      return nothing;
    }
    if (climate === undefined || typeof current !== 'number') {
      // Greyed out rather than gone, so the valve and humidity keep their place.
      return html`<div class="stepper" aria-disabled="true">
        <button type="button" aria-label="Lower ${room.name}" disabled>${icon('minus')}</button>
        <span class="stepper-value">–</span>
        <button type="button" aria-label="Raise ${room.name}" disabled>${icon('plus')}</button>
      </div>`;
    }
    const numberOr = (value: unknown, fallback: number): number =>
      typeof value === 'number' && Number.isFinite(value) ? value : fallback;
    const step = numberOr(climate.attributes['target_temp_step'], 0.5);
    const min = numberOr(climate.attributes['min_temp'], 5);
    const max = numberOr(climate.attributes['max_temp'], 30);
    const pending = this._pending.get(entityId);
    const value = pending?.value ?? current;
    const disabled = climate.state === 'unavailable' || climate.state === 'off';
    const change = (direction: number): void => {
      // Read the value at the press, not at the render: two quick presses both count.
      const from = this._pending.get(entityId)?.value ?? current;
      const next = Math.min(
        max,
        Math.max(min, Math.round((from + direction * step) / step) * step),
      );
      this._setPending(entityId, next);
    };
    return html`<div class="stepper ${pending === undefined ? '' : 'pending'}">
      <button
        type="button"
        aria-label="Lower ${room.name}"
        ?disabled=${disabled || value <= min}
        @click=${(): void => change(-1)}
      >
        ${icon('minus')}
      </button>
      <span class="stepper-value">${formatNumber(value, step < 1 ? 1 : 0)}</span>
      <button
        type="button"
        aria-label="Raise ${room.name}"
        ?disabled=${disabled || value >= max}
        @click=${(): void => change(1)}
      >
        ${icon('plus')}
      </button>
    </div>`;
  }

  private _setPending(entityId: string, value: number): void {
    const previous = this._pending.get(entityId);
    if (previous !== undefined) {
      clearTimeout(previous.timer);
    }
    const timer = setTimeout(() => {
      this._pending.delete(entityId);
      void this.hass
        .callService('climate', 'set_temperature', { temperature: value }, { entity_id: entityId })
        .finally(() => this.requestUpdate());
    }, STEPPER_DELAY_MS);
    this._pending.set(entityId, { value, timer });
    this.requestUpdate();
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
