/**
 * Every room as a bento tile, in a grid: its temperature, its status, and − target + along the
 * bottom. A room is tinted in its own accent while the boiler serves it, and in the alert colour
 * while it wants a human.
 *
 * As on the full card's stepper, a press changes the number at once and one
 * `climate.set_temperature` goes to the thermostat once the presses stop.
 */

import { css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';

import { roomActions } from './actions';
import type { GridOptions } from './base-card';
import { HeatingCard } from './base-card';
import { bentoStyles, checkBentoConfig, orderRooms, roomOptions, roomTile } from './bento';
import type { BentoConfig } from './bento';
import { formatNumber } from './format';
import type { Room } from './view';

/** The target is sent this long after the last press. */
export const STEPPER_DELAY_MS = 2000;

export class HeatingControllerBentoRooms extends HeatingCard {
  static override styles = [
    bentoStyles,
    css`
      .grid {
        display: grid;
        grid-template-columns: repeat(var(--columns, 2), minmax(0, 1fr));
        gap: var(--bento-gap, 8px);
      }

      .stepper {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 8px;
      }

      .stepper button {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
        color: var(--primary-text-color);
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        --mdc-icon-size: 18px;
      }

      .active .stepper button {
        background: color-mix(in srgb, var(--accent) 22%, var(--bento-base));
      }

      .stepper button:disabled {
        opacity: 0.4;
        cursor: default;
      }

      .stepper button:not(:disabled):active {
        transform: scale(0.92);
      }

      .target {
        font-size: 14px;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        transition: color 0.2s;
      }

      .pending .target {
        color: var(--accent);
      }

      .empty {
        padding: 16px;
        color: var(--secondary-text-color);
      }
    `,
  ];

  declare public config: BentoConfig;

  /** Targets shown but not sent yet, by thermostat. */
  private _pending = new Map<string, { value: number; timer: ReturnType<typeof setTimeout> }>();

  public override setConfig(config: BentoConfig): void {
    super.setConfig(config);
    checkBentoConfig(config);
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    // Send what was set rather than drop it when the view changes before the delay ran out.
    for (const [entityId, { value, timer }] of this._pending) {
      clearTimeout(timer);
      void this.hass?.callService(
        'climate',
        'set_temperature',
        { temperature: value },
        { entity_id: entityId },
      );
    }
    this._pending.clear();
  }

  public getCardSize(): number {
    const rooms = this._view?.rooms.length ?? 0;
    return Math.max(1, Math.ceil(rooms / (this.config?.columns ?? 2)) * 3);
  }

  public getGridOptions(): GridOptions {
    return { columns: 12, rows: 'auto', min_columns: 6, min_rows: 2 };
  }

  protected override render(): TemplateResult | typeof nothing {
    if (this.hass === undefined) {
      return nothing;
    }
    const view = this._view;
    if (view === undefined || view.rooms.length === 0) {
      return html`<div class="tile empty">
        ${view === undefined ? 'Heating Controller not found.' : 'No rooms configured.'}
      </div>`;
    }
    return html`<div class="grid" style="--columns: ${this.config?.columns ?? 2}">
      ${orderRooms(this.config ?? {}, view.rooms).map((room) => this._tile(room))}
    </div>`;
  }

  private _tile(room: Room): TemplateResult {
    const options = roomOptions(this.config ?? {}, room);
    const text = roomTile(room, options);
    const accent = options.color ?? 'var(--primary-color)';
    const alert = this.config?.alert_color ?? 'var(--error-color, #db4437)';
    const g =
      room.thermostat === undefined
        ? undefined
        : this.gesture(`room:${room.id}`, room.thermostat, roomActions(this.config ?? {}));
    const a = g?.interactive === true;
    const pending = room.thermostat === undefined ? undefined : this._pending.get(room.thermostat);
    const state = text.alert ? 'alert' : text.active ? 'active' : '';

    return html`<div
      class="tile ${state} ${pending === undefined ? '' : 'pending'}"
      style="--accent: ${accent}; --alert: ${alert}"
    >
      <div
        class="main ${a ? 'actionable' : ''}"
        role=${a ? 'button' : nothing}
        tabindex=${a ? 0 : nothing}
        @pointerdown=${a ? g?.down : nothing}
        @pointermove=${a ? g?.move : nothing}
        @pointercancel=${a ? g?.cancel : nothing}
        @pointerleave=${a ? g?.cancel : nothing}
        @click=${a ? g?.click : nothing}
        @keydown=${a ? g?.key : nothing}
        @contextmenu=${a ? g?.menu : nothing}
      >
        <div class="value">${text.value}</div>
        <div class="icon"><ha-icon .icon=${options.icon ?? 'mdi:radiator'}></ha-icon></div>
        <div class="name">${text.name}</div>
        <div class="detail ${text.note === true ? 'note' : ''}">${text.detail || ' '}</div>
      </div>
      ${this._stepper(room, text.name)}
    </div>`;
  }

  private _stepper(room: Room, name: string): TemplateResult | typeof nothing {
    const entityId = room.thermostat;
    if (entityId === undefined) {
      return nothing;
    }
    const climate = this.hass.states[entityId];
    const current = climate?.attributes['temperature'];
    const numberOr = (value: unknown, fallback: number): number =>
      typeof value === 'number' && Number.isFinite(value) ? value : fallback;
    const step = numberOr(climate?.attributes['target_temp_step'], 0.5);
    const min = numberOr(climate?.attributes['min_temp'], 5);
    const max = numberOr(climate?.attributes['max_temp'], 30);
    const known = typeof current === 'number';
    const value = this._pending.get(entityId)?.value ?? (known ? current : undefined);
    const disabled = !known || climate?.state === 'unavailable' || climate?.state === 'off';

    const change = (direction: number): void => {
      if (typeof current !== 'number') {
        return;
      }
      // Read the value at the press, not at the render: two quick presses both count.
      const from = this._pending.get(entityId)?.value ?? current;
      const next = Math.min(
        max,
        Math.max(min, Math.round((from + direction * step) / step) * step),
      );
      this.dispatchEvent(
        new CustomEvent('haptic', { detail: 'light', bubbles: true, composed: true }),
      );
      this._setPending(entityId, next);
    };

    return html`<div class="stepper">
      <button
        type="button"
        aria-label="Lower ${name}"
        ?disabled=${disabled || (value !== undefined && value <= min)}
        @click=${(): void => change(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <span class="target">${value === undefined ? '–' : `${formatNumber(value)}°`}</span>
      <button
        type="button"
        aria-label="Raise ${name}"
        ?disabled=${disabled || (value !== undefined && value >= max)}
        @click=${(): void => change(1)}
      >
        <ha-icon icon="mdi:plus"></ha-icon>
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
}
