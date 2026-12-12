// All art is drawn in code: SVG spirits, lantern strings, market stalls.
// The renderer turns game state into big, glance-readable DOM.
import { CARD_POOL } from './cards-deck.js';
import { cardValues, statusPills } from './status-effects.js';
import { currentIntent, intentBadgeClass, intentLabel } from './combat-intents.js';
import { ROOM_TYPES, nodePosition, roomCounts } from './map-rooms.js';
import { RELICS, runChips } from './relics-run-progress.js';

export function renderSkyAndStalls() {
  let stars = '';
  let seed = 4242;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 90; i++) {
    stars += `<circle cx="${(rnd() * 1280).toFixed(0)}" cy="${(rnd() * 330).toFixed(0)}"
      r="${(1 + rnd() * 1.8).toFixed(1)}" fill="#cfd6ff" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  let lanterns = '';
  for (let row = 0; row < 2; row++) {
    const yBase = 96 + row * 74;
    for (let i = 0; i < 9; i++) {
      const x = 70 + i * 145 + (row ? 60 : 0);
      const y = yBase + Math.sin(i * 1.3 + row) * 14;
      const hue = ['#ffb340', '#ff7a59', '#7ef0d4', '#ffd76a'][(i + row) % 4];
      lanterns += `<line x1="${x}" y1="${y - 42}" x2="${x}" y2="${y - 16}" stroke="#0c0626" stroke-width="3"/>
        <ellipse cx="${x}" cy="${y}" rx="17" ry="21" fill="${hue}" opacity="0.92"/>
        <ellipse cx="${x}" cy="${y}" rx="8" ry="15" fill="#fff3d6" opacity="0.85"/>`;
    }
  }
  document.getElementById('sky').innerHTML =
    `<svg width="1280" height="720" viewBox="0 0 1280 720">${stars}
       <circle cx="1130" cy="104" r="52" fill="#ffeeb8"/>
       <circle cx="1106" cy="88" r="46" fill="#1d1450" opacity="0.88"/>
       ${lanterns}</svg>`;
  let stalls = '';
  for (let i = 0; i < 5; i++) {
    const x = i * 268 - 30;
    const roof = ['#7a1f3d', '#14555e', '#5b2a86', '#8a4a00', '#1c4a7d'][i];
    stalls += `<g>
      <rect x="${x + 18}" y="150" width="212" height="150" fill="#160e3d"/>
      <polygon points="${x},150 ${x + 124},96 ${x + 248},150" fill="${roof}"/>
      <rect x="${x + 44}" y="196" width="160" height="66" fill="#ffb340" opacity="0.20"/>
      <circle cx="${x + 76}" cy="222" r="13" fill="#ffd76a" opacity="0.9"/>
      <circle cx="${x + 124}" cy="214" r="16" fill="#ff9d2e" opacity="0.9"/>
      <circle cx="${x + 172}" cy="224" r="12" fill="#7ef0d4" opacity="0.9"/>
    </g>`;
  }
  document.getElementById('stalls').innerHTML =
    `<svg width="1280" height="300" viewBox="0 0 1280 300">${stalls}
       <rect x="0" y="292" width="1280" height="8" fill="#0c0626"/></svg>`;
}

export function spiritArt(kind) {
  if (kind === 'vendor') return `<svg viewBox="0 0 250 250" class="spirit-art">
    <ellipse cx="125" cy="228" rx="82" ry="16" fill="#000" opacity="0.4"/>
    <path d="M62 226 Q52 120 92 74 Q125 40 158 74 Q198 120 188 226 Q156 204 125 226 Q94 204 62 226Z"
      fill="#0f8a7a" stroke="#063f38" stroke-width="5"/>
    <circle cx="125" cy="102" r="40" fill="#eafff8"/>
    <circle cx="110" cy="98" r="6" fill="#123"/><circle cx="140" cy="98" r="6" fill="#123"/>
    <path d="M110 120 Q125 132 140 120" stroke="#123" stroke-width="5" fill="none" stroke-linecap="round"/>
    <polygon points="72,74 125,26 178,74" fill="#ffb340" stroke="#7a3c00" stroke-width="5"/>
    <line x1="176" y1="140" x2="212" y2="104" stroke="#eafff8" stroke-width="11" stroke-linecap="round"/>
    <line x1="212" y1="104" x2="212" y2="128" stroke="#7a3c00" stroke-width="4"/>
    <ellipse cx="212" cy="152" rx="24" ry="29" fill="#ffb340" stroke="#7a3c00" stroke-width="4"/>
    <ellipse cx="212" cy="152" rx="11" ry="19" fill="#fff3d6"/>
    <rect x="88" y="150" width="74" height="44" rx="8" fill="#5b2a86" stroke="#2a1454" stroke-width="4"/>
    <circle cx="108" cy="172" r="9" fill="#ffd76a"/><circle cx="132" cy="172" r="9" fill="#7ef0d4"/>
    <circle cx="152" cy="172" r="9" fill="#ff7a59"/></svg>`;
  if (kind === 'golem') return `<svg viewBox="0 0 250 250" class="spirit-art">
    <ellipse cx="125" cy="230" rx="90" ry="15" fill="#000" opacity="0.4"/>
    <rect x="52" y="86" width="146" height="128" rx="26" fill="#c98a1b" stroke="#6b4200" stroke-width="6"/>
    <circle cx="125" cy="62" r="42" fill="#e8b23a" stroke="#6b4200" stroke-width="6"/>
    <circle cx="109" cy="58" r="7" fill="#3a1e00"/><circle cx="141" cy="58" r="7" fill="#3a1e00"/>
    <rect x="102" y="80" width="46" height="9" rx="4" fill="#3a1e00"/>
    <circle cx="88" cy="140" r="20" fill="#ffd76a" stroke="#6b4200" stroke-width="4"/>
    <circle cx="162" cy="140" r="20" fill="#ffd76a" stroke="#6b4200" stroke-width="4"/>
    <circle cx="125" cy="182" r="24" fill="#ffe9a3" stroke="#6b4200" stroke-width="4"/>
    <text x="125" y="192" font-size="30" font-weight="900" text-anchor="middle" fill="#6b4200">¢</text></svg>`;
  if (kind === 'moth') return `<svg viewBox="0 0 250 250" class="spirit-art">
    <ellipse cx="125" cy="228" rx="80" ry="15" fill="#000" opacity="0.4"/>
    <ellipse cx="62" cy="104" rx="58" ry="88" fill="#7a2ea0" opacity="0.9" transform="rotate(-24 62 104)"/>
    <ellipse cx="188" cy="104" rx="58" ry="88" fill="#9333b8" opacity="0.9" transform="rotate(24 188 104)"/>
    <circle cx="66" cy="96" r="17" fill="#ffd76a"/><circle cx="184" cy="96" r="17" fill="#ffd76a"/>
    <path d="M96 224 Q88 130 125 84 Q162 130 154 224 Q125 204 96 224Z" fill="#e8dcff"
      stroke="#4a1e6e" stroke-width="5"/>
    <circle cx="125" cy="92" r="32" fill="#fff6ff"/>
    <circle cx="113" cy="88" r="5" fill="#2a1454"/><circle cx="137" cy="88" r="5" fill="#2a1454"/>
    <path d="M108 66 Q92 38 70 30 M142 66 Q158 38 180 30" stroke="#ffd76a" stroke-width="6"
      fill="none" stroke-linecap="round"/></svg>`;
  if (kind === 'tyrant') return `<svg viewBox="0 0 250 250" class="spirit-art">
    <ellipse cx="125" cy="230" rx="92" ry="15" fill="#000" opacity="0.45"/>
    <path d="M40 228 Q30 110 84 66 Q125 36 166 66 Q220 110 210 228 Q168 202 125 228 Q82 202 40 228Z"
      fill="#8f1020" stroke="#4a000c" stroke-width="6"/>
    <circle cx="125" cy="104" r="44" fill="#ffe3d6"/>
    <circle cx="108" cy="98" r="7" fill="#8f1020"/><circle cx="142" cy="98" r="7" fill="#8f1020"/>
    <path d="M104 128 Q125 116 146 128" stroke="#4a000c" stroke-width="6" fill="none" stroke-linecap="round"/>
    <polygon points="82,62 96,22 116,52 125,14 134,52 154,22 168,62" fill="#ffd76a"
      stroke="#7a3c00" stroke-width="4"/>
    <circle cx="84" cy="178" r="17" fill="#ffd76a"/><circle cx="166" cy="178" r="17" fill="#ffd76a"/>
    <circle cx="125" cy="196" r="20" fill="#ffe9a3"/></svg>`;
  if (kind === 'imp' || kind === 'ghost' || kind === 'thief' ||
      kind === 'serpent' || kind === 'sentinel') {
    const palettes = {
      imp: ['#c2570b', '#5e2400', '#ffe3c2'], ghost: ['#d8d2f2', '#6a5aa8', '#ffffff'],
      thief: ['#14555e', '#06282e', '#d9fff4'], serpent: ['#1f7a3d', '#0a3d1c', '#e6ffd9'],
      sentinel: ['#0f8a6a', '#06402f', '#eafff8'],
    };
    const [body, dark, face] = palettes[kind];
    const crown = kind === 'sentinel'
      ? '<polygon points="86,58 104,20 125,48 146,20 164,58" fill="#ffd76a" stroke="#7a3c00" stroke-width="4"/>'
      : kind === 'imp'
        ? '<polygon points="84,66 70,26 108,50" fill="' + dark + '"/><polygon points="166,66 180,26 142,50" fill="' + dark + '"/>'
        : kind === 'thief'
          ? '<rect x="76" y="52" width="98" height="26" rx="12" fill="' + dark + '"/>'
          : '';
    const tail = kind === 'serpent'
      ? '<path d="M52 222 Q125 186 198 222 Q160 244 125 228 Q90 244 52 222Z" fill="' + dark + '"/>'
      : '';
    return `<svg viewBox="0 0 250 250" class="spirit-art">
      <ellipse cx="125" cy="228" rx="84" ry="16" fill="#000" opacity="0.4"/>
      <path d="M58 226 Q44 116 88 70 Q125 34 162 70 Q206 116 192 226 Q158 200 125 226 Q92 200 58 226Z"
        fill="${body}" stroke="${dark}" stroke-width="5"/>${tail}${crown}
      <circle cx="125" cy="102" r="40" fill="${face}"/>
      <circle cx="110" cy="96" r="6" fill="${dark}"/><circle cx="140" cy="96" r="6" fill="${dark}"/>
      <path d="M106 124 Q125 112 144 124" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="96" cy="176" r="14" fill="#ffd76a" opacity="0.9"/>
      <circle cx="154" cy="176" r="14" fill="#7ef0d4" opacity="0.9"/>
      <circle cx="125" cy="198" r="15" fill="#ff7a59" opacity="0.9"/></svg>`;
  }
  return `<svg viewBox="0 0 250 250" class="spirit-art">
    <ellipse cx="125" cy="228" rx="84" ry="16" fill="#000" opacity="0.4"/>
    <path d="M58 226 Q44 116 88 70 Q125 34 162 70 Q206 116 192 226 Q158 200 125 226 Q92 200 58 226Z"
      fill="#3b2a8f" stroke="#160e3d" stroke-width="5"/>
    <circle cx="125" cy="100" r="42" fill="#d9d2ff"/>
    <circle cx="109" cy="94" r="7" fill="#160e3d"/><circle cx="141" cy="94" r="7" fill="#160e3d"/>
    <path d="M104 124 Q125 110 146 124" stroke="#160e3d" stroke-width="6" fill="none" stroke-linecap="round"/>
    <polygon points="78,66 172,66 158,40 92,40" fill="#160e3d"/>
    <rect x="66" y="148" width="118" height="58" rx="9" fill="#7a3c00" stroke="#3a1e00" stroke-width="4"/>
    <line x1="82" y1="162" x2="168" y2="162" stroke="#ffd76a" stroke-width="4"/>
    <line x1="82" y1="180" x2="168" y2="180" stroke="#ffd76a" stroke-width="4"/>
    <circle cx="98" cy="162" r="8" fill="#ffe9a3"/><circle cx="126" cy="162" r="8" fill="#ff7a59"/>
    <circle cx="150" cy="180" r="8" fill="#7ef0d4"/><circle cx="106" cy="180" r="8" fill="#ffe9a3"/>
    <path d="M62 150 Q34 176 44 204 M188 150 Q216 176 206 204" stroke="#d9d2ff"
      stroke-width="12" fill="none" stroke-linecap="round"/></svg>`;
}

export function renderTopBar(run, deckCount) {
  const chips = runChips(run, deckCount).map((c) =>
    `<div class="chip"><span class="chip-label">${c.label}</span><b>${c.value}</b></div>`).join('');
  document.getElementById('topbar').innerHTML =
    `<div class="game-title">SPIRIT MARKET<small>DECK OF THE NIGHT MARKET</small></div>
     <div class="run-chip">${chips}</div>`;
}

function fighterHtml(fighter, artKind, extraTop) {
  const pct = Math.max(0, Math.round(100 * fighter.hp / fighter.maxHp));
  const pills = statusPills(fighter).map((p) =>
    `<span class="status-pill ${p.cls}">${p.text}</span>`).join('');
  return `${extraTop || ''}${spiritArt(artKind)}
    <div class="fighter-name">${fighter.name}</div>
    <div class="hp-bar"><div class="hp-fill ${fighter.id === 'player' ? 'player' : ''}"
      style="width:${pct}%"></div>
      <div class="hp-text">HP ${fighter.hp} / ${fighter.maxHp}</div></div>
    <div class="status-row">${pills}</div>`;
}

export function cardHtml(inst, state, opts) {
  const card = CARD_POOL[inst.cardId];
  const values = cardValues(card, state.player, state.enemy, inst.upgraded);
  const affordable = card.cost <= state.energy;
  const cls = ['card', 'rarity-' + card.rarity, opts && opts.big ? 'draft-card' : '',
               affordable ? 'playable' : 'unaffordable'].join(' ');
  const formula = values.formula && values.formula !== String(card.damage)
    ? `<span class="formula">(${values.formula})</span>` : '';
  const rarityTag = opts && opts.showRarity
    ? `<div class="rarity-tag ${card.rarity}">${card.rarity.toUpperCase()}</div>` : '';
  const synergy = opts && opts.synergy
    ? `<div class="synergy-line">${opts.synergy}</div>` : '';
  const price = opts && opts.price !== undefined
    ? `<div class="price-tag ${opts.sold ? 'sold' : ''}">${opts.sold ? 'SOLD' : '🪙 ' + opts.price}</div>` : '';
  return `<div class="${cls}" data-hand-index="${opts && opts.handIndex !== undefined ? opts.handIndex : ''}"
      data-draft-index="${opts && opts.draftIndex !== undefined ? opts.draftIndex : ''}"
      data-shop-index="${opts && opts.shopIndex !== undefined ? opts.shopIndex : ''}">
    <div class="cost-orb">${card.cost}</div>${rarityTag}
    <div class="card-icon">${card.icon}</div>
    <div class="card-name">${card.name}${inst.upgraded ? ' +' : ''}</div>
    <div class="card-type type-${card.type.toLowerCase()}">${card.type.toUpperCase()}${opts && opts.big ? ' · ' + card.rarity.toUpperCase() : ''}</div>
    <div class="card-text">${card.text(values)}${formula}</div>${synergy}${price}</div>`;
}

export function renderCombat(state) {
  const intent = currentIntent(state.enemy);
  const intentHtml = `<div class="${intentBadgeClass(intent)}">
      <small>ENEMY INTENT</small>⚔ ${intentLabel(state.enemy)}</div>`;
  const hand = state.piles.hand.map((inst, i) => cardHtml(inst, state, { handIndex: i })).join('');
  const log = state.log.slice(-3).map((line) =>
    `<div class="log-line">${line}</div>`).join('');
  document.getElementById('scene').innerHTML = `
    <div class="turn-label">FLOOR ${state.run.floor} · TURN ${state.turn} — CLICK A CARD!</div>
    <div id="combat-log">${log}</div>
    <div class="fighter" id="player-fighter">${fighterHtml(state.player, 'vendor')}</div>
    <div class="fighter" id="enemy-fighter">${fighterHtml(state.enemy, state.enemy.art, intentHtml)}</div>
    <div id="energy-orb"><div><div class="energy-num">${state.energy}/${state.maxEnergy}</div>
      <div class="energy-word">ENERGY</div></div></div>
    <div id="hand">${hand}</div>
    <div id="piles">
      <div class="pile-chip pile-draw"><b>${state.piles.draw.length}</b>DRAW PILE</div>
      <div class="pile-chip pile-discard"><b>${state.piles.discard.length}</b>DISCARD</div>
      <div class="pile-chip pile-exhaust"><b>${state.piles.exhaust.length}</b>EXHAUST</div>
    </div>
    <button id="end-turn">END<br>TURN ▶</button>`;
}

export function renderDraft(state, offers, goldWon) {
  const cards = offers.map((offer, i) => cardHtml(
    { uid: 'draft' + i, cardId: offer.cardId }, state,
    { big: true, showRarity: true, synergy: offer.synergy, draftIndex: i })).join('');
  document.getElementById('scene').innerHTML = `
    <div class="scene-heading">🏆 FLOOR ${state.run.floor} CLEARED — CHOOSE 1 OF 3</div>
    <div class="scene-sub">Won 🪙 ${goldWon} coins · your deck grows ${state.run.deckIds.length} → ${state.run.deckIds.length + 1} cards · rarer cards, stronger combos</div>
    <div id="draft-row">${cards}</div>
    <button id="skip-draft">SKIP +15 🪙</button>`;
}

export function renderMap(state) {
  const nodes = state.mapNodes;
  const width = 1220, height = 424;
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  let edges = '';
  for (const node of nodes) {
    const a = nodePosition(node, width, height);
    for (const linkId of node.links) {
      const b = nodePosition(byId[linkId], width, height);
      const walked = state.run.visitedNodes.includes(node.id) &&
                     state.run.visitedNodes.includes(linkId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${walked ? '#ffb340' : '#5a48b8'}" stroke-width="${walked ? 7 : 4}"
        stroke-dasharray="${walked ? '0' : '9 8'}" opacity="0.95"/>`;
    }
  }
  const current = byId[state.run.currentNodeId];
  const reachable = current ? current.links : [];
  let nodeHtml = '';
  for (const node of nodes) {
    const pos = nodePosition(node, width, height);
    const room = ROOM_TYPES[node.type];
    const cls = ['map-node', node.type,
      state.run.visitedNodes.includes(node.id) ? 'done' : '',
      node.id === state.run.currentNodeId ? 'current' : '',
      reachable.includes(node.id) ? 'reachable' : ''].join(' ');
    nodeHtml += `<div class="${cls}" data-node-id="${node.id}"
        style="left:${pos.x}px; top:${pos.y}px">
        <div class="node-disc">${room.icon}</div>
        <div class="node-label">${room.label}</div></div>`;
  }
  let axis = '';
  for (let f = 1; f <= 15; f++) {
    const x = nodePosition({ floor: f, lane: 0, lanes: 1 }, width, height).x;
    axis += `<div class="floor-axis" style="left:${x}px">F${f}</div>`;
  }
  const counts = roomCounts(nodes);
  document.getElementById('scene').innerHTML = `
    <div class="scene-heading">🗺 MARKET MAP — 15 FLOORS TO THE BOSS</div>
    <div class="scene-sub">Amber path = floors you cleared · glowing nodes = pick your next room</div>
    <div id="map-board"><svg id="map-svg" viewBox="0 0 ${width} ${height}">${edges}</svg>
      ${axis}${nodeHtml}</div>
    <div id="map-legend">
      <div class="legend-row">⚔️ FIGHT <b>x${counts.fight}</b> draft card</div>
      <div class="legend-row">💀 ELITE <b>x${counts.elite}</b> win relic</div>
      <div class="legend-row">🍵 REST <b>x${counts.rest}</b> heal / upgrade</div>
      <div class="legend-row">🏮 SHOP <b>x${counts.shop}</b> spend coins</div>
      <div class="legend-row">👑 BOSS <b>floor 15</b></div></div>`;
}

