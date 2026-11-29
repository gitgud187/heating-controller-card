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

    it('opens the thermostat from its name', async () => {
      const card = mount(spec);
      withThermostat(card);
      await card.updateComplete;
      const opened = vi.fn();
      card.addEventListener('hass-more-info', opened);

      card.shadowRoot?.querySelector<HTMLElement>('.room-name.room-open')?.click();

      expect(opened).toHaveBeenCalledOnce();
      expect((opened.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
        entityId: 'climate.bedroom',
      });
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
});
