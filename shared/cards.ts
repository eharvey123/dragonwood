import type {
  AdventurerCard,
  AttackThresholds,
  DragonwoodCard,
  EnhancementEffect,
  EventEffect,
  Suit,
} from './types.ts';

export const SUITS: readonly Suit[] = [
  'green',
  'red',
  'orange',
  'purple',
  'blue',
] as const;

export const SUIT_META: Record<
  Suit,
  { label: string; symbol: string; color: string; dark: string; light: string; bg: string }
> = {
  green: {
    label: 'Leaf',
    symbol: 'leaf',
    color: '#2d7a47',
    dark: '#19492a',
    light: '#68b67f',
    bg: '#e6f3e9',
  },
  red: {
    label: 'Flame',
    symbol: 'flame',
    color: '#b8322a',
    dark: '#6e1b16',
    light: '#e06b63',
    bg: '#f9e7e5',
  },
  orange: {
    label: 'Sun',
    symbol: 'sun',
    color: '#c96f1a',
    dark: '#7c410b',
    light: '#eda255',
    bg: '#fbf0e0',
  },
  purple: {
    label: 'Moon',
    symbol: 'moon',
    color: '#6e4296',
    dark: '#3e2159',
    light: '#a47bc8',
    bg: '#f0e9f7',
  },
  blue: {
    label: 'Wave',
    symbol: 'wave',
    color: '#27689e',
    dark: '#153c5e',
    light: '#63a2d4',
    bg: '#e5f0f9',
  },
};

export interface CreatureTemplate {
  templateId: string;
  name: string;
  count: number;
  vp: number;
  art: string;
  thresholds: AttackThresholds;
  isDragon?: boolean;
  description: string;
}

export interface EnhancementTemplate {
  templateId: string;
  name: string;
  count: number;
  art: string;
  thresholds: AttackThresholds;
  enhancementEffect: EnhancementEffect;
  isOneTime: boolean;
  description: string;
}

export interface EventTemplate {
  templateId: string;
  name: string;
  count: number;
  art: string;
  eventEffect: EventEffect;
  description: string;
}

