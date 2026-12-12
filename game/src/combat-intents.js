// Enemies telegraph their next move as a numbered intent above their head,
// so the player plans the turn around it: block the hit, race the buff,
// or kill before the big swing lands.
import { CARD_POOL, drawCards } from './cards-deck.js';
import { applyDamage, attackDamage, cardValues, tickPoison, decayVulnerable } from './status-effects.js';

export const ENEMIES = {
  haggleWraith: { id: 'haggleWraith', name: 'Haggle Wraith', maxHp: 54, art: 'wraith',
    intents: [
      { kind: 'attack', amount: 14, label: 'ATTACK 14' },
      { kind: 'buff', strength: 2, label: 'GAINS +2 STRENGTH' },
      { kind: 'attack', amount: 9, hits: 2, label: 'ATTACK 9 x2' },
      { kind: 'block', amount: 12, label: 'BLOCKS 12' },
    ] },
  coinGolem: { id: 'coinGolem', name: 'Coin Golem', maxHp: 72, art: 'golem',
    intents: [
      { kind: 'block', amount: 16, label: 'BLOCKS 16' },
      { kind: 'attack', amount: 18, label: 'ATTACK 18' },
      { kind: 'attack', amount: 11, label: 'ATTACK 11' },
    ] },
  mothDancer: { id: 'mothDancer', name: 'Moth Dancer', maxHp: 44, art: 'moth',
    intents: [
      { kind: 'attack', amount: 7, hits: 3, label: 'ATTACK 7 x3' },
      { kind: 'buff', strength: 1, label: 'GAINS +1 STRENGTH' },
      { kind: 'attack', amount: 16, label: 'ATTACK 16' },
    ] },
  marketTyrant: { id: 'marketTyrant', name: 'Market Tyrant', maxHp: 142, art: 'tyrant',
    intents: [
      { kind: 'attack', amount: 20, label: 'ATTACK 20' },
      { kind: 'debuff', vulnerable: 2, label: 'MAKES YOU VULNERABLE 2' },
      { kind: 'attack', amount: 11, hits: 2, label: 'ATTACK 11 x2' },
      { kind: 'buff', strength: 3, label: 'GAINS +3 STRENGTH' },
      { kind: 'attack', amount: 24, label: 'ATTACK 24' },
      { kind: 'block', amount: 20, label: 'BLOCKS 20' },
    ] },
  paperImp: { id: 'paperImp', name: 'Paper Imp', maxHp: 34, art: 'imp',
    intents: [
      { kind: 'attack', amount: 8, label: 'ATTACK 8' },
      { kind: 'debuff', poison: 3, label: 'POISONS YOU 3' },
      { kind: 'attack', amount: 6, hits: 2, label: 'ATTACK 6 x2' },
    ] },
  teaSerpent: { id: 'teaSerpent', name: 'Tea Serpent', maxHp: 48, art: 'serpent',
    intents: [
      { kind: 'debuff', poison: 4, label: 'POISONS YOU 4' },
      { kind: 'attack', amount: 12, label: 'ATTACK 12' },
      { kind: 'block', amount: 10, label: 'BLOCKS 10' },
    ] },
  lanternThief: { id: 'lanternThief', name: 'Lantern Thief', maxHp: 42, art: 'thief',
    intents: [
      { kind: 'attack', amount: 10, label: 'ATTACK 10' },
      { kind: 'buff', strength: 2, label: 'GAINS +2 STRENGTH' },
      { kind: 'attack', amount: 15, label: 'ATTACK 15' },
    ] },
  noodleGhost: { id: 'noodleGhost', name: 'Noodle Ghost', maxHp: 56, art: 'ghost',
    intents: [
      { kind: 'block', amount: 14, label: 'BLOCKS 14' },
      { kind: 'attack', amount: 13, label: 'ATTACK 13' },
      { kind: 'debuff', vulnerable: 2, label: 'MAKES YOU VULNERABLE 2' },
      { kind: 'attack', amount: 8, hits: 2, label: 'ATTACK 8 x2' },
    ] },
  jadeSentinel: { id: 'jadeSentinel', name: 'Jade Sentinel', maxHp: 88, art: 'sentinel',
    intents: [
      { kind: 'attack', amount: 16, label: 'ATTACK 16' },
      { kind: 'block', amount: 18, label: 'BLOCKS 18' },
      { kind: 'buff', strength: 2, label: 'GAINS +2 STRENGTH' },
      { kind: 'attack', amount: 10, hits: 2, label: 'ATTACK 10 x2' },
    ] },
};

// Which spirits haunt which rooms; the run seed picks among them.
export const FIGHT_POOL = ['paperImp', 'haggleWraith', 'mothDancer',
                           'lanternThief', 'teaSerpent', 'noodleGhost'];
export const ELITE_POOL = ['coinGolem', 'jadeSentinel'];

// Higher floors haunt harder: +3.5% HP per floor past the first, so a deck
// that drafted well keeps pace and a thin one feels the squeeze.
export function spawnEnemy(enemyId, floor) {
  const base = ENEMIES[enemyId];
  const scaled = Math.round(base.maxHp * (1 + Math.max(0, (floor || 1) - 1) * 0.035));
  return { id: 'enemy', enemyId, name: base.name, art: base.art,
           hp: scaled, maxHp: scaled, block: 0,
           status: { poison: 0, vulnerable: 0, strength: 0 }, intentIndex: 0 };
}

