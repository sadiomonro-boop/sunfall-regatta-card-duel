// The full card catalog: four suits told apart by colour AND shape,
// rarity frames, creature art keys, and the relic shelf. Every card is
// an original sky-island creature, balloon, or weather trick.

export const SUITS = {
  sun:  { id: 'sun',  label: 'Sun',  shape: 'circle',   color: '#ff9f1c', deep: '#e36414', soft: '#ffe8c2' },
  wave: { id: 'wave', label: 'Wave', shape: 'wave',     color: '#118ab2', deep: '#073b4c', soft: '#caf0f8' },
  leaf: { id: 'leaf', label: 'Leaf', shape: 'leaf',     color: '#2ec4b6', deep: '#0b6e4f', soft: '#d8f3dc' },
  star: { id: 'star', label: 'Star', shape: 'star',     color: '#9b5de5', deep: '#5a189a', soft: '#e9d8fd' },
};
export const SUIT_IDS = Object.keys(SUITS);

export const RARITIES = {
  common:    { label: 'Common',    frame: '#ffffff', trim: '#8ecae6', gems: 1 },
  rare:      { label: 'Rare',      frame: '#fff7e0', trim: '#ffb703', gems: 2 },
  legendary: { label: 'Legendary', frame: '#fdf0ff', trim: '#ef476f', gems: 3 },
};

// ability tags: spark = direct damage, soak = weaken rival lane,
// bloom = heal, shield = block, draw = draw cards, gust = bounce rival
// card, surge = gain energy, chain = combo fuel.
export const CARD_CATALOG = [
  { id: 'sunpup',      name: 'Sunpup',        suit: 'sun',  cost: 1, power: 3,  rarity: 'common',    art: 'pup',     ability: 'chain',  text: 'Chain: +2 combo' },
  { id: 'kite-fox',    name: 'Kite Fox',      suit: 'sun',  cost: 2, power: 5,  rarity: 'common',    art: 'fox',     ability: 'gust',   text: 'Gust: bounce a rival card' },
  { id: 'solar-whale', name: 'Solar Whale',   suit: 'sun',  cost: 4, power: 11, rarity: 'rare',      art: 'whale',   ability: 'spark',  text: 'Spark 4 to rival' },
  { id: 'dawn-herald', name: 'Dawn Herald',   suit: 'sun',  cost: 3, power: 7,  rarity: 'rare',      art: 'herald',  ability: 'surge',  text: 'Surge: +1 energy' },
  { id: 'ember-moth',  name: 'Ember Moth',    suit: 'sun',  cost: 2, power: 4,  rarity: 'common',    art: 'moth',    ability: 'spark',  text: 'Spark 2 to rival' },
  { id: 'corona-queen',name: 'Corona Queen',  suit: 'sun',  cost: 6, power: 16, rarity: 'legendary', art: 'queen',   ability: 'spark',  text: 'Spark 6, Sunburn lane' },
  { id: 'tide-turtle', name: 'Tide Turtle',   suit: 'wave', cost: 2, power: 6,  rarity: 'common',    art: 'turtle',  ability: 'shield', text: 'Shield 5' },
  { id: 'bubble-crab', name: 'Bubble Crab',   suit: 'wave', cost: 1, power: 3,  rarity: 'common',    art: 'crab',    ability: 'soak',   text: 'Soak: rival lane -3' },
  { id: 'storm-ray',   name: 'Storm Ray',     suit: 'wave', cost: 3, power: 8,  rarity: 'rare',      art: 'ray',     ability: 'soak',   text: 'Soak: rival lane -5' },
  { id: 'pearl-diver', name: 'Pearl Diver',   suit: 'wave', cost: 2, power: 4,  rarity: 'rare',      art: 'diver',   ability: 'draw',   text: 'Draw 2 cards' },
  { id: 'maelstrom',   name: 'Maelstrom Eel', suit: 'wave', cost: 5, power: 13, rarity: 'legendary', art: 'eel',    ability: 'gust',   text: 'Gust all rival cards here' },
  { id: 'mist-seal',   name: 'Mist Seal',     suit: 'wave', cost: 3, power: 6,  rarity: 'common',    art: 'seal',    ability: 'shield', text: 'Shield 7' },
  { id: 'sprout-imp',  name: 'Sprout Imp',    suit: 'leaf', cost: 1, power: 2,  rarity: 'common',    art: 'imp',     ability: 'bloom',  text: 'Bloom: heal 3' },
  { id: 'canopy-ape',  name: 'Canopy Ape',    suit: 'leaf', cost: 3, power: 8,  rarity: 'common',    art: 'ape',     ability: 'chain',  text: 'Chain: +2 combo' },
  { id: 'bloom-drake', name: 'Bloom Drake',   suit: 'leaf', cost: 4, power: 10, rarity: 'rare',      art: 'drake',   ability: 'bloom',  text: 'Bloom: heal 6' },
  { id: 'thorn-bard',  name: 'Thorn Bard',    suit: 'leaf', cost: 2, power: 5,  rarity: 'rare',      art: 'bard',    ability: 'draw',   text: 'Draw 1, combo +1' },
  { id: 'worldseed',   name: 'Worldseed Titan',suit:'leaf', cost: 6, power: 15, rarity: 'legendary', art: 'titan',   ability: 'bloom',  text: 'Heal 8, Bloom lane' },
  { id: 'moss-glider', name: 'Moss Glider',   suit: 'leaf', cost: 2, power: 5,  rarity: 'common',    art: 'glider',  ability: 'gust',   text: 'Gust: bounce a rival card' },
  { id: 'comet-cat',   name: 'Comet Cat',     suit: 'star', cost: 2, power: 6,  rarity: 'common',    art: 'cat',     ability: 'spark',  text: 'Spark 3 to rival' },
  { id: 'orbit-owl',   name: 'Orbit Owl',     suit: 'star', cost: 3, power: 6,  rarity: 'rare',      art: 'owl',     ability: 'draw',   text: 'Draw 2 cards' },
  { id: 'nebula-jelly',name: 'Nebula Jelly',  suit: 'star', cost: 3, power: 7,  rarity: 'rare',      art: 'jelly',   ability: 'soak',   text: 'Static: rival lane -4' },
  { id: 'void-balloon',name: 'Void Balloon',  suit: 'star', cost: 4, power: 9,  rarity: 'rare',      art: 'balloon', ability: 'surge',  text: 'Surge: +2 energy' },
  { id: 'aurora-stag', name: 'Aurora Stag',   suit: 'star', cost: 5, power: 14, rarity: 'legendary', art: 'stag',    ability: 'chain',  text: 'Chain: combo x2' },
  { id: 'meteor-mole', name: 'Meteor Mole',   suit: 'star', cost: 1, power: 4,  rarity: 'common',    art: 'mole',    ability: 'spark',  text: 'Spark 1 to rival' },
];

