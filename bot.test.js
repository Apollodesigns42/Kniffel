const assert = require('node:assert/strict');
const test = require('node:test');
const { chooseHolds, chooseCategory } = require('./bot.js');

const LEVELS = ['easy', 'medium', 'hard'];

test('Bots behalten einen Kniffel und tragen ihn ein', () => {
  for (const level of LEVELS) {
    assert.equal(chooseHolds([4, 4, 4, 4, 4], {}, 2, level), null, level);
    assert.equal(chooseCategory([4, 4, 4, 4, 4], {}, level), 'kniffel', level);
  }
});

test('Bots wählen nur freie Felder', () => {
  const sheet = { kniffel: 50, fours: 16 };
  for (const level of LEVELS) {
    const cat = chooseCategory([4, 4, 4, 4, 4], sheet, level);
    assert.ok(!(cat in sheet), `${level} wählte belegtes Feld ${cat}`);
  }
});

test('Mittel und schwer nehmen eine Große Straße sofort', () => {
  for (const level of ['medium', 'hard']) {
    assert.equal(chooseHolds([2, 3, 4, 5, 6], {}, 2, level), null, level);
    assert.equal(chooseCategory([2, 3, 4, 5, 6], {}, level), 'largeStraight', level);
  }
});

test('Schwer hält den Vierling', () => {
  assert.deepEqual(chooseHolds([6, 2, 6, 6, 6], {}, 2, 'hard'), [true, false, true, true, true]);
});

test('Leichter Bot hält die häufigste Augenzahl', () => {
  assert.deepEqual(chooseHolds([3, 5, 3, 1, 5], {}, 1, 'easy'), [false, true, false, false, true]);
});

test('Eine einzelne 6 oder 5 wird nicht oben eingetragen, wenn man bei den Einsern streichen kann', () => {
  for (const level of LEVELS) {
    const cat = chooseCategory([2, 2, 3, 4, 6], {}, level);
    assert.ok(!['fives', 'sixes'].includes(cat), `${level} wählte ${cat}`);
  }
  for (const level of LEVELS) {
    const cat = chooseCategory([1, 2, 3, 3, 6], { ones: 2, chance: 20, threeKind: 18 }, level);
    assert.notEqual(cat, 'sixes', level);
  }
});

test('Bonus wird nicht verschenkt: lieber Kniffel streichen als zu wenige Fünfer eintragen', () => {
  // Oben fehlen genau 15 Punkte (drei Fünfer), unten sind noch Kniffel und Full House offen.
  const sheet = {
    ones: 3, twos: 6, threes: 9, fours: 12, sixes: 18,
    threeKind: 20, fourKind: 15, smallStraight: 30, largeStraight: 40, chance: 22,
  };
  for (const level of LEVELS) {
    assert.equal(chooseCategory([5, 5, 1, 2, 3], sheet, level), 'kniffel', level);
  }
});

test('Mit drei Fünfern wird der Bonus gesichert', () => {
  const sheet = { ones: 3, twos: 6, threes: 9, fours: 12, sixes: 18 };
  for (const level of LEVELS) {
    assert.equal(chooseCategory([5, 5, 5, 2, 3], sheet, level), 'fives', level);
  }
});

test('Maxi-Kniffel-Bots: halten 6 Würfel und tragen sinnvoll ein', () => {
  const rules = require('./scoring.js').variants.maxi;
  const bot = require('./bot.js').forRules(rules);
  for (const level of LEVELS) {
    assert.equal(bot.chooseHolds([3, 3, 3, 3, 3, 3], {}, 2, level), null, level);
    assert.equal(bot.chooseCategory([3, 3, 3, 3, 3, 3], {}, level), 'kniffel', level);
    const held = bot.chooseHolds([6, 6, 6, 6, 6, 2], {}, 2, level);
    assert.deepEqual(held, [true, true, true, true, true, false], level);
  }
  assert.equal(bot.chooseCategory([1, 2, 3, 4, 5, 6], {}), 'largeStraight');
  // Bonus nicht verschenken: oben fehlen genau vier Fünfer.
  const sheet = {
    ones: 4, twos: 8, threes: 12, fours: 16, sixes: 24,
    threeKind: 20, fourKind: 22, fiveKind: 25, fullHouse: 20, threePairs: 30,
    tower: 35, twoTriples: 40, smallStraight: 30, largeStraight: 50, chance: 25,
  };
  assert.equal(bot.chooseCategory([5, 5, 5, 1, 2, 3], sheet), 'kniffel');
});
