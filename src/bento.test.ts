import { afterEach, describe, expect, it, vi } from 'vitest';

import { bentoStyles, boilerTile, orderRooms, plainReason, roomOptions, roomTile } from './bento';
import { HeatingControllerBentoBoiler } from './bento-boiler';
import { HeatingControllerBentoRooms, STEPPER_DELAY_MS } from './bento-rooms';
import { makeHass } from './testing/fixtures';
import type { Spec } from './testing/fixtures';
import { buildView } from './view';
import type { Room } from './view';

const ROOM: Room = {
  id: 'study',
  name: 'Study',
  label: 'Heating',
  status: 'served',
  current: 20.64,
  target: 22,
  valvePosition: 64,
  valveOpen: true,
  valveKnown: true,
  overheating: false,
  problem: false,
};

const view = (spec: Spec) => {
  const v = buildView(makeHass(spec), {});
  if (v === undefined) {
    throw new Error('no view');
  }
  return v;
};

describe('plainReason', () => {
  it('drops the machine prefix and capitalises', () => {
    expect(plainReason('off: no served room needs heat')).toBe('No served room needs heat');
    expect(plainReason('waiting_load: load 2.0 < 4.0')).toBe('Load 2.0 < 4.0');
    expect(plainReason(undefined)).toBe('');
  });
});

describe('boilerTile', () => {
  it('shows the output and the coldest served room while heating', () => {
    const text = boilerTile(
      view({
        boiler: 'on',
        output: 41.6,
        problems: [],
        rooms: [
          { id: 'a', name: 'Study', status: 'served', errorK: 0.4 },
          { id: 'b', name: 'Nursery', status: 'served', errorK: 1.42 },
          { id: 'c', name: 'Hall', status: 'satisfied', errorK: 3 },
        ],
      }),
    );
    expect(text).toEqual({
      value: '42 %',
      name: 'Heating',
      detail: 'Nursery 1.4° below target',
      active: true,
      alert: false,
    });
  });

  it('says idle with the reason when off', () => {
    const text = boilerTile(
      view({
        boiler: 'off',
        problems: [],
        reason: { code: 'idle', message: 'off: no served room needs heat' },
      }),
    );
    expect(text.value).toBe('Idle');
    expect(text.name).toBe('Boiler');
    expect(text.detail).toBe('No served room needs heat');
    expect(text.active).toBe(false);
  });

  it('turns into an alert with the first problem', () => {
    const text = boilerTile(
      view({
        boiler: 'on',
        problems: [
          { kind: 'valve', room: 'Study', message: 'Study: no valve data' },
          { kind: 'valve', room: 'Hall', message: 'Hall: no valve data' },
        ],
      }),
    );
    expect(text.alert).toBe(true);
    expect(text.detail).toBe('Study: no valve data +1');
  });

  it('takes its name from the config', () => {
    expect(boilerTile(view({ problems: [] }), { name: 'Boiler' }).name).toBe('Boiler');
  });
});

describe('roomTile', () => {
  it('is active with the valve while served', () => {
    expect(roomTile(ROOM)).toEqual({
      value: '20.6°',
      name: 'Study',
      detail: 'Heating · valve 64 %',
      active: true,
      alert: false,
    });
  });

  it('notes an open window in its line only', () => {
    const text = roomTile({ ...ROOM, status: 'window_open' });
    expect(text).toMatchObject({ detail: 'Window open', active: false, alert: false, note: true });
  });

  it('wants a human for a blocked room', () => {
    expect(roomTile({ ...ROOM, status: 'blocked' })).toMatchObject({ alert: true, active: false });
  });

  it('names overheating first', () => {
    expect(roomTile({ ...ROOM, overheating: true }).detail).toBe('Overheating');
  });

  it('is calm when warm enough, and shows a dash without a temperature', () => {
    const rest: Room = { ...ROOM, status: 'valve_settled' };
    delete rest.current;
    const text = roomTile(rest);
    expect(text).toMatchObject({ value: '–', detail: 'Warm enough', active: false, alert: false });
  });

  it('takes another name from its options', () => {
    expect(roomTile(ROOM, { name: 'Office' }).name).toBe('Office');
  });
});

