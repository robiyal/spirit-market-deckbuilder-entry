// After a won fight the market offers 1 of 3 cards. Rarity is priced in,
// and each offer names the synergy it has with the deck built so far.
import { CARD_POOL } from './cards-deck.js';

export const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2 };

export function countArchetype(deckIds, key) {
  return deckIds.filter((id) => CARD_POOL[id][key]).length;
}

export function synergyLine(cardId, deckIds) {
  const card = CARD_POOL[cardId];
  const poisonCards = countArchetype(deckIds, 'poison');
  const blockCards = countArchetype(deckIds, 'block');
  const exhaustCards = countArchetype(deckIds, 'exhaust');
  if (card.poison) return 'SYNERGY: feeds your ' + poisonCards + '-card Poison stack';
  if (card.damageFromBlock) return 'SYNERGY: cashes in your ' + blockCards + ' Block cards';
  if (card.doubleBlock) return 'SYNERGY: doubles Block for Lantern Slam';
  if (card.strength) return 'SYNERGY: every Attack in deck hits harder';
  if (card.exhaust) return 'SYNERGY: thins deck, cycles draw faster';
  if (card.vulnerable) return 'SYNERGY: +50% damage taken, Poison excluded';
  if (card.hits) return 'SYNERGY: Strength applies to all ' + card.hits + ' hits';
  if (card.block && countArchetype(deckIds, 'damageFromBlock') > 0)
    return 'SYNERGY: Block feeds your Lantern Slam';
  if (exhaustCards >= 2 && card.draw) return 'SYNERGY: pairs with your Exhaust engine';
  if (card.draw) return 'SYNERGY: finds your combo pieces faster';
  return 'SYNERGY: solid rate for its Energy cost';
}

// Weighted rarities per slot (45/35/20), never the same card twice. The
// Jade Ledger relic pins the first slot to Rare.
export function rollDraftOffers(deckIds, seed, guaranteeRare) {
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const card of Object.values(CARD_POOL)) byRarity[card.rarity].push(card.id);
  let s = seed >>> 0;
  const next = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  const chosen = [];
  for (let slot = 0; slot < 3; slot++) {
    let rarity = 'common';
    const roll = next();
    if (slot === 0 && guaranteeRare) rarity = 'rare';
    else if (roll < 0.2) rarity = 'rare';
    else if (roll < 0.55) rarity = 'uncommon';
    let cardId = byRarity[rarity][Math.floor(next() * byRarity[rarity].length)];
    let guard = 0;
    while (chosen.includes(cardId) && guard++ < 12)
      cardId = byRarity[rarity][Math.floor(next() * byRarity[rarity].length)];
    chosen.push(cardId);
  }
  return chosen.map((cardId) => ({ cardId, synergy: synergyLine(cardId, deckIds) }));
}

export function goldRewardForFloor(floor, elite) {
  return (elite ? 55 : 30) + floor * 2;
}
