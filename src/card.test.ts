import { afterEach, describe, expect, it, vi } from 'vitest';

import { HeatingControllerCard } from './card';
import { entityId, makeHass } from './testing/fixtures';

const TAG = 'test-heating-controller-card';

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, HeatingControllerCard);
}

function mount(spec: Parameters<typeof makeHass>[0] = {}): HeatingControllerCard {
  const card = document.createElement(TAG) as HeatingControllerCard;
  card.setConfig({});
  card.hass = makeHass({
    labels: { on: 'On', off: 'Off', served: 'Heating', satisfied: 'Satisfied' },
    rooms: [{ id: 'bedroom', name: 'Bedroom', status: 'served' }],
    ...spec,
  });
  document.body.append(card);
  return card;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('HeatingControllerCard', () => {
  it('shows the reason, the load and the rooms', async () => {
    const card = mount();
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? '';
    expect(text).toContain('running: load 7.2 ≥ 1.5 m²·K');
    expect(text).toContain('Load 7.2 m²·K · stops below 1.5');
    expect(card.shadowRoot?.querySelector('.bar')).toBeNull();
    expect(text).toContain('Bedroom');
    expect(text).toContain('Heating');
  });

  it('says Closed when the valve reports only its state', async () => {
    const card = mount();
    await card.updateComplete;

    expect(card.shadowRoot?.textContent).toContain('Closed');
  });

  it('writes a negative term with its sign', async () => {
    const card = mount({ proportional: -3.2, integral: -1.4 });
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? '';
    expect(text).toContain('-3.2');
    expect(text).not.toContain('+-');
  });

  it('says so when the integration is not there', async () => {
    const card = mount({ boiler: null });
    await card.updateComplete;

    expect(card.shadowRoot?.textContent).toContain('Heating Controller not found');
  });

  it('pauses through the switch', async () => {
    const card = mount();
    await card.updateComplete;
    const paused = vi.fn(() => Promise.resolve(undefined));
    card.hass = { ...card.hass, callService: paused };

    const button = [...(card.shadowRoot?.querySelectorAll('button') ?? [])].find((element) =>
      element.textContent?.includes('Pause'),
    );
    button?.click();

    expect(paused).toHaveBeenCalledWith(
      'switch',
      'turn_on',
      {},
      { entity_id: entityId('controller', 'switch:pause') },
    );
  });

  it('clears a lockout only while the boiler is locked out', async () => {
    const card = mount({ boiler: 'locked_out', lockoutUntil: '2026-01-01T14:30:00+00:00' });
    await card.updateComplete;

    const clear = [...(card.shadowRoot?.querySelectorAll('button') ?? [])].find((element) =>
      element.textContent?.includes('Clear lockout'),
    );
    expect(clear?.disabled).toBe(false);

    const paused = vi.fn(() => Promise.resolve(undefined));
    card.hass = { ...card.hass, callService: paused };
    clear?.click();

    expect(paused).toHaveBeenCalledWith(
      'button',
      'press',
      {},
      { entity_id: entityId('controller', 'button:clear_lockout') },
    );
  });

  it('rejects a configuration that is not an object', () => {
    const card = document.createElement(TAG) as HeatingControllerCard;

    expect(() => card.setConfig(null as unknown as object)).toThrow();
  });

  it('lets its height follow the content in the sections view', () => {
    const card = mount();
    expect(card.getGridOptions()).toMatchObject({ columns: 6, rows: 'auto', min_rows: 2 });
  });

  it('shows the humidity where the thermostat reports one', async () => {
    const card = mount({
      rooms: [
        { id: 'bedroom', name: 'Bedroom', status: 'satisfied', current: 20.1, humidity: 48.6 },
        { id: 'kitchen', name: 'Kitchen', status: 'satisfied', current: 19.8 },
      ],
    });
    await card.updateComplete;

    const humidity = card.shadowRoot?.querySelectorAll('.room-humidity');
    expect(humidity?.length).toBe(1);
    expect(humidity?.[0]?.textContent?.trim()).toBe('49 %');
  });

  describe('rooms with a thermostat', () => {
    const spec = {
      rooms: [
        {
          id: 'bedroom',
          name: 'Bedroom',
          status: 'satisfied',
          current: 20.2,
          target: 20,
          thermostat: 'climate.bedroom',
        },
      ],
    };

    function withThermostat(card: HeatingControllerCard, calls = vi.fn()): typeof calls {
      calls.mockImplementation(() => Promise.resolve(undefined));
      card.hass = {
        ...card.hass,
        callService: calls,
        states: {
          ...card.hass.states,
          'climate.bedroom': {
            entity_id: 'climate.bedroom',
            state: 'heat',
            attributes: { temperature: 20, target_temp_step: 0.5, min_temp: 5, max_temp: 30 },
          },
        },
      };
      return calls;
    }

    it('runs the room tap action on the thermostat, more-info by default', async () => {
      const card = mount(spec);
      withThermostat(card);
      await card.updateComplete;
      const actions = vi.fn();
      card.addEventListener('hass-action', actions);

      card.shadowRoot?.querySelector<HTMLElement>('.room-line .actionable')?.click();

      expect(actions).toHaveBeenCalledOnce();
      const detail = (actions.mock.calls[0]?.[0] as CustomEvent).detail as {
        config: Record<string, unknown>;
        action: string;
      };
      expect(detail.action).toBe('tap');
      expect(detail.config).toMatchObject({
        entity: 'climate.bedroom',
        tap_action: { action: 'more-info' },
        hold_action: { action: 'more-info' },
        double_tap_action: { action: 'none' },
      });
    });

    it('waits for a second tap only when a double tap action is set', async () => {
      vi.useFakeTimers();
      try {
        const card = mount(spec);
        card.setConfig({ room_double_tap_action: { action: 'toggle' } });
        withThermostat(card);
        await card.updateComplete;
        const actions = vi.fn();
        card.addEventListener('hass-action', actions);
        const name = card.shadowRoot?.querySelector<HTMLElement>('.room-line .actionable');

        name?.click();
        expect(actions).not.toHaveBeenCalled();
        vi.advanceTimersByTime(250);
        expect((actions.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({ action: 'tap' });

        name?.click();
        name?.click();
        expect((actions.mock.calls[1]?.[0] as CustomEvent).detail).toMatchObject({
          action: 'double_tap',
        });
      } finally {
        vi.useRealTimers();
      }
    });

    it('runs the hold action after a long press', async () => {
      vi.useFakeTimers();
      try {
        const card = mount(spec);
        card.setConfig({ room_hold_action: { action: 'navigate', navigation_path: '/heat' } });
        withThermostat(card);
        await card.updateComplete;
        const actions = vi.fn();
        card.addEventListener('hass-action', actions);
        const name = card.shadowRoot?.querySelector<HTMLElement>('.room-line .actionable');

        name?.dispatchEvent(new PointerEvent('pointerdown', { button: 0, clientX: 5, clientY: 5 }));
        vi.advanceTimersByTime(500);
        name?.click();

        const detail = (actions.mock.calls[0]?.[0] as CustomEvent).detail as {
          config: Record<string, unknown>;
          action: string;
        };
        expect(detail.action).toBe('hold');
        expect(detail.config['hold_action']).toEqual({
          action: 'navigate',
          navigation_path: '/heat',
        });
      } finally {
        vi.useRealTimers();
      }
    });

    it('leaves a room without actions when every action is none', async () => {
      const card = mount(spec);
      card.setConfig({
        room_tap_action: { action: 'none' },
        room_hold_action: { action: 'none' },
      });
      withThermostat(card);
      await card.updateComplete;

      expect(card.shadowRoot?.querySelector('.room .actionable')).toBeNull();
    });

    it('greys the stepper out while the thermostat has no target', async () => {
      const card = mount(spec);
      card.setConfig({ room_controls: true });
      await card.updateComplete;

      const stepper = card.shadowRoot?.querySelector('.stepper');
      expect(stepper?.getAttribute('aria-disabled')).toBe('true');
      expect(stepper?.querySelectorAll('button:disabled').length).toBe(2);
    });

    it('has no stepper unless the card asks for one', async () => {
      const card = mount(spec);
      withThermostat(card);
      await card.updateComplete;

      expect(card.shadowRoot?.querySelector('.stepper')).toBeNull();
      expect(card.shadowRoot?.textContent).toContain('20.2 → 20.0 °C');
    });

    it('steps the target and sends it once the presses stop', async () => {
      vi.useFakeTimers();
      try {
        const card = mount(spec);
        card.setConfig({ room_controls: true });
        const calls = withThermostat(card);
        await card.updateComplete;

        const plus = card.shadowRoot?.querySelector<HTMLButtonElement>(
          'button[aria-label="Raise Bedroom"]',
        );
        plus?.click();
        plus?.click();
        await card.updateComplete;

        expect(card.shadowRoot?.querySelector('.stepper-value')?.textContent).toBe('21.0');
        expect(card.shadowRoot?.textContent).not.toContain('→');
        expect(calls).not.toHaveBeenCalled();

        vi.advanceTimersByTime(2000);

        expect(calls).toHaveBeenCalledOnce();
        expect(calls).toHaveBeenCalledWith(
          'climate',
          'set_temperature',
          { temperature: 21 },
          { entity_id: 'climate.bedroom' },
        );
      } finally {
        vi.useRealTimers();
      }
    });
  });

  it('rejects room_controls that is not a boolean', () => {
    const card = document.createElement(TAG) as HeatingControllerCard;
    expect(() => card.setConfig({ room_controls: 'yes' as unknown as boolean })).toThrow(
      'room_controls',
    );
  });

  it('runs the boiler actions from its head', async () => {
    const card = mount();
    await card.updateComplete;
    const actions = vi.fn();
    card.addEventListener('hass-action', actions);

    card.shadowRoot?.querySelector<HTMLElement>('.head')?.click();

    expect((actions.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({
      action: 'tap',
      config: { entity: entityId('controller', 'sensor:boiler') },
    });
  });

  it('rejects an action that is not one', () => {
    const card = document.createElement(TAG) as HeatingControllerCard;
    expect(() =>
      card.setConfig({ tap_action: 'more-info' as unknown as { action: string } }),
    ).toThrow('tap_action');
  });

  it('only fills whole rows in the sections grid', async () => {
    const card = mount();
    await card.updateComplete;
    expect(card.hasAttribute('layout')).toBe(false);
    card.layout = 'grid';
    await card.updateComplete;
    expect(card.getAttribute('layout')).toBe('grid');
  });

  it('puts a plant problem in the load line instead of a list', async () => {
    const card = mount({
      problems: [
        { kind: 'outdoor_unavailable', room: null, message: 'Outdoor temperature unavailable' },
        { kind: 'wall_invalid', room: 'Bedroom', message: 'Bedroom: wall sensor unavailable' },
      ],
    });
    await card.updateComplete;

    const line = card.shadowRoot?.querySelector('.output-legend .problem');
    expect(line?.textContent?.trim()).toBe('Outdoor temperature unavailable');
    expect(card.shadowRoot?.textContent).not.toContain('Load 7.2');
    expect(card.shadowRoot?.querySelector('.problems')).toBeNull();

    const actions = vi.fn();
    card.addEventListener('hass-action', actions);
    (line as HTMLElement | null)?.click();
    expect((actions.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({
      action: 'tap',
      config: { tap_action: { action: 'navigate', navigation_path: '/config/repairs' } },
    });
  });

  it('keeps the load line while only rooms have problems', async () => {
    const card = mount({
      problems: [
        { kind: 'wall_invalid', room: 'Bedroom', message: 'Bedroom: wall sensor unavailable' },
      ],
    });
    await card.updateComplete;

    expect(card.shadowRoot?.querySelector('.output-legend .problem')).toBeNull();
    expect(card.shadowRoot?.textContent).toContain('Load 7.2 m²·K');
  });

  it('counts further plant problems', async () => {
    const card = mount({
      problems: [
        { kind: 'outdoor_unavailable', room: null, message: 'Outdoor temperature unavailable' },
        { kind: 'lockout', room: null, message: 'Boiler locked out' },
      ],
    });
    await card.updateComplete;

    expect(card.shadowRoot?.querySelector('.output-legend .problem')?.textContent?.trim()).toBe(
      'Outdoor temperature unavailable +1',
    );
  });
});
