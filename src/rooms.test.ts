import { afterEach, describe, expect, it, vi } from 'vitest';

import { HeatingControllerRooms } from './rooms';
import { makeHass } from './testing/fixtures';

const TAG = 'test-heating-controller-rooms';

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, HeatingControllerRooms);
}

function mount(spec: Parameters<typeof makeHass>[0] = {}): HeatingControllerRooms {
  const card = document.createElement(TAG) as HeatingControllerRooms;
  card.setConfig({});
  card.hass = makeHass({
    labels: { served: 'Heating', satisfied: 'Satisfied', blocked: 'Blocked' },
    ...spec,
  });
  document.body.append(card);
  return card;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('HeatingControllerRooms', () => {
  it('shows the gap while a room needs heat', async () => {
    const card = mount({
      rooms: [{ id: 'bedroom', name: 'Bedroom', status: 'served', errorK: 0.8 }],
    });
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? '';
    expect(text).toContain('Bedroom');
    expect(text).toContain('0.8 K');
  });

  it('shows the status when no gap applies', async () => {
    const card = mount({
      rooms: [{ id: 'bedroom', name: 'Bedroom', status: 'satisfied', errorK: -0.4 }],
    });
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? '';
    expect(text).toContain('Satisfied');
    expect(text).not.toContain('K');
  });

  it('names overheating before the status', async () => {
    const card = mount({
      rooms: [{ id: 'bedroom', name: 'Bedroom', status: 'satisfied', overheating: true }],
    });
    await card.updateComplete;

    expect(card.shadowRoot?.textContent).toContain('Overheating');
  });

  it('lists every room once, in order', async () => {
    const card = mount({
      rooms: [
        { id: 'kitchen', name: 'Kitchen', status: 'served', errorK: 0.2 },
        { id: 'bedroom', name: 'Bedroom', status: 'satisfied' },
      ],
    });
    await card.updateComplete;

    const rows = [...(card.shadowRoot?.querySelectorAll('.row') ?? [])];
    expect(rows.map((row) => row.querySelector('.name')?.textContent)).toEqual([
      'Bedroom',
      'Kitchen',
    ]);
  });

  it('says when there are no rooms', async () => {
    const card = mount({ rooms: [] });
    await card.updateComplete;

    expect(card.shadowRoot?.textContent).toContain('No rooms configured');
  });

  it('grows with the rooms in the sections view', async () => {
    const four = mount({
      rooms: ['a', 'b', 'c', 'd'].map((id) => ({ id, name: id, status: 'satisfied' })),
    });
    await four.updateComplete;
    expect(four.getGridOptions()).toMatchObject({ columns: 6, rows: 2, min_rows: 2 });

    const one = mount({ rooms: [{ id: 'a', name: 'A', status: 'satisfied' }] });
    await one.updateComplete;
    expect(one.getGridOptions()).toMatchObject({ rows: 1, min_rows: 1 });

    const seven = mount({
      rooms: ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({
        id,
        name: id,
        status: 'satisfied',
      })),
    });
    await seven.updateComplete;
    expect(seven.getGridOptions()).toMatchObject({ rows: 4 });

    const none = mount({ rooms: [] });
    await none.updateComplete;
    expect(none.getGridOptions()).toMatchObject({ rows: 2 });
  });

  it('runs the room tap action on the thermostat from its row', async () => {
    const card = mount({
      rooms: [{ id: 'a', name: 'A', status: 'satisfied', thermostat: 'climate.a' }],
    });
    await card.updateComplete;
    const actions = vi.fn();
    card.addEventListener('hass-action', actions);

    card.shadowRoot?.querySelector<HTMLElement>('.row')?.click();

    expect((actions.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({
      action: 'tap',
      config: { entity: 'climate.a' },
    });
  });
});
