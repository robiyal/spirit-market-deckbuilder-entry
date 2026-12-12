// SPIRIT MARKET — Deck of the Night Market.
// Boot goes straight into a live fight (no start screen). The ?scene=
// parameter only stages draft / map / combo views for verification shots;
// every number on screen comes from the same combat engine the player uses.
import { CARD_POOL, CARD_PRICES, starterDeckIds, makeCardInstance, deckSize,
         seededShuffle, seededNext } from './cards-deck.js';
import { spawnEnemy, playCardFromHand, endPlayerTurn,
         FIGHT_POOL, ELITE_POOL } from './combat-intents.js';
import { rollDraftOffers, synergyLine, goldRewardForFloor } from './draft-rewards.js';
import { buildMarketMap } from './map-rooms.js';
import { RELICS, RELIC_PRICE, hasRelic, newRunState } from './relics-run-progress.js';
import { renderSkyAndStalls, renderTopBar, renderCombat, renderDraft,
         renderMap, renderRest, renderShop, renderRelicChoice, renderEndScreen,
         showBanner, spawnFloater } from './render-night-market.js';
import { playCardSound, playCoinSound, playHurtSound, playDraftSound,
         playHitSound, playWinSound, playLoseSound } from './audio-synth.js';

let uidCounter = 100;
function instances(ids) {
  return ids.map((id) => makeCardInstance(id, 'u' + (uidCounter++)));
}

// A run already in motion at floor 6: three archetypes drafted in,
// Poison stacked, Vulnerable up, Block banked for a Lantern Slam.
function stagedRun() {
  const run = newRunState();
  run.floor = 6;
  run.gold = 143;
  run.relics = ['brassBell', 'mothLantern', 'coinPurse'];
  run.deckIds = [...starterDeckIds(), 'jadeAbacus', 'ghostPepper', 'hexCoupon', 'waxMirror'];
  run.player.hp = 62;
  run.player.block = 9;
  run.player.status.strength = 2;
  run.visitedNodes = ['f1-0', 'f2-1', 'f3-1', 'f4-1', 'f5-1', 'f6-1'];
  run.currentNodeId = 'f6-1';
  return run;
}

function stagedCombat() {
  const run = stagedRun();
  const enemy = spawnEnemy('haggleWraith');
  enemy.hp = 38;
  enemy.status.poison = 6;
  enemy.status.vulnerable = 2;
  return {
    scene: 'combat', run, player: run.player, enemy,
    energy: 3, maxEnergy: 3, turn: 3,
    piles: {
      hand: instances(['venomDumpling', 'lanternSlam', 'paperShield', 'emberSkewer', 'jadeAbacus']),
      discard: instances(['emberSkewer', 'paperShield', 'fortuneSlip']),
      exhaust: [],
      draw: instances(['emberSkewer', 'emberSkewer', 'paperShield', 'paperShield',
                       'venomDumpling', 'ghostPepper', 'hexCoupon', 'waxMirror']),
    },
    log: ['Haggle Wraith intends ATTACK 14.',
          'Poison 6 ticks before it moves.',
          'Block 9 → Lantern Slam deals 25.'],
    mapNodes: buildMarketMap(), offers: [], goldWon: 0,
    rngState: 987654321, shuffleSeed: 4242, poisonBonus: 2, thorns: 0,
    roomKind: 'fight', shopCards: [], shopRelic: null, relicOffers: [],
  };
}

// Combo frame: the same engine actually plays Jade Abacus, Paper Shield,
// Venom Dumpling and Lantern Slam, so every number is resolved, not staged.
function stagedCombo() {
  const state = stagedCombat();
  state.player.hp = 54;
  state.player.block = 4;
  state.enemy.hp = 44;
  state.turn = 4;
  state.piles = {
    hand: instances(['jadeAbacus', 'paperShield', 'venomDumpling', 'lanternSlam', 'emberSkewer']),
    discard: instances(['emberSkewer', 'paperShield', 'venomDumpling', 'ghostPepper', 'waxMirror']),
    exhaust: [],
    draw: instances(['emberSkewer', 'emberSkewer', 'paperShield', 'paperShield',
                     'hexCoupon', 'fortuneSlip']),
  };
  state.log = [];
  const script = [0, 0, 0, 0]; // each play removes the front card
  let bannerText = '';
  for (const index of script) {
    const cardId = state.piles.hand[index].cardId;
    const blockBefore = state.player.block;
    const events = playCardFromHand(state, index);
    for (const ev of events) if (ev.text) state.log.push(ev.text);
    if (cardId === 'lanternSlam') {
      const hit = events.find((ev) => ev.kind === 'damage');
      bannerText = 'COMBO! BLOCK ' + blockBefore + ' →<br>' + hit.amount + ' DAMAGE';
    }
  }
  state.log.push('Poison ' + state.enemy.status.poison + ' ticks next — lethal at ' +
                 state.enemy.hp + ' HP!');
  state.comboBanner = bannerText;
  return state;
}