export const CARD_BY_ID = Object.fromEntries(CARD_CATALOG.map((c) => [c.id, c]));

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', icon: 'compass', text: 'Draw an extra card each turn', short: '+1 card drawn a turn' },
  { id: 'sun-chime',     name: 'Sun Chime',     icon: 'chime',   text: 'First Sun card each turn +3 power', short: 'first Sun card +3 power' },
  { id: 'tide-anchor',   name: 'Tide Anchor',   icon: 'anchor',  text: 'Start each duel with Shield 8', short: 'start duels Shield 8' },
  { id: 'seed-pouch',    name: 'Seed Pouch',    icon: 'pouch',   text: 'Heal 4 after every duel', short: 'heal 4 after each duel' },
  { id: 'comet-lens',    name: 'Comet Lens',    icon: 'lens',    text: 'Combo meter fills 50% faster', short: 'combo meter fills faster' },
  { id: 'gale-sail',     name: 'Gale Sail',     icon: 'sail',    text: '+1 energy every turn', short: '+1 energy every turn' },
  { id: 'pearl-heart',   name: 'Pearl Heart',   icon: 'heart',   text: '+10 max life, heal 10 now', short: '+10 max life, heal 10' },
  { id: 'storm-bell',    name: 'Storm Bell',    icon: 'bell',    text: 'Winning a lane zaps rival for 2', short: 'lane wins zap rival 2' },
];

export function starterDeckIds() {
  return [
    'sunpup', 'sunpup', 'kite-fox', 'ember-moth', 'dawn-herald',
    'tide-turtle', 'bubble-crab', 'bubble-crab', 'mist-seal', 'pearl-diver',
    'sprout-imp', 'sprout-imp', 'canopy-ape', 'moss-glider', 'thorn-bard',
    'comet-cat', 'meteor-mole', 'meteor-mole', 'orbit-owl', 'nebula-jelly',
  ];
}

export function draftPoolIds() {
  return CARD_CATALOG.filter((c) => c.rarity !== 'common' || c.power >= 5).map((c) => c.id);
}

export function cardsBySuit(suitId) {
  return CARD_CATALOG.filter((c) => c.suit === suitId);
}

export function makeCardInstance(cardId, uid) {
  const base = CARD_BY_ID[cardId];
  return { uid, cardId, name: base.name, suit: base.suit, cost: base.cost,
           power: base.power, rarity: base.rarity, art: base.art,
           ability: base.ability, text: base.text, bonus: 0, flip: 1, lift: 0 };
}