export function currentIntent(enemy) {
  const list = ENEMIES[enemy.enemyId].intents;
  return list[enemy.intentIndex % list.length];
}

export function intentBadgeClass(intent) {
  if (intent.kind === 'buff') return 'intent-badge buff';
  if (intent.kind === 'block') return 'intent-badge blocking';
  if (intent.kind === 'debuff') return 'intent-badge debuff';
  return 'intent-badge';
}

// The badge always shows the number that will actually land, Strength and
// your own Vulnerable included, so blocking math is honest.
export function intentLabel(enemy) {
  const intent = currentIntent(enemy);
  if (intent.kind !== 'attack') return intent.label;
  return 'ATTACK ' + (intent.amount + enemy.status.strength) +
    (intent.hits ? ' x' + intent.hits : '');
}

// Play one card from hand: pay energy, resolve every effect, file the card
// into discard or exhaust. Returns the events the renderer animates.
export function playCardFromHand(state, handIndex) {
  const inst = state.piles.hand[handIndex];
  if (!inst) return [];
  const card = CARD_POOL[inst.cardId];
  if (card.cost > state.energy) return [];
  const events = [];
  state.energy -= card.cost;
  state.piles.hand.splice(handIndex, 1);
  const values = cardValues(card, state.player, state.enemy, inst.upgraded);
  const hits = card.hits || 1;
  if (card.damage !== undefined || card.damageFromBlock !== undefined) {
    for (let h = 0; h < hits; h++) applyDamage(state.enemy, values.damage, events, card.name);
    events.push({ kind: 'log', text: card.name + ' hits for ' + values.damage +
      (hits > 1 ? ' x' + hits : '') + '.' });
  }
  if (values.poison) {
    state.enemy.status.poison += values.poison;
    events.push({ kind: 'poisonApply', who: 'enemy', amount: values.poison,
      text: card.name + ': +' + values.poison + ' Poison (now ' + state.enemy.status.poison + ').' });
  }
  if (values.vulnerable) {
    state.enemy.status.vulnerable += values.vulnerable;
    events.push({ kind: 'log', text: card.name + ': enemy Vulnerable ' + state.enemy.status.vulnerable + '.' });
  }
  if (values.block) {
    state.player.block += values.block;
    events.push({ kind: 'blockGain', who: 'player', amount: values.block,
      text: card.name + ': +' + values.block + ' Block (now ' + state.player.block + ').' });
  }
  if (card.doubleBlock) {
    state.player.block *= 2;
    events.push({ kind: 'log', text: 'Block doubled to ' + state.player.block + '.' });
  }
  if (values.strength) {
    state.player.status.strength += values.strength;
    events.push({ kind: 'log', text: card.name + ': Strength now ' + state.player.status.strength + '.' });
  }
  if (values.heal) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + values.heal);
    events.push({ kind: 'heal', who: 'player', amount: values.heal,
      text: card.name + ': heal ' + values.heal + ' HP.' });
  }
  if (values.energy) {
    state.energy += values.energy;
    events.push({ kind: 'log', text: card.name + ': +' + values.energy + ' Energy.' });
  }
  if (values.draw) drawCards(state.piles, values.draw, events, state.shuffleSeed);
  if (card.exhaust || card.type === 'Power') state.piles.exhaust.push(inst);
  else state.piles.discard.push(inst);
  return events;
}

// End turn: hand discards, poison ticks on the enemy, the telegraphed intent
// resolves against the player's Block, then a fresh hand and energy arrive.
export function endPlayerTurn(state) {
  const events = [];
  state.piles.discard.push(...state.piles.hand);
  state.piles.hand = [];
  decayVulnerable(state.player);
  decayVulnerable(state.enemy);
  tickPoison(state.enemy, events, state.poisonBonus || 0);
  if (state.enemy.hp > 0) {
    const intent = currentIntent(state.enemy);
    if (intent.kind === 'attack') {
      const perHit = attackDamage(intent.amount, state.enemy, state.player);
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        applyDamage(state.player, perHit, events, state.enemy.name);
        if (state.thorns) applyDamage(state.enemy, state.thorns, events, 'Mirror Charm');
      }
      events.push({ kind: 'log', text: state.enemy.name + ' attacks for ' + perHit +
        (hits > 1 ? ' x' + hits : '') + '.' });
    } else if (intent.kind === 'buff') {
      state.enemy.status.strength += intent.strength;
      events.push({ kind: 'log', text: state.enemy.name + ' gains +' + intent.strength + ' Strength.' });
    } else if (intent.kind === 'block') {
      state.enemy.block += intent.amount;
      events.push({ kind: 'log', text: state.enemy.name + ' gains ' + intent.amount + ' Block.' });
    } else if (intent.kind === 'debuff') {
      if (intent.vulnerable) state.player.status.vulnerable += intent.vulnerable;
      if (intent.poison) state.player.status.poison += intent.poison;
      events.push({ kind: 'log', text: state.enemy.name + ' hexes you: ' +
        intent.label.toLowerCase() + '.' });
    }
    state.enemy.intentIndex += 1;
  }
  state.player.block = 0;
  state.turn += 1;
  state.energy = state.maxEnergy;
  tickPoison(state.player, events);
  drawCards(state.piles, 5, events, state.shuffleSeed);
  return events;
}
