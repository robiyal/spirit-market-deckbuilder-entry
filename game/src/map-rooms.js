// The night market is a 15-floor branching map: fights, elites, rests and
// shops on the way up, one boss stall at the top. Paths already walked stay
// lit amber so the run so far reads at a glance.
export const ROOM_TYPES = {
  fight: { label: 'FIGHT', icon: '⚔️' },
  elite: { label: 'ELITE', icon: '💀' },
  rest:  { label: 'REST',  icon: '🍵' },
  shop:  { label: 'SHOP',  icon: '🏮' },
  boss:  { label: 'BOSS',  icon: '👑' },
};

export const MAP_FLOORS = 15;

// Hand-laid lanes so every floor offers a real fork and no path dead-ends.
const LAYOUT = [
  ['fight'],
  ['fight', 'fight'],
  ['fight', 'shop', 'fight'],
  ['elite', 'fight', 'rest'],
  ['fight', 'fight', 'elite'],
  ['shop', 'fight', 'fight'],
  ['fight', 'elite', 'rest'],
  ['fight', 'fight', 'shop'],
  ['elite', 'rest', 'fight'],
  ['fight', 'shop', 'elite'],
  ['rest', 'fight', 'fight'],
  ['elite', 'fight', 'shop'],
  ['fight', 'rest', 'elite'],
  ['rest', 'shop'],
  ['boss'],
];

export function buildMarketMap() {
  const nodes = [];
  LAYOUT.forEach((rooms, floorIdx) => {
    rooms.forEach((type, lane) => {
      nodes.push({ id: 'f' + (floorIdx + 1) + '-' + lane, floor: floorIdx + 1,
                   lane, lanes: rooms.length, type, links: [] });
    });
  });
  for (const node of nodes) {
    if (node.floor >= MAP_FLOORS) continue;
    const next = nodes.filter((n) => n.floor === node.floor + 1);
    const x = node.lanes === 1 ? 0.5 : node.lane / (node.lanes - 1);
    for (const target of next) {
      const tx = target.lanes === 1 ? 0.5 : target.lane / (target.lanes - 1);
      if (Math.abs(tx - x) <= 0.51) node.links.push(target.id);
    }
    if (node.links.length === 0) node.links.push(next[0].id);
  }
  return nodes;
}

// Floors march left to right; the three lanes fork up, middle, down.
export function nodePosition(node, width, height) {
  const x = 52 + ((node.floor - 1) / (MAP_FLOORS - 1)) * (width - 118);
  const yFrac = node.lanes === 1 ? 0.5 : 0.2 + 0.6 * (node.lane / (node.lanes - 1));
  return { x, y: yFrac * (height - 44) };
}

export function roomCounts(nodes) {
  const counts = { fight: 0, elite: 0, rest: 0, shop: 0, boss: 0 };
  for (const node of nodes) counts[node.type] += 1;
  return counts;
}
