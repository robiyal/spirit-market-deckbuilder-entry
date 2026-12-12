// Run-level progress that persists between fights: floor, brass coins,
// relic charms, and the HP you carry into the next stall.
export const RELICS = {
  brassBell:  { id: 'brassBell',  name: 'Brass Bell',  icon: '🔔',
                text: 'Start each fight with 6 Block.' },
  jadeLedger: { id: 'jadeLedger', name: 'Jade Ledger', icon: '📒',
                text: 'Draft offers always include a Rare.' },
  mothLantern:{ id: 'mothLantern',name: 'Moth Lantern',icon: '🦋',
                text: 'Poison ticks deal +2 damage.' },
  coinPurse:  { id: 'coinPurse',  name: 'Coin Purse',  icon: '👛',
                text: 'Win 12 extra coins per fight.' },
  gingerTea:  { id: 'gingerTea',  name: 'Ginger Tea',  icon: '🍵',
                text: 'Heal 4 HP after every won fight.' },
  luckyChopsticks: { id: 'luckyChopsticks', name: 'Lucky Chopsticks', icon: '🥢',
                text: 'Draw 6 cards on the first turn of a fight.' },
  chiliString:{ id: 'chiliString',name: 'Chili String',icon: '🌶️',
                text: 'Enemies start each fight with 3 Poison.' },
  ironTeapot: { id: 'ironTeapot', name: 'Iron Teapot', icon: '🫖',
                text: '+10 Max HP and heal 10 when claimed.' },
  abacusBead: { id: 'abacusBead', name: 'Abacus Bead', icon: '🧮',
                text: '+1 Energy on the first turn of a fight.' },
  mirrorCharm:{ id: 'mirrorCharm',name: 'Mirror Charm',icon: '🪞',
                text: 'Attackers take 3 damage when they hit you.' },
};

export const RELIC_PRICE = 150;

export function hasRelic(run, relicId) {
  return run.relics.includes(relicId);
}

export function newRunState() {
  return {
    floor: 1, gold: 99, relics: ['brassBell'],
    player: { id: 'player', name: 'You, the Vendor', hp: 75, maxHp: 75, block: 0,
              status: { poison: 0, vulnerable: 0, strength: 0 } },
    deckIds: [], upgradedIdx: [], visitedNodes: [], currentNodeId: null,
    fightsWon: 0, cardsDrafted: 0,
  };
}

export function runChips(run, deckCount) {
  return [
    { label: 'FLOOR', value: run.floor + ' / 15' },
    { label: 'COINS', value: '🪙 ' + run.gold },
    { label: 'RELICS', value: run.relics.map((id) => RELICS[id].icon).join(' ') + ' ' + run.relics.length },
    { label: 'DECK', value: deckCount + ' cards' },
  ];
}