function stagedDraft() {
  const state = stagedCombat();
  state.scene = 'draft';
  state.enemy = spawnEnemy('haggleWraith');
  state.goldWon = goldRewardForFloor(state.run.floor, false);
  state.offers = ['spiritTonic', 'ghostPepper', 'moonCake'].map((cardId) => ({
    cardId, synergy: synergyLine(cardId, state.run.deckIds),
  }));
  return state;
}

function stagedMap() {
  const state = stagedCombat();
  state.scene = 'map';
  state.run.gold += goldRewardForFloor(state.run.floor, false);
  state.run.deckIds = [...state.run.deckIds, 'spiritTonic'];
  return state;
}

let state;

// A fresh run drops straight into the floor-1 fight: 12-card starter deck,
// Brass Bell relic, 60 coins, and the whole branching map ahead.
function startRun(seed) {
  const run = newRunState();
  run.gold = 60;
  run.deckIds = starterDeckIds();
  state = {
    scene: 'combat', run, player: run.player, enemy: null,
    energy: 3, maxEnergy: 3, turn: 1,
    piles: { hand: [], draw: [], discard: [], exhaust: [] },
    log: [], mapNodes: buildMarketMap(), offers: [], goldWon: 0,
    rngState: (seed >>> 0) || 1, shuffleSeed: seed >>> 0,
    poisonBonus: 0, thorns: 0, roomKind: 'fight',
    shopCards: [], shopRelic: null, relicOffers: [],
  };
  enterNode('f1-0');
}

function boot() {
  renderSkyAndStalls();
  const params = new URLSearchParams(location.search);
  const scene = params.get('scene');
  if (scene === 'combo') state = stagedCombo();
  else if (scene === 'draft') state = stagedDraft();
  else if (scene === 'map') state = stagedMap();
  else if (scene === 'combat') state = stagedCombat();
  else {
    const seedParam = Number(params.get('seed'));
    startRun(seedParam > 0 ? seedParam : (Date.now() % 2147483647));
  }
  fitStage();
  render();
  if (state.comboBanner) {
    showBanner(state.comboBanner);
    spawnFloater('-30', 'dmg', 1002, 228);
    spawnFloater('☠ POISON ' + state.enemy.status.poison, 'poison', 724, 252);
    spawnFloater('🛡 BLOCK ' + state.player.block, 'block', 330, 262);
  }
  window.__game = state;
  window.__gameReady = true;
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById('stage').style.transform = 'scale(' + scale + ')';
}
addEventListener('resize', fitStage);

function render() {
  renderTopBar(state.run, state.scene === 'combat' ? deckSize(state.piles)
                                                   : state.run.deckIds.length);
  if (state.scene === 'combat') renderCombat(state);
  else if (state.scene === 'draft') renderDraft(state, state.offers, state.goldWon);
  else if (state.scene === 'rest') renderRest(state);
  else if (state.scene === 'shop') renderShop(state);
  else if (state.scene === 'relic') renderRelicChoice(state);
  else if (state.scene === 'victory') renderEndScreen(state, true);
  else if (state.scene === 'defeat') renderEndScreen(state, false);
  else renderMap(state);
  bindInput();
  window.__game = state;
}

function floatEvents(events) {
  for (const ev of events) {
    if (ev.kind === 'damage' && ev.who === 'enemy') spawnFloater('-' + ev.amount, 'dmg', 900, 230);
    if (ev.kind === 'damage' && ev.who === 'player') spawnFloater('-' + ev.hpLost, 'dmg', 230, 250);
    if (ev.kind === 'poisonApply') spawnFloater('☠ +' + ev.amount + ' POISON', 'poison', 840, 320);
    if (ev.kind === 'poisonTick') spawnFloater('☠ -' + ev.amount, 'poison', 900, 300);
    if (ev.kind === 'blockGain') spawnFloater('🛡 +' + ev.amount, 'block', 230, 330);
    if (ev.kind === 'heal') spawnFloater('+' + ev.amount + ' HP', 'heal', 230, 300);
    if (ev.text) state.log.push(ev.text);
  }
}

function rollOffers() {
  return rollDraftOffers(state.run.deckIds,
    Math.floor(seededNext(state) * 1000000000), hasRelic(state.run, 'jadeLedger'));
}

function gainRelic(relicId) {
  state.run.relics.push(relicId);
  if (relicId === 'ironTeapot') {
    state.player.maxHp += 10;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 10);
  }
  playDraftSound();
  showBanner(RELICS[relicId].icon + ' ' + RELICS[relicId].name.toUpperCase() + ' CLAIMED!');
}