export const CREATURE_TEMPLATES: readonly CreatureTemplate[] = [
  {
    templateId: 'spooky-spiders',
    name: 'Spooky Spiders',
    count: 3,
    vp: 1,
    art: 'spooky-spiders.png',
    thresholds: { strike: 7, stomp: 4, scream: 7 },
    description: 'Easy to stomp beneath sturdy boots.',
  },
  {
    templateId: 'crazy-bat',
    name: 'Crazy Bat',
    count: 3,
    vp: 1,
    art: 'crazy-bat.png',
    thresholds: { strike: 4, stomp: 4, scream: 4 },
    description: 'Flutters wildly — vulnerable to any attack.',
  },
  {
    templateId: 'fire-ants',
    name: 'Fire Ants',
    count: 3,
    vp: 2,
    art: 'fire-ants.png',
    thresholds: { strike: 7, stomp: 4, scream: 6 },
    description: 'A tiny ember army marching in unison.',
  },
  {
    templateId: 'giggling-goblin',
    name: 'Giggling Goblin',
    count: 3,
    vp: 2,
    art: 'giggling-goblin.png',
    thresholds: { strike: 7, stomp: 5, scream: 5 },
    description: 'Mocking laughter echoes from the toadstools.',
  },
  {
    templateId: 'wasps-nest',
    name: "Wasps' Nest",
    count: 2,
    vp: 2,
    art: 'wasps-nest.png',
    thresholds: { strike: 5, stomp: 6, scream: 7 },
    description: 'A swift strike cuts it cleanly from the bough.',
  },
  {
    templateId: 'gooey-glob',
    name: 'Gooey Glob',
    count: 2,
    vp: 3,
    art: 'gooey-glob.png',
    thresholds: { strike: 8, stomp: 7, scream: 4 },
    description: 'A loud scream ripples it right off its pebbles.',
  },
  {
    templateId: 'pack-of-wolves',
    name: 'Pack of Wolves',
    count: 2,
    vp: 3,
    art: 'pack-of-wolves.png',
    thresholds: { strike: 6, stomp: 7, scream: 8 },
    description: 'Sharp fangs flash beneath the misty pines.',
  },
  {
    templateId: 'wild-boar',
    name: 'Wild Boar',
    count: 2,
    vp: 3,
    art: 'wild-boar.png',
    thresholds: { strike: 8, stomp: 7, scream: 7 },
    description: 'Charges headfirst through autumn underbrush.',
  },
  {
    templateId: 'hungry-bear',
    name: 'Hungry Bear',
    count: 2,
    vp: 3,
    art: 'hungry-bear.png',
    thresholds: { strike: 7, stomp: 6, scream: 9 },
    description: 'Distracted by honeycomb, yet fiercely strong.',
  },
  {
    templateId: 'fierce-jaguar',
    name: 'Fierce Jaguar',
    count: 1,
    vp: 3,
    art: 'fierce-jaguar.png',
    thresholds: { strike: 8, stomp: 6, scream: 8 },
    description: 'Coiled like golden lightning along the bough.',
  },
  {
    templateId: 'secret-shadow',
    name: 'Secret Shadow',
    count: 1,
    vp: 4,
    art: 'secret-shadow.png',
    thresholds: { strike: 10, stomp: 8, scream: 11 },
    description: 'Whispers between trunks when lantern light fades.',
  },
  {
    templateId: 'grumpy-troll',
    name: 'Grumpy Troll',
    count: 1,
    vp: 4,
    art: 'grumpy-troll.png',
    thresholds: { strike: 9, stomp: 11, scream: 9 },
    description: 'Does not appreciate adventurers on his bridge.',
  },
  {
    templateId: 'gigantic-python',
    name: 'Gigantic Python',
    count: 1,
    vp: 4,
    art: 'gigantic-python.png',
    thresholds: { strike: 11, stomp: 10, scream: 8 },
    description: 'Emerald scales wind tight around ancient roots.',
  },
  {
    templateId: 'angry-ogre',
    name: 'Angry Ogre',
    count: 1,
    vp: 5,
    art: 'angry-ogre.png',
    thresholds: { strike: 12, stomp: 9, scream: 14 },
    description: 'Shakes the forest floor with a booming bellow.',
  },
  {
    templateId: 'blue-dragon',
    name: 'Blue Dragon',
    count: 1,
    vp: 6,
    art: 'blue-dragon.png',
    thresholds: { strike: 13, stomp: 10, scream: 13 },
    isDragon: true,
    description: 'Guardian of frost-lit crags. Defeat both Dragons to end the quest!',
  },
  {
    templateId: 'orange-dragon',
    name: 'Orange Dragon',
    count: 1,
    vp: 7,
    art: 'orange-dragon.png',
    thresholds: { strike: 15, stomp: 11, scream: 12 },
    isDragon: true,
    description: 'Lord of the glowing canopy. Defeat both Dragons to end the quest!',
  },
];

export const ENHANCEMENT_TEMPLATES: readonly EnhancementTemplate[] = [
  {
    templateId: 'silver-sword',
    name: 'Silver Sword',
    count: 1,
    art: 'silver-sword.png',
    thresholds: { strike: 8, stomp: 6, scream: 6 },
    enhancementEffect: 'strike_plus_2',
    isOneTime: false,
    description: '+2 to all Strike attempts.',
  },
  {
    templateId: 'bucket-of-spinach',
    name: 'Bucket of Spinach',
    count: 1,
    art: 'bucket-of-spinach.png',
    thresholds: { strike: 6, stomp: 8, scream: 6 },
    enhancementEffect: 'stomp_plus_2',
    isOneTime: false,
    description: '+2 to all Stomp attempts.',
  },
  {
    templateId: 'ghost-disguise',
    name: 'Ghost Disguise',
    count: 1,
    art: 'ghost-disguise.png',
    thresholds: { strike: 6, stomp: 6, scream: 8 },
    enhancementEffect: 'scream_plus_2',
    isOneTime: false,
    description: '+2 to all Scream attempts.',
  },
  {
    templateId: 'magical-unicorn',
    name: 'Magical Unicorn',
    count: 1,
    art: 'magical-unicorn.png',
    thresholds: { strike: 8, stomp: 8, scream: 8 },
    enhancementEffect: 'all_plus_1',
    isOneTime: false,
    description: '+1 to all capture attempts.',
  },
  {
    templateId: 'charmed-cloak',
    name: 'Charmed Cloak',
    count: 1,
    art: 'charmed-cloak.png',
    thresholds: { strike: 8, stomp: 7, scream: 8 },
    enhancementEffect: 'reroll_once',
    isOneTime: false,
    description: 'Once per capture attempt, reroll 1 die.',
  },
  {
    templateId: 'cloak-of-darkness',
    name: 'Cloak of Darkness',
    count: 1,
    art: 'cloak-of-darkness.png',
    thresholds: { strike: 11, stomp: 11, scream: 11 },
    enhancementEffect: 'all_plus_2',
    isOneTime: false,
    description: '+2 to all capture attempts.',
  },
  {
    templateId: 'friendly-bunny',
    name: 'Friendly Bunny',
    count: 1,
    art: 'friendly-bunny.png',
    thresholds: { strike: 4, stomp: 4, scream: 4 },
    enhancementEffect: 'onetime_extra_die',
    isOneTime: true,
    description: 'One-time: Roll +1 extra die (max 6).',
  },
  {
    templateId: 'lightning-bolt',
    name: 'Lightning Bolt',
    count: 2,
    art: 'lightning-bolt.png',
    thresholds: { strike: 7, stomp: 7, scream: 7 },
    enhancementEffect: 'onetime_plus_4',
    isOneTime: true,
    description: 'One-time: +4 to any capture attempt.',
  },
];