// Rest stall: heal 30% now, or sharpen one card forever. One choice only.
export function renderRest(state) {
  const heal = Math.round(state.player.maxHp * 0.3);
  const choices = state.run.deckIds.map((cardId, i) => {
    const upgraded = state.run.upgradedIdx.includes(i);
    return `<button class="upgrade-choice" data-upgrade-index="${i}" ${upgraded ? 'disabled' : ''}>
      ${CARD_POOL[cardId].icon} ${CARD_POOL[cardId].name}${upgraded ? ' +' : ' → +'}</button>`;
  }).join('');
  document.getElementById('scene').innerHTML = `
    <div class="scene-heading">🍵 REST STALL — FLOOR ${state.run.floor}</div>
    <div class="scene-sub">HP ${state.player.hp} / ${state.player.maxHp} · pick one, then back to the map</div>
    <div id="rest-row">
      <button id="rest-heal" class="big-choice">🍵 DRINK TEA<br><b>Heal ${heal} HP</b>
        <small>30% of max, right now</small></button>
      <div id="upgrade-box"><div class="upgrade-title">🔨 UPGRADE A CARD FOREVER</div>
        <div id="upgrade-list">${choices}</div></div>
    </div>`;
}

// Lantern shop: three cards and one relic on the shelf, prices in brass
// coins, and the door stays open if nothing tempts you.
export function renderShop(state) {
  const cards = state.shopCards.map((item, i) => cardHtml(
    { uid: 'shop' + i, cardId: item.cardId }, state,
    { big: true, showRarity: true, synergy: item.synergy, shopIndex: i,
      price: item.price, sold: item.sold })).join('');
  const relic = state.shopRelic ? RELICS[state.shopRelic.id] : null;
  const relicHtml = relic ? `<button id="shop-relic" class="relic-card"
      ${state.shopRelic.sold ? 'disabled' : ''}>
      <div class="relic-icon">${relic.icon}</div>
      <div class="relic-name">${relic.name}</div>
      <div class="relic-text">${relic.text}</div>
      <div class="price-tag ${state.shopRelic.sold ? 'sold' : ''}">
        ${state.shopRelic.sold ? 'SOLD' : '🪙 ' + state.shopRelic.price}</div></button>` : '';
  document.getElementById('scene').innerHTML = `
    <div class="scene-heading">🏮 LANTERN SHOP — FLOOR ${state.run.floor}</div>
    <div class="scene-sub">You carry 🪙 ${state.run.gold} coins · click to buy, or leave with them all</div>
    <div id="shop-row">${cards}${relicHtml}</div>
    <button id="leave-shop">LEAVE SHOP →</button>`;
}

