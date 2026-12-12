// Status math: Poison ticks and decays, Vulnerable multiplies damage taken,
// Strength adds to every attack hit. Card faces show the live numbers.
export function emptyStatuses() {
  return { poison: 0, vulnerable: 0, strength: 0 };
}

export function attackDamage(base, attacker, defender) {
  let dmg = base + attacker.status.strength;
  if (defender.status.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function damageFormula(base, attacker, defender) {
  const parts = [String(base)];
  if (attacker.status.strength > 0) parts.push('+' + attacker.status.strength + ' Str');
  let text = parts.join(' ');
  if (defender.status.vulnerable > 0) text += ' x1.5 Vuln';
  return text;
}

// Live values printed on a card face right now. A card upgraded at a rest
// stall hits harder on every number it carries; the face shows the result.
export function cardValues(card, player, enemy, upgraded) {
  const v = { ...card };
  if (upgraded) {
    if (v.damage !== undefined) v.damage += 3;
    if (v.damageFromBlock !== undefined) v.damageFromBlock += 4;
    if (v.block !== undefined) v.block += 4;
    if (v.poison !== undefined) v.poison += 3;
    if (v.vulnerable !== undefined) v.vulnerable += 1;
    if (v.strength !== undefined) v.strength += 1;
    if (v.heal !== undefined) v.heal += 3;
    if (v.draw !== undefined) v.draw += 1;
  }
  if (card.damageFromBlock !== undefined) {
    v.damage = attackDamage(player.block + card.damageFromBlock, player, enemy);
    v.formula = 'Block ' + player.block + ' + ' + card.damageFromBlock +
      (player.status.strength ? ' + ' + player.status.strength + ' Str' : '') +
      (enemy.status.vulnerable > 0 ? ' x1.5 Vuln' : '');
  } else if (card.damage !== undefined) {
    v.formula = damageFormula(v.damage, player, enemy);
    v.damage = attackDamage(v.damage, player, enemy);
  }
  return v;
}

export function applyDamage(target, amount, events, label) {
  let left = amount;
  const blocked = Math.min(target.block, left);
  target.block -= blocked;
  left -= blocked;
  target.hp = Math.max(0, target.hp - left);
  if (events) events.push({ kind: 'damage', who: target.id, amount, hpLost: left,
                             blocked, label: label || '' });
  return left;
}

// Poison resolves at the start of the poisoned side's turn, then drops by 1.
// The Moth Lantern relic adds its bonus to every enemy tick.
export function tickPoison(fighter, events, bonus) {
  if (fighter.status.poison <= 0 || fighter.hp <= 0) return;
  const amount = fighter.status.poison + (bonus || 0);
  fighter.hp = Math.max(0, fighter.hp - amount);
  fighter.status.poison -= 1;
  if (events) events.push({ kind: 'poisonTick', who: fighter.id, amount,
    text: fighter.name + ' takes ' + amount + ' Poison damage.' });
}

export function decayVulnerable(fighter) {
  if (fighter.status.vulnerable > 0) fighter.status.vulnerable -= 1;
}

export function statusPills(fighter) {
  const pills = [];
  if (fighter.block > 0) pills.push({ cls: 'block', text: '🛡 BLOCK ' + fighter.block });
  if (fighter.status.poison > 0) pills.push({ cls: 'poison', text: '☠ POISON ' + fighter.status.poison });
  if (fighter.status.vulnerable > 0) pills.push({ cls: 'vulnerable', text: '💜 VULNERABLE ' + fighter.status.vulnerable });
  if (fighter.status.strength > 0) pills.push({ cls: 'strength', text: '💪 STRENGTH ' + fighter.status.strength });
  return pills;
}
