// Card pool and deck piles. Three archetypes share one pool:
// Poison stacking, Block converted into damage, Exhaust that cycles draw.
export const CARD_POOL = {
  emberSkewer:  { id: 'emberSkewer',  name: 'Ember Skewer',  icon: '🍢', cost: 1, type: 'Attack', rarity: 'common',
                  damage: 7, text: (v) => `Deal <b>${v.damage}</b> damage.` },
  paperShield:  { id: 'paperShield',  name: 'Paper Shield',  icon: '🏮', cost: 1, type: 'Skill', rarity: 'common',
                  block: 8, text: (v) => `Gain <b class="good">${v.block}</b> Block.` },
  venomDumpling:{ id: 'venomDumpling',name: 'Venom Dumpling',icon: '🥟', cost: 1, type: 'Attack', rarity: 'common',
                  damage: 4, poison: 5, text: (v) => `Deal <b>${v.damage}</b>. +<b class="good">${v.poison} Poison</b>.` },
  fortuneSlip:  { id: 'fortuneSlip',  name: 'Fortune Slip',  icon: '🧧', cost: 0, type: 'Skill', rarity: 'common',
                  draw: 2, exhaust: true, text: (v) => `Draw <b class="good">${v.draw}</b> cards. Exhaust.` },
  moonCake:     { id: 'moonCake',     name: 'Moon Cake',     icon: '🥮', cost: 0, type: 'Skill', rarity: 'common',
                  heal: 5, exhaust: true, text: (v) => `Heal <b class="good">${v.heal}</b> HP. Exhaust.` },
  lanternSlam:  { id: 'lanternSlam',  name: 'Lantern Slam',  icon: '🔥', cost: 2, type: 'Attack', rarity: 'uncommon',
                  damageFromBlock: 6, text: (v) => `Deal <b>${v.damage}</b> = Block + 6.` },
  jadeAbacus:   { id: 'jadeAbacus',   name: 'Jade Abacus',   icon: '🧮', cost: 0, type: 'Skill', rarity: 'uncommon',
                  draw: 2, energy: 1, exhaust: true,
                  text: (v) => `Draw <b class="good">${v.draw}</b>. +<b class="good">${v.energy} Energy</b>. Exhaust.` },
  ghostPepper:  { id: 'ghostPepper',  name: 'Ghost Pepper',  icon: '🌶️', cost: 1, type: 'Attack', rarity: 'uncommon',
                  damage: 5, poison: 4, text: (v) => `Deal <b>${v.damage}</b>. +<b class="good">${v.poison} Poison</b>.` },
  hexCoupon:    { id: 'hexCoupon',    name: 'Hex Coupon',    icon: '🎟️', cost: 1, type: 'Skill', rarity: 'uncommon',
                  vulnerable: 2, draw: 1, text: (v) => `+<b class="good">${v.vulnerable} Vulnerable</b>. Draw <b class="good">${v.draw}</b>.` },
  waxMirror:    { id: 'waxMirror',    name: 'Wax Mirror',    icon: '🪞', cost: 1, type: 'Skill', rarity: 'uncommon',
                  block: 6, doubleBlock: true, text: (v) => `Gain <b class="good">${v.block}</b> Block, then double it.` },
  spiritTonic:  { id: 'spiritTonic',  name: 'Spirit Tonic',  icon: '🍶', cost: 1, type: 'Power', rarity: 'rare',
                  strength: 2, text: (v) => `Gain <b class="good">${v.strength} Strength</b>.` },
  needleRain:   { id: 'needleRain',   name: 'Needle Rain',   icon: '🪡', cost: 2, type: 'Attack', rarity: 'rare',
                  damage: 4, hits: 3, text: (v) => `Deal <b>${v.damage}</b> damage <b>${v.hits} times</b>.` },
  kingsBanquet: { id: 'kingsBanquet', name: "King's Banquet",icon: '👑', cost: 3, type: 'Power', rarity: 'rare',
                  strength: 3, block: 10, text: (v) => `Gain <b class="good">${v.strength} Strength</b> and <b class="good">${v.block}</b> Block.` },
  chiliOil:     { id: 'chiliOil',     name: 'Chili Oil',     icon: '🫙', cost: 1, type: 'Skill', rarity: 'common',
                  poison: 7, text: (v) => `Apply <b class="good">${v.poison} Poison</b>.` },
  kettleGuard:  { id: 'kettleGuard',  name: 'Kettle Guard',  icon: '🫖', cost: 1, type: 'Skill', rarity: 'common',
                  block: 6, draw: 1, text: (v) => `Gain <b class="good">${v.block}</b> Block. Draw <b class="good">${v.draw}</b>.` },
  paperCrane:   { id: 'paperCrane',   name: 'Paper Crane',   icon: '🕊️', cost: 0, type: 'Skill', rarity: 'common',
                  block: 4, draw: 1, exhaust: true,
                  text: (v) => `Gain <b class="good">${v.block}</b> Block. Draw <b class="good">${v.draw}</b>. Exhaust.` },
  venomSteamer: { id: 'venomSteamer', name: 'Venom Steamer', icon: '♨️', cost: 2, type: 'Skill', rarity: 'uncommon',
                  poison: 11, exhaust: true, text: (v) => `Apply <b class="good">${v.poison} Poison</b>. Exhaust.` },
  ironWok:      { id: 'ironWok',      name: 'Iron Wok',      icon: '🍳', cost: 2, type: 'Skill', rarity: 'uncommon',
                  block: 14, text: (v) => `Gain <b class="good">${v.block}</b> Block.` },
  bellowsBlast: { id: 'bellowsBlast', name: 'Bellows Blast', icon: '💨', cost: 1, type: 'Attack', rarity: 'uncommon',
                  damageFromBlock: 2, text: (v) => `Deal <b>${v.damage}</b> = Block + 2.` },
  ashPhoenix:   { id: 'ashPhoenix',   name: 'Ash Phoenix',   icon: '🐦‍🔥', cost: 2, type: 'Attack', rarity: 'rare',
                  damage: 13, draw: 2, exhaust: true,
                  text: (v) => `Deal <b>${v.damage}</b>. Draw <b class="good">${v.draw}</b>. Exhaust.` },
  serpentBroth: { id: 'serpentBroth', name: 'Serpent Broth', icon: '🐍', cost: 2, type: 'Skill', rarity: 'rare',
                  poison: 9, vulnerable: 2,
                  text: (v) => `Apply <b class="good">${v.poison} Poison</b> and <b class="good">${v.vulnerable} Vulnerable</b>.` },
};