// Elite spoils: one of three relic charms, each a numbered rule change.
export function renderRelicChoice(state) {
  const cards = state.relicOffers.map((relicId, i) => {
    const relic = RELICS[relicId];
    return `<button class="relic-card big" data-relic-index="${i}">
      <div class="relic-icon">${relic.icon}</div>
      <div class="relic-name">${relic.name}</div>
      <div class="relic-text">${relic.text}</div></button>`;
  }).join('');
  document.getElementById('scene').innerHTML = `
    <div class="scene-heading">💀 ELITE DOWN — CLAIM A RELIC</div>
    <div class="scene-sub">Won 🪙 ${state.goldWon} coins · one charm joins your ${state.run.relics.length} relics</div>
    <div id="relic-row">${cards}</div>`;
}

// Run summary, win or lose: the numbers that tell the story of the climb.
export function renderEndScreen(state, won) {
  const run = state.run;
  const relicIcons = run.relics.map((id) => RELICS[id].icon).join(' ');
  document.getElementById('scene').innerHTML = `
    <div class="scene-heading end-heading">${won
      ? '👑 MARKET TYRANT BARGAINED DOWN!' : '💀 THE MARKET KEEPS YOUR DECK'}</div>
    <div class="scene-sub">${won
      ? 'All 15 floors cleared — the night market is yours.'
      : 'Your run ends on floor ' + run.floor + ' of 15.'}</div>
    <div id="end-summary">
      <div class="summary-cell"><b>${run.floor} / 15</b><span>FLOOR REACHED</span></div>
      <div class="summary-cell"><b>${run.deckIds.length} cards</b><span>DECK SIZE</span></div>
      <div class="summary-cell"><b>🪙 ${run.gold}</b><span>COINS LEFT</span></div>
      <div class="summary-cell"><b>${run.relics.length} ${relicIcons}</b><span>RELICS</span></div>
      <div class="summary-cell"><b>${run.fightsWon}</b><span>FIGHTS WON</span></div>
      <div class="summary-cell"><b>${state.player.hp} / ${state.player.maxHp}</b><span>FINAL HP</span></div>
    </div>
    <button id="play-again">▶ PLAY AGAIN — NEW RUN</button>`;
}

export function showBanner(text) {
  const banner = document.getElementById('banner');
  banner.innerHTML = `<span class="banner-text">${text}</span>`;
  banner.classList.add('show');
  clearTimeout(showBanner.timer);
  showBanner.timer = setTimeout(() => banner.classList.remove('show'), 2400);
}

export function spawnFloater(text, cls, x, y) {
  const el = document.createElement('div');
  el.className = 'floater ' + cls;
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  document.getElementById('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1700);
}