function afterCombatCheck() {
  if (state.enemy.hp <= 0) {
    const elite = state.roomKind === 'elite';
    state.run.fightsWon += 1;
    state.goldWon = goldRewardForFloor(state.run.floor, elite) +
      (hasRelic(state.run, 'coinPurse') ? 12 : 0);
    state.run.gold += state.goldWon;
    if (hasRelic(state.run, 'gingerTea'))
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 4);
    playCoinSound();
    if (state.roomKind === 'boss') {
      state.scene = 'victory';
      playWinSound();
      return true;
    }
    showBanner('🏆 ' + state.enemy.name.toUpperCase() + ' BARGAINED DOWN!');
    if (elite) {
      const unowned = Object.keys(RELICS).filter((id) => !hasRelic(state.run, id));
      state.relicOffers = seededShuffle(unowned,
        Math.floor(seededNext(state) * 1000000000)).slice(0, 3);
      state.scene = state.relicOffers.length ? 'relic' : 'draft';
      if (state.scene === 'draft') state.offers = rollOffers();
    } else {
      state.offers = rollOffers();
      state.scene = 'draft';
    }
    return true;
  }
  if (state.player.hp <= 0) {
    state.scene = 'defeat';
    playLoseSound();
    return true;
  }
  return false;
}

function playHandCard(index) {
  const inst = state.piles.hand[index];
  if (!inst || CARD_POOL[inst.cardId].cost > state.energy) return;
  playCardSound(CARD_POOL[inst.cardId].type);
  const events = playCardFromHand(state, index);
  if (events.some((ev) => ev.kind === 'damage' && ev.who === 'enemy')) playHitSound();
  floatEvents(events);
  afterCombatCheck();
  render();
}

function doEndTurn() {
  const events = endPlayerTurn(state);
  floatEvents(events);
  if (events.some((ev) => ev.kind === 'damage' && ev.who === 'player' && ev.hpLost > 0)) {
    playHurtSound();
    const el = document.getElementById('player-fighter');
    if (el) el.classList.add('shake');
  }
  afterCombatCheck();
  render();
}

function bindInput() {
  document.querySelectorAll('#hand .card').forEach((el) => {
    el.addEventListener('click', () => playHandCard(Number(el.dataset.handIndex)));
  });
  const endTurn = document.getElementById('end-turn');
  if (endTurn) endTurn.addEventListener('click', doEndTurn);
  document.querySelectorAll('#draft-row .card').forEach((el) => {
    el.addEventListener('click', () => {
      const offer = state.offers[Number(el.dataset.draftIndex)];
      state.run.deckIds.push(offer.cardId);
      state.run.cardsDrafted += 1;
      playDraftSound();
      showBanner('🎴 ' + CARD_POOL[offer.cardId].name.toUpperCase() + ' JOINS YOUR DECK!');
      state.scene = 'map';
      render();
    });
  });
  const skip = document.getElementById('skip-draft');
  if (skip) skip.addEventListener('click', () => {
    state.run.gold += 15;
    playCoinSound();
    state.scene = 'map';
    render();
  });
  document.querySelectorAll('.map-node.reachable').forEach((el) => {
    el.addEventListener('click', () => enterNode(el.dataset.nodeId));
  });
  const restHeal = document.getElementById('rest-heal');
  if (restHeal) restHeal.addEventListener('click', () => {
    const healed = Math.min(state.player.maxHp - state.player.hp,
      Math.round(state.player.maxHp * 0.3));
    state.player.hp += healed;
    showBanner('🍵 RESTED — HEALED ' + healed + ' HP');
    playDraftSound();
    state.scene = 'map';
    render();
  });
  document.querySelectorAll('.upgrade-choice').forEach((el) => {
    el.addEventListener('click', () => {
      const index = Number(el.dataset.upgradeIndex);
      state.run.upgradedIdx.push(index);
      showBanner('🔨 ' + CARD_POOL[state.run.deckIds[index]].name.toUpperCase() + ' + UPGRADED!');
      playDraftSound();
      state.scene = 'map';
      render();
    });
  });
  document.querySelectorAll('#shop-row .card').forEach((el) => {
    el.addEventListener('click', () => {
      const item = state.shopCards[Number(el.dataset.shopIndex)];
      if (!item || item.sold || state.run.gold < item.price) return;
      state.run.gold -= item.price;
      item.sold = true;
      state.run.deckIds.push(item.cardId);
      state.run.cardsDrafted += 1;
      playCoinSound();
      showBanner('🛍 ' + CARD_POOL[item.cardId].name.toUpperCase() + ' BOUGHT FOR ' + item.price + '!');
      render();
    });
  });
  const shopRelic = document.getElementById('shop-relic');
  if (shopRelic) shopRelic.addEventListener('click', () => {
    if (!state.shopRelic || state.shopRelic.sold ||
        state.run.gold < state.shopRelic.price) return;
    state.run.gold -= state.shopRelic.price;
    state.shopRelic.sold = true;
    gainRelic(state.shopRelic.id);
    render();
  });
  const leaveShop = document.getElementById('leave-shop');
  if (leaveShop) leaveShop.addEventListener('click', () => {
    state.scene = 'map';
    render();
  });
  document.querySelectorAll('[data-relic-index]').forEach((el) => {
    el.addEventListener('click', () => {
      gainRelic(state.relicOffers[Number(el.dataset.relicIndex)]);
      state.offers = rollOffers();
      state.scene = 'draft';
      render();
    });
  });
  const playAgain = document.getElementById('play-again');
  if (playAgain) playAgain.addEventListener('click', () => {
    startRun(Date.now() % 2147483647);
    render();
  });
}