// Shop prices follow rarity, so a Rare on the shelf is a real decision.
export const CARD_PRICES = { common: 45, uncommon: 75, rare: 120 };

export function makeCardInstance(cardId, uid, upgraded) {
  return { uid, cardId, upgraded: !!upgraded };
}

// One seeded random step, shared by shuffles, drafts and enemy picks so a
// ?seed= run replays exactly.
export function seededNext(state) {
  state.rngState = (state.rngState * 1664525 + 1013904223) >>> 0;
  return state.rngState / 4294967296;
}

export function starterDeckIds() {
  return [
    'emberSkewer', 'emberSkewer', 'emberSkewer', 'emberSkewer',
    'paperShield', 'paperShield', 'paperShield', 'paperShield',
    'venomDumpling', 'venomDumpling', 'lanternSlam', 'fortuneSlip',
  ];
}

// Deterministic shuffle so a staged screenshot is the same every load.
export function seededShuffle(items, seed) {
  const out = items.slice();
  let s = seed >>> 0;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function newPiles(deckIds) {
  return {
    draw: deckIds.map((id, i) => makeCardInstance(id, 'c' + i)),
    hand: [], discard: [], exhaust: [],
  };
}

export function drawCards(piles, count, events, seedBase) {
  for (let n = 0; n < count; n++) {
    if (piles.draw.length === 0) {
      if (piles.discard.length === 0) return;
      piles.reshuffles = (piles.reshuffles || 0) + 1;
      piles.draw = seededShuffle(piles.discard,
        (seedBase || 977) + piles.reshuffles * 131 + piles.hand.length);
      piles.discard = [];
      if (events) events.push({ kind: 'log', text: 'Discard pile shuffled into Draw.' });
    }
    piles.hand.push(piles.draw.pop());
  }
}

export function pileCounts(piles) {
  return { draw: piles.draw.length, hand: piles.hand.length,
           discard: piles.discard.length, exhaust: piles.exhaust.length };
}

export function deckSize(piles) {
  const c = pileCounts(piles);
  return c.draw + c.hand + c.discard + c.exhaust;
}
