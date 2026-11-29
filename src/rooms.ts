/**
 * A compact per-room list: which room is doing what, one line each.
 *
 * The dot carries the room's status colour, the right side the number that matters — how far the
 * room is below its target while it needs heat — or the status itself when no number applies.
 */

import { css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';

import { actionsSchema, roomActions } from './actions';
import { configForm, HeatingCard, rowsFor } from './base-card';
import type { GridOptions } from './base-card';
import { baseStyles } from './base-styles';
import { formatNumber } from './format';
import { color, emptyBlock, ROOM_STATUS } from './ui';
import type { ColorName } from './ui';
import type { Room } from './view';

const NEEDS_HEAT = new Set(['served', 'waiting_for_valve', 'blocked']);

export class HeatingControllerRooms extends HeatingCard {
  static override styles = [
    baseStyles,
    css`
      ha-card {
        padding: 10px 12px;
      }

      .rows {
        display: flex;
        flex-direction: column;
      }

      .row {
        display: flex;
        align-items: baseline;
        gap: 6px;
        min-width: 0;
        padding: 3px 0;
        font-size: 0.8rem;
      }

      .row .dot {
        margin-right: 0;
      }

      .name {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .value {
        flex: none;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
    `,
  ];

  /** The controller and what a tap on a room does. */
  public static override getConfigForm(): Record<string, unknown> {
    return configForm([actionsSchema('Room interactions', 'room_')]);
  }

  public getCardSize(): number {
    return Math.max(1, Math.ceil((this._view?.rooms.length ?? 0) / 2));
  }

  public getGridOptions(): GridOptions {
    // 24 px of padding and 24 px per room line; the "no rooms" notice needs two rows.
    const rooms = this._view?.rooms.length ?? 0;
    const rows = rooms === 0 ? 2 : rowsFor(24 + rooms * 24);
    return { columns: 6, rows, min_columns: 3, min_rows: rows };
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
      ${
        view.rooms.length === 0
          ? emptyBlock(
              'radiator-off',
              'grey',
              'No rooms configured',
              'Add rooms in the integration.',
            )
          : html`<div class="rows">${view.rooms.map((room) => this._row(room))}</div>`
      }
    </ha-card>`;
  }

  private _row(room: Room): TemplateResult {
    const status = ROOM_STATUS[room.status ?? ''] ?? {
      icon: 'help-circle',
      color: 'grey' as ColorName,
    };
    const value = valueOf(room);
    // A row runs the room actions on its thermostat, as on the full card.
    const g =
      room.thermostat === undefined
        ? undefined
        : this.gesture(`room:${room.id}`, room.thermostat, roomActions(this.config ?? {}));
    const a = g?.interactive === true;
    return html`<div
      class="row ${a ? 'actionable' : ''}"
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
      <span class="dot" style="--c: ${color(status.color)}"></span>
      <span class="name">${room.name}</span>
      ${value === '' ? nothing : html`<span class="value">${value}</span>`}
    </div>`;
  }
}

/** The number that matters for a room, or its status when no number applies. */
function valueOf(room: Room): string {
  if (room.overheating) {
    return 'Overheating';
  }
  if (NEEDS_HEAT.has(room.status ?? '') && room.errorK !== undefined && room.errorK > 0) {
    return `${formatNumber(room.errorK)} K`;
  }
  return room.label;
}