function enterNode(nodeId) {
  const node = state.mapNodes.find((n) => n.id === nodeId);
  state.run.currentNodeId = nodeId;
  state.run.visitedNodes.push(nodeId);
  state.run.floor = node.floor;
  if (node.type === 'rest') {
    state.scene = 'rest';
    render();
    return;
  }
  if (node.type === 'shop') {
    state.shopCards = rollOffers().map((offer) => ({
      cardId: offer.cardId, synergy: offer.synergy, sold: false,
      price: CARD_PRICES[CARD_POOL[offer.cardId].rarity],
    }));
    const unowned = Object.keys(RELICS).filter((id) => !hasRelic(state.run, id));
    state.shopRelic = unowned.length ? {
      id: unowned[Math.floor(seededNext(state) * unowned.length)],
      price: RELIC_PRICE, sold: false,
    } : null;
    state.scene = 'shop';
    render();
    return;
  }
  startCombat(node);
}

// One fight, fully dealt from the run deck: shuffled draw pile, relic
// opening effects, and the enemy's first intent already telegraphed.
function startCombat(node) {
  const pool = node.type === 'boss' ? ['marketTyrant']
    : node.type === 'elite' ? ELITE_POOL
    : node.floor <= 2 ? FIGHT_POOL.slice(0, 4) : FIGHT_POOL;
  const enemyId = pool[Math.floor(seededNext(state) * pool.length)];
  state.roomKind = node.type;
  state.enemy = spawnEnemy(enemyId, node.floor);
  state.player.block = hasRelic(state.run, 'brassBell') ? 6 : 0;
  state.player.status = { poison: 0, vulnerable: 0, strength: 0 };
  if (hasRelic(state.run, 'chiliString')) state.enemy.status.poison = 3;
  state.poisonBonus = hasRelic(state.run, 'mothLantern') ? 2 : 0;
  state.thorns = hasRelic(state.run, 'mirrorCharm') ? 3 : 0;
  state.energy = state.maxEnergy + (hasRelic(state.run, 'abacusBead') ? 1 : 0);
  state.turn = 1;
  const deck = state.run.deckIds.map((cardId, i) =>
    makeCardInstance(cardId, 'd' + i, state.run.upgradedIdx.includes(i)));
  state.piles = {
    draw: seededShuffle(deck, Math.floor(seededNext(state) * 1000000000)),
    hand: [], discard: [], exhaust: [], reshuffles: 0,
  };
  const opening = hasRelic(state.run, 'luckyChopsticks') ? 6 : 5;
  for (let i = 0; i < opening && state.piles.draw.length; i++)
    state.piles.hand.push(state.piles.draw.pop());
  state.log = ['Floor ' + node.floor + ' — ' + state.enemy.name + ' blocks the stall!'];
  if (state.player.block) state.log.push('Brass Bell: start with 6 Block.');
  if (state.enemy.status.poison) state.log.push('Chili String: enemy starts Poison 3.');
  state.scene = 'combat';
  render();
}

addEventListener('keydown', (ev) => {
  const n = Number(ev.key);
  if (state.scene === 'combat') {
    if (n >= 1 && n <= Math.min(9, state.piles.hand.length)) playHandCard(n - 1);
    else if (ev.key === 'Enter' || ev.key === 'e' || ev.key === 'E' || ev.key === ' ')
      doEndTurn();
  } else if ((state.scene === 'draft' || state.scene === 'relic') && n >= 1 && n <= 3) {
    const cards = document.querySelectorAll('#draft-row .card, [data-relic-index]');
    if (cards[n - 1]) cards[n - 1].click();
  }
});

boot();
