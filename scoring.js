// Kniffel-Wertungslogik – im Browser (window.Kniffel) und in Node (module.exports) nutzbar.
// Zwei Varianten: klassisches Kniffel mit 5 Würfeln und Maxi-Kniffel mit 6 Würfeln.
(function (root) {
  const UPPER = [
    { id: 'ones', name: 'Einser', face: 1 },
    { id: 'twos', name: 'Zweier', face: 2 },
    { id: 'threes', name: 'Dreier', face: 3 },
    { id: 'fours', name: 'Vierer', face: 4 },
    { id: 'fives', name: 'Fünfer', face: 5 },
    { id: 'sixes', name: 'Sechser', face: 6 },
  ];

  function counts(dice) {
    const c = [0, 0, 0, 0, 0, 0, 0];
    for (const d of dice) c[d]++;
    return c;
  }

  const sum = (dice) => dice.reduce((a, b) => a + b, 0);

  function hasRun(c, length) {
    let run = 0;
    for (let face = 1; face <= 6; face++) {
      run = c[face] > 0 ? run + 1 : 0;
      if (run >= length) return true;
    }
    return false;
  }

  // Wie viele verschiedene Augenzahlen kommen mindestens n-mal vor?
  const facesWith = (c, n) => c.filter((x) => x >= n).length;

  // Mindestens a gleiche und zusätzlich b gleiche einer anderen Augenzahl.
  function hasCombo(c, a, b) {
    for (let x = 1; x <= 6; x++) {
      if (c[x] < a) continue;
      for (let y = 1; y <= 6; y++) if (y !== x && c[y] >= b) return true;
    }
    return false;
  }

  // Ein Unten-Feld: test(counts, dice) entscheidet, ob es zählt; fixed = feste Punkte, sonst Augensumme.
  const kind = (n) => (c) => Math.max(...c) >= n;

  const VARIANTS = {
    classic: {
      id: 'classic',
      title: 'Kniffel',
      diceCount: 5,
      bonusThreshold: 63,
      bonus: 35,
      lower: [
        { id: 'threeKind', name: 'Dreierpasch', hint: 'Alle Augen', test: kind(3) },
        { id: 'fourKind', name: 'Viererpasch', hint: 'Alle Augen', test: kind(4) },
        { id: 'fullHouse', name: 'Full House', fixed: 25, test: (c) => c.includes(3) && c.includes(2) },
        { id: 'smallStraight', name: 'Kleine Straße', fixed: 30, test: (c) => hasRun(c, 4) },
        { id: 'largeStraight', name: 'Große Straße', fixed: 40, test: (c) => hasRun(c, 5) },
        { id: 'kniffel', name: 'Kniffel', fixed: 50, test: kind(5) },
        { id: 'chance', name: 'Chance', hint: 'Alle Augen', test: () => true },
      ],
      rules: [
        'Dreier-/Viererpasch und Chance zählen die Summe aller Augen.',
        'Full House (3 + 2 gleiche) 25, Kleine Straße (4 in Folge) 30, Große Straße (5 in Folge) 40, Kniffel (5 gleiche) 50.',
      ],
    },
    maxi: {
      id: 'maxi',
      title: 'Maxi-Kniffel',
      diceCount: 6,
      bonusThreshold: 84,
      bonus: 50,
      lower: [
        { id: 'threeKind', name: 'Dreierpasch', hint: 'Alle Augen', test: kind(3) },
        { id: 'fourKind', name: 'Viererpasch', hint: 'Alle Augen', test: kind(4) },
        { id: 'fiveKind', name: 'Fünferpasch', hint: 'Alle Augen', test: kind(5) },
        { id: 'fullHouse', name: 'Full House', fixed: 20, test: (c) => hasCombo(c, 3, 2) },
        { id: 'threePairs', name: 'Drei Paare', fixed: 30, test: (c) => facesWith(c, 2) === 3 },
        { id: 'tower', name: 'Turm', fixed: 35, test: (c) => hasCombo(c, 4, 2) },
        { id: 'twoTriples', name: 'Zwei Drillinge', fixed: 40, test: (c) => facesWith(c, 3) === 2 },
        { id: 'smallStraight', name: 'Kleine Straße', fixed: 30, test: (c) => hasRun(c, 5) },
        { id: 'largeStraight', name: 'Große Straße', fixed: 50, test: (c) => hasRun(c, 6) },
        { id: 'kniffel', name: 'Kniffel', fixed: 100, test: kind(6) },
        { id: 'chance', name: 'Chance', hint: 'Alle Augen', test: () => true },
      ],
      rules: [
        'Dreier-, Vierer-, Fünferpasch und Chance zählen die Summe aller Augen.',
        'Full House (3 + 2 gleiche) 20, Drei Paare (3 verschiedene Paare) 30, Turm (4 + 2 gleiche) 35, Zwei Drillinge 40.',
        'Kleine Straße (5 in Folge) 30, Große Straße (1 bis 6) 50, Kniffel (6 gleiche) 100.',
      ],
    },
  };

  function createRules(v) {
    const lower = v.lower.map((l) => ({ ...l, hint: l.hint ?? `${l.fixed} Punkte` }));
    const byId = new Map(lower.map((l) => [l.id, l]));

    function score(categoryId, dice) {
      const c = counts(dice);
      const upper = UPPER.find((u) => u.id === categoryId);
      if (upper) return c[upper.face] * upper.face;
      const cat = byId.get(categoryId);
      if (!cat) throw new Error('Unbekannte Kategorie: ' + categoryId);
      if (!cat.test(c, dice)) return 0;
      return cat.fixed ?? sum(dice);
    }

    function totals(sheet) {
      const upperSum = UPPER.reduce((a, u) => a + (sheet[u.id] ?? 0), 0);
      const bonus = upperSum >= v.bonusThreshold ? v.bonus : 0;
      const upperTotal = upperSum + bonus;
      const lowerTotal = lower.reduce((a, l) => a + (sheet[l.id] ?? 0), 0);
      return { upperSum, bonus, upperTotal, lowerTotal, total: upperTotal + lowerTotal };
    }

    return {
      id: v.id,
      title: v.title,
      diceCount: v.diceCount,
      UPPER,
      LOWER: lower,
      CATEGORIES: [...UPPER, ...lower],
      UPPER_BONUS_THRESHOLD: v.bonusThreshold,
      UPPER_BONUS: v.bonus,
      rules: v.rules,
      score,
      totals,
    };
  }

  const variants = Object.fromEntries(Object.entries(VARIANTS).map(([id, v]) => [id, createRules(v)]));

  // Die Felder der obersten Ebene beschreiben das klassische Kniffel.
  const api = { ...variants.classic, variants };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Kniffel = api;
})(this);