describe('orderRooms', () => {
  it('puts the configured rooms first, in config order', () => {
    const rooms = ['Attic', 'Hall', 'Study'].map((name) => ({ ...ROOM, id: name, name }));
    const ordered = orderRooms({ rooms: { study: {}, hall: {} } }, rooms);
    expect(ordered.map((room) => room.name)).toEqual(['Study', 'Hall', 'Attic']);
  });
});

describe('roomOptions', () => {
  it('matches the room name without regard to case', () => {
    expect(roomOptions({ rooms: { study: { icon: 'mdi:desk' } } }, ROOM)).toEqual({
      icon: 'mdi:desk',
    });
    expect(roomOptions({}, ROOM)).toEqual({});
  });
});

const BOILER_TAG = 'test-bento-boiler';
const ROOMS_TAG = 'test-bento-rooms';
if (customElements.get(BOILER_TAG) === undefined) {
  customElements.define(BOILER_TAG, HeatingControllerBentoBoiler);
}
if (customElements.get(ROOMS_TAG) === undefined) {
  customElements.define(ROOMS_TAG, HeatingControllerBentoRooms);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('HeatingControllerBentoBoiler', () => {
  it('fills to the output while heating', async () => {
    const card = document.createElement(BOILER_TAG) as HeatingControllerBentoBoiler;
    card.setConfig({ accent: '#ff8a65' });
    card.hass = makeHass({ boiler: 'on', output: 42, problems: [] });
    document.body.append(card);
    await card.updateComplete;

    const tile = card.shadowRoot?.querySelector<HTMLElement>('.tile');
    expect(tile?.classList.contains('fill')).toBe(true);
    expect(tile?.getAttribute('style')).toContain('--fill: 42.0%');
    expect(card.shadowRoot?.querySelector('.value')?.textContent).toBe('42 %');
  });

  it('fills its grid slot, so it is as tall as the tiles beside it', () => {
    const host = bentoStyles.cssText.match(/:host\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(host).toMatch(/height:\s*100%/);
  });

  it('rejects a bad columns value', () => {
    const card = document.createElement(BOILER_TAG) as HeatingControllerBentoBoiler;
    expect(() => card.setConfig({ columns: 7 })).toThrow('columns');
  });
});

describe('HeatingControllerBentoRooms', () => {
  const climate = 'climate.study';

  function mount(): { card: HeatingControllerBentoRooms; calls: unknown[][] } {
    const calls: unknown[][] = [];
    const hass = makeHass({
      rooms: [{ id: 'study', name: 'Study', status: 'served', current: 20.6, thermostat: climate }],
    });
    hass.states[climate] = {
      entity_id: climate,
      state: 'heat',
      attributes: { temperature: 21, target_temp_step: 0.5, min_temp: 5, max_temp: 30 },
    };
    hass.callService = (...args: unknown[]) => {
      calls.push(args);
      return Promise.resolve(undefined);
    };
    const card = document.createElement(ROOMS_TAG) as HeatingControllerBentoRooms;
    card.setConfig({ rooms: { study: { color: '#81c784', icon: 'mdi:desk' } } });
    card.hass = hass;
    document.body.append(card);
    return { card, calls };
  }

  it('draws a tile per room in its accent', async () => {
    const { card } = mount();
    await card.updateComplete;
    const tile = card.shadowRoot?.querySelector<HTMLElement>('.tile');
    expect(tile?.classList.contains('active')).toBe(true);
    expect(tile?.getAttribute('style')).toContain('--accent: #81c784');
    expect(card.shadowRoot?.querySelector('.target')?.textContent).toBe('21.0°');
  });

  it('sends one target after the presses stop', async () => {
    vi.useFakeTimers();
    const { card, calls } = mount();
    await card.updateComplete;
    const plus = card.shadowRoot?.querySelectorAll<HTMLButtonElement>('.stepper button')[1];
    plus?.click();
    plus?.click();
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector('.target')?.textContent).toBe('22.0°');
    expect(calls).toHaveLength(0);

    vi.advanceTimersByTime(STEPPER_DELAY_MS);
    expect(calls).toEqual([
      ['climate', 'set_temperature', { temperature: 22 }, { entity_id: climate }],
    ]);
  });
});
