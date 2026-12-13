import { HeatingControllerBoiler } from './boiler';
import { HeatingControllerBentoBoiler } from './bento-boiler';
import { HeatingControllerBentoRooms } from './bento-rooms';
import { HeatingControllerCard } from './card';
import { HeatingControllerRooms } from './rooms';
import { HeatingControllerTile } from './tile';

interface CardDefinition {
  tag: string;
  element: CustomElementConstructor;
  name: string;
  description: string;
}

const CARDS: CardDefinition[] = [
  {
    tag: 'heating-controller-card',
    element: HeatingControllerCard,
    name: 'Heating Controller',
    description:
      'What the heating is doing and why: boiler state with its reason, load, output, rooms and problems.',
  },
  {
    tag: 'heating-controller-tile',
    element: HeatingControllerTile,
    name: 'Heating Controller Tile',
    description: 'One line: the state, the output and what is going on. For a dashboard overview.',
  },
  {
    tag: 'heating-controller-rooms',
    element: HeatingControllerRooms,
    name: 'Heating Controller Rooms',
    description: 'One line per room, with the gap it is missing or its status.',
  },
  {
    tag: 'heating-controller-boiler',
    element: HeatingControllerBoiler,
    name: 'Heating Controller Boiler',
    description: 'The boiler alone: why it runs, the load against its thresholds and the output.',
  },
  {
    tag: 'heating-controller-bento-boiler',
    element: HeatingControllerBentoBoiler,
    name: 'Heating Controller Bento Boiler',
    description: 'The boiler as one bento tile: the output, why it runs, filled to the output.',
  },
  {
    tag: 'heating-controller-bento-rooms',
    element: HeatingControllerBentoRooms,
    name: 'Heating Controller Bento Rooms',
    description: 'Every room as a bento tile with its temperature, status and a target stepper.',
  },
];

for (const card of CARDS) {
  if (customElements.get(card.tag) === undefined) {
    customElements.define(card.tag, card.element);
  }
}

window.customCards = window.customCards ?? [];
for (const card of CARDS) {
  if (!window.customCards.some((entry) => entry.type === card.tag)) {
    window.customCards.push({
      type: card.tag,
      name: card.name,
      description: card.description,
      preview: true,
    });
  }
}
