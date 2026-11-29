import { afterEach, describe, expect, it } from 'vitest';

import { HeatingControllerBoiler } from './boiler';
import { makeHass } from './testing/fixtures';

const TAG = 'test-heating-controller-boiler';

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, HeatingControllerBoiler);
}

function mount(spec: Parameters<typeof makeHass>[0] = {}): HeatingControllerBoiler {
  const card = document.createElement(TAG) as HeatingControllerBoiler;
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

describe('HeatingControllerBoiler', () => {
  it('shows the reason, the load and the room ratio', async () => {
    const card = mount({
      rooms: [
        { id: 'bedroom', name: 'Bedroom', status: 'served', errorK: 0.8 },
        { id: 'kitchen', name: 'Kitchen', status: 'satisfied' },
      ],
    });
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? '';
    expect(text).toContain('running: load 7.2 ≥ 1.5 m²·K');
    expect(text).toContain('7.2');
    expect(text).toContain('Stop 1.5 · Start 4.0');
    expect(text).toContain('1/2 heating');
  });

  it('puts a problem in place of the ratio', async () => {
    const card = mount({
      boiler: 'off',
      rooms: [
        { id: 'bedroom', name: 'Bedroom', status: 'blocked' },
        { id: 'kitchen', name: 'Kitchen', status: 'satisfied' },
      ],
    });
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? '';
    expect(text).toContain('Bedroom: Blocked');
    expect(text).not.toContain('/2');
  });

  it('draws the load bar without thresholds', async () => {
    const card = mount({ noThresholds: true, rooms: [] });
    await card.updateComplete;

    expect(card.shadowRoot?.querySelector('.bar')).not.toBeNull();
    expect(card.shadowRoot?.textContent).not.toContain('Stop');
  });

  it('leads with the rooms instead of the controller name', async () => {
    const card = mount({ rooms: [{ id: 'kitchen', name: 'Kitchen', status: 'satisfied' }] });
    await card.updateComplete;

    expect(card.shadowRoot?.querySelector('.headline')?.textContent).toBe('1/1 satisfied');
    expect(card.shadowRoot?.textContent).not.toContain('Heating Controller');
  });

  it('tells the sections view its size', () => {
    const card = mount();
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 2, min_columns: 3, min_rows: 2 });
  });

  it('says so when the integration is not there', async () => {
    const card = mount({ boiler: null });
    await card.updateComplete;

    expect(card.shadowRoot?.textContent).toContain('Heating Controller not found');
  });
});
