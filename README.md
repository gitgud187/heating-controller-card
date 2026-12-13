# Heating Controller Card

A dashboard card for the [`heating_controller`](https://github.com/gitgud187/heating-controller)
Home Assistant integration: what the boiler is doing, why, and what every room makes of it.

![The card while heating](docs/card.png)

## What it shows

- **The boiler, with its reason.** The state (on, off, locked out, paused, unavailable) and the
  sentence the integration decided it with: `waiting: minimum off 5 min left`,
  `stopped: no room closer to target in 60 min (Bedroom 1.4 → 1.4 K), locked out until 14:30`.
- **Load against its thresholds.** The area-weighted demand in m²·K, with the start and stop marks.
- **Output**, split into the base (heating curve), the proportional and the integral term.
- **Every room**: status, current and target temperature, how far below target it is, its share of
  the load and its valve position.
- **Problems**, the rooms and boiler states that want a human.
- **Two controls**: pause and clear lockout. Nothing else is controlled here; room targets stay with
  the normal thermostat cards.

![The card while locked out](docs/card-locked-out.png)

## Install

Through HACS, as a custom repository of type **Dashboard**: add this repository, install it, and
reload the browser. HACS adds the resource.

Manually: copy `dist/heating-controller-card.js` to `config/www/`, add it as a JavaScript module
resource (`/local/heating-controller-card.js`), and reload.

## Use

Add the card to a dashboard. It finds the controller by itself, so no configuration is needed:

```yaml
type: custom:heating-controller-card
```

Running more than one controller, pick one by its device:

```yaml
type: custom:heating-controller-card
controller: 5f3c8b0e2b7a4c1e9d6a0b3c4d5e6f70
```

The visual editor offers the same setting.

### Room controls

`room_controls: true` puts a − / + target stepper on every room of the full card, as in
Mushroom's climate card: the number changes at once, and one `climate.set_temperature` goes to
the room's thermostat 2 s after the last press.

### Interactions

Tap, hold and double tap run standard Lovelace actions, as on Mushroom's and Home Assistant's
own cards (`more-info`, `navigate`, `perform-action`, `url`, `toggle`, `none`, …):

| Option                                                          | Where                                                         | Entity                | Default                                     |
| --------------------------------------------------------------- | ------------------------------------------------------------- | --------------------- | ------------------------------------------- |
| `tap_action`, `hold_action`, `double_tap_action`                | the head of the full card; the whole tile and boiler card     | the boiler sensor     | tap and hold: `more-info`; double tap: none |
| `room_tap_action`, `room_hold_action`, `room_double_tap_action` | a room's icon and name (full card); a room's row (rooms card) | the room's thermostat | tap and hold: `more-info`; double tap: none |

```yaml
type: custom:heating-controller-card
room_controls: true
room_hold_action:
  action: navigate
  navigation_path: /dashboard-heating/rooms
```

A tap waits 250 ms for a second one only while a double tap action is set.

## Small cards

Two smaller cards show the same data when the full one is too much:

| Card      | Type                              | Shows                                                                                            |
| --------- | --------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Tile**  | `custom:heating-controller-tile`  | one line: state, output, and what is going on — the first problem, or how many rooms are heating |
| **Rooms** | `custom:heating-controller-rooms` | one line per room: its status colour, the gap it is missing, or its status                       |

![The tile in three states](docs/card-tile.png)

![The rooms card](docs/card-rooms.png)

![The boiler card](docs/card-boiler.png)

Both take half a section by default, and both find the controller by themselves:

```yaml
type: custom:heating-controller-tile
```

## Bento cards

Two cards in the style of a bento dashboard: borderless rounded tiles with a big value top left, a
round icon top right, and a name and a grey line under it.

| Card             | Type                                     | Shows                                                                                                      |
| ---------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Bento boiler** | `custom:heating-controller-bento-boiler` | the output, and why the boiler runs or not; filled in its accent up to the output while it heats           |
| **Bento rooms**  | `custom:heating-controller-bento-rooms`  | every room as a tile: temperature, status, and − target + at the bottom; tinted in its accent while served |

```yaml
type: custom:heating-controller-bento-rooms
alert_color: '#f48fb1'
rooms: # optional; the rooms named here come first, in this order
  Living Room: { name: Living room, icon: mdi:sofa, color: '#81c784' }
  Bedroom: { icon: mdi:bed, color: '#7986cb' }
```

Options: `accent` (boiler), `alert_color` (both; a tile that needs a human), `name` and `icon`
(boiler), `rooms` and `columns` (rooms, 1–4, default 2). Rooms are matched by name, ignoring case.
An open window turns only the room's status line into the alert colour. The tap, hold and double
tap actions are the same as above.

## What it needs

The `heating_controller` integration (2026.11 or newer). Some things the card can show come from
attributes the integration adds to its entities:

| Entity             | Attribute                                   | Shown as                                    |
| ------------------ | ------------------------------------------- | ------------------------------------------- |
| load sensor        | `start_load_m2k`, `stop_load_m2k`           | the start and stop marks under the load bar |
| room status sensor | `current_temperature`, `target_temperature` | `20.8 → 21.0 °C`                            |
| room status sensor | `valve_position`                            | the percentage on the right of a room       |

Without them the card leaves those parts out; it never guesses and never fails because an entity is
missing or renamed.

## Development

```bash
npm install
npm run build     # dist/heating-controller-card.js
npm test          # vitest
npm run check     # lint, format, types, tests, build
```

`design/demo.html` renders the built card against a fake Home Assistant, so it can be looked at
without installing anything. Serve the repository (`npx serve .`) and open `/design/demo.html`.

The built bundle is committed: the Marketplace installs it as it is. CI fails when `dist/` differs
from the source.

## Licence

MIT