export const EVENT_TEMPLATES: readonly EventTemplate[] = [
  {
    templateId: 'sunny-day',
    name: 'Sunny Day',
    count: 1,
    art: 'sunny-day.png',
    eventEffect: 'sunny_day',
    description: 'All players immediately draw 2 Adventurer cards.',
  },
  {
    templateId: 'thunder-storm',
    name: 'Thunder Storm',
    count: 1,
    art: 'thunder-storm.png',
    eventEffect: 'thunder_storm',
    description: 'All players must immediately discard 1 Adventurer card.',
  },
  {
    templateId: 'wind-storm',
    name: 'Wind Storm',
    count: 1,
    art: 'wind-storm.png',
    eventEffect: 'wind_storm',
    description: 'All players pass 1 Adventurer card to the player on their left.',
  },
  {
    templateId: 'quicksand',
    name: 'Quicksand',
    count: 1,
    art: 'quicksand.png',
    eventEffect: 'quicksand',
    description: 'Discard all Enhancement cards currently in the Landscape.',
  },
];

/** Builds the exact 64-card Adventurer deck (5 suits x 1..12 + 4 Lucky Ladybugs). */
export function buildAdventurerDeck(): AdventurerCard[] {
  const deck: AdventurerCard[] = [];
  for (const suit of SUITS) {
    for (let value = 1; value <= 12; value += 1) {
      deck.push({
        id: `adv-${suit}-${value}`,
        kind: 'suit',
        suit,
        value,
      });
    }
  }
  for (let i = 1; i <= 4; i += 1) {
    deck.push({
      id: `adv-ladybug-${i}`,
      kind: 'ladybug',
    });
  }
  return deck;
}

/** Builds the exact 42-card Dragonwood deck (29 Creatures + 9 Enhancements + 4 Events). */
export function buildDragonwoodDeck(): DragonwoodCard[] {
  const deck: DragonwoodCard[] = [];
  for (const t of CREATURE_TEMPLATES) {
    for (let i = 1; i <= t.count; i += 1) {
      deck.push({
        id: `dw-${t.templateId}-${i}`,
        templateId: t.templateId,
        name: t.name,
        kind: 'creature',
        art: t.art,
        vp: t.vp,
        thresholds: { ...t.thresholds },
        isDragon: t.isDragon,
        description: t.description,
      });
    }
  }
  for (const t of ENHANCEMENT_TEMPLATES) {
    for (let i = 1; i <= t.count; i += 1) {
      deck.push({
        id: `dw-${t.templateId}-${i}`,
        templateId: t.templateId,
        name: t.name,
        kind: 'enhancement',
        art: t.art,
        vp: 0,
        thresholds: { ...t.thresholds },
        enhancementEffect: t.enhancementEffect,
        isOneTime: t.isOneTime,
        description: t.description,
      });
    }
  }
  for (const t of EVENT_TEMPLATES) {
    for (let i = 1; i <= t.count; i += 1) {
      deck.push({
        id: `dw-${t.templateId}-${i}`,
        templateId: t.templateId,
        name: t.name,
        kind: 'event',
        art: t.art,
        vp: 0,
        eventEffect: t.eventEffect,
        description: t.description,
      });
    }
  }
  return deck;
}
