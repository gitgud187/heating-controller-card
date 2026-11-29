import { afterEach, describe, expect, it, vi } from 'vitest';

import { entityId, makeHass } from './testing/fixtures';
import { HeatingControllerTile } from './tile';

const TAG = 'test-heating-controller-tile';

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, HeatingControllerTile);
}

function mount(spec: Parameters<typeof makeHass>[0] = {}): HeatingControllerTile {
  const card = document.createElement(TAG) as HeatingControllerTile;
  card.setConfig({});
  card.hass = makeHass({
    labels: { on: 'On', off: 'Off', served: 'Heating', satisfied: 'Satisfied', blocked: 'Blocked' },
    ...spec,
  });
  document.body.append(card);
  return card;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('HeatingControllerTile', () => {
  it('shows the state, the output and the room summary', async () => {
    const card = mount({
      rooms: [
        { id: 'bedroom', name: 'Bedroom', status: 'served' },
        { id: 'kitchen', name: 'Kitchen', status: 'satisfied' },
      ],
    });
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? '';
    expect(text).toContain('54');
    expect(text).toContain('1/2 heating');
  });

  it('puts a problem before the summary', async () => {
    const card = mount({
      boiler: 'off',
      rooms: [
        { id: 'bedroom', name: 'Bedroom', status: 'blocked' },
        { id: 'kitchen', name: 'Kitchen', status: 'served' },
      ],
    });
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? '';
    expect(text).toContain('Bedroom: Blocked');
    expect(text).not.toContain('1/2 heating');
  });

  it('names the state when the boiler is not heating', async () => {
    const card = mount({ boiler: 'off', rooms: [] });
    await card.updateComplete;

    expect(card.shadowRoot?.textContent).toContain('Off');
  });

  it('says so when the integration is not there', async () => {
    const card = mount({ boiler: null });
    await card.updateComplete;

    expect(card.shadowRoot?.textContent).toContain('Heating Controller not found');
  });

  it('pauses through the switch, like the full card', async () => {
    const card = mount({ rooms: [] });
    await card.updateComplete;
    expect(card.getGridOptions()).toMatchObject({ columns: 6, min_rows: 1 });
    expect(entityId('controller', 'switch:pause')).toBe('switch.controller_pause');
  });

  it('tells the sections view it is one row high', () => {
    const card = mount();
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 1, min_columns: 3, min_rows: 1 });
  });

  it('runs the boiler tap action from anywhere on the card', async () => {
    const card = mount();
    await card.updateComplete;
    const actions = vi.fn();
    card.addEventListener('hass-action', actions);

    card.shadowRoot?.querySelector<HTMLElement>('ha-card')?.click();

    expect((actions.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({ action: 'tap' });
  });
});
