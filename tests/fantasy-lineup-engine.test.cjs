const assert = require("node:assert/strict");
const test = require("node:test");
const { recommendLineup, validateLineup } = require("../fantasy-lineup-engine.js");

const rules = {
  budget: 110,
  maxPlayers: 11,
  formations: ["4-4-2"],
  multiPosition: false,
  maxPlayersPerClub: null,
  captainEnabled: false,
  strikerEnabled: false,
  captainMaxValue: null,
  strikerMaxValue: null,
  reservesEnabled: false
};

function player(id, position, marketValue = 10, score = 10, team = id, positions) {
  return { id, name: id, position, marketValue, score, team, positions };
}

function starters() {
  return [
    player("keeper", "POR"),
    ...Array.from({ length: 4 }, (_, index) => player(`defense${index}`, "DF")),
    ...Array.from({ length: 4 }, (_, index) => player(`midfield${index}`, "MC")),
    player("forward0", "DL"),
    player("forward1", "DL")
  ];
}

test("uses the complete cheaper lineup at the exact cap and rejects an impossible cap", () => {
  const base = starters();
  const pool = [player("expensive keeper", "PT", 110, 1000), ...base];
  const draft = recommendLineup(pool, rules);
  assert.deepEqual(draft.playerIds, base.map(({ id }) => id));
  assert.deepEqual(validateLineup(draft, pool, rules), { errors: [], totalValue: 110, playerCount: 11 });
  assert.equal(recommendLineup(pool, { ...rules, budget: 109 }), null);
  assert.equal(recommendLineup(pool, { ...rules, maxPlayers: 10 }), null);
});

test("finds the score-improving affordable combination between the cheapest and unrestricted elevens", () => {
  const pool = [...starters(), player("upgrade keeper", "PT", 16, 29),
    player("upgrade defender", "DF", 14, 23), player("upgrade forward", "DL", 17, 30)];
  const draft = recommendLineup(pool, { ...rules, budget: 120 });
  assert.ok(draft.playerIds.includes("upgrade keeper"));
  assert.ok(draft.playerIds.includes("upgrade defender"));
  assert.ok(!draft.playerIds.includes("upgrade forward"));
  assert.equal(validateLineup(draft, pool, { ...rules, budget: 120 }).totalValue, 120);
});

test("can move a shared player to the only eligible position and uses only allowed formations", () => {
  const pool = starters().filter(({ id }) => id !== "midfield3");
  pool.push(player("multi", "DF", 10, 25, "other", ["MC"]));
  assert.equal(recommendLineup(pool, rules), null);
  const multiRules = { ...rules, multiPosition: true, formations: ["4-4-2", "4-4-1"] };
  const draft = recommendLineup(pool, multiRules);
  assert.equal(draft.formationName, "4-4-2");
  assert.ok(draft.playerIds.slice(5, 9).includes("multi"));
  assert.ok(!(draft.playerIds.slice(1, 5).includes("multi")));
  assert.deepEqual(validateLineup(draft, pool, multiRules).errors, []);
  assert.match(validateLineup(draft, pool, rules).errors.join(), /no puede ocupar el puesto MC/);
});

test("respects club capacity across positions and recommends distinct roles within their caps", () => {
  const base = starters();
  base.find(({ id }) => id === "defense0").team = "Same club";
  base.find(({ id }) => id === "keeper").team = "Same club";
  base.find(({ id }) => id === "keeper").teamId = 12;
  base.find(({ id }) => id === "defense0").teamId = 0;
  const pool = [...base, player("other defender", "DF", 10, 1, "Another club"),
    player("role forward", "DL", 5, 60), player("role midfielder", "MC", 7, 45)];
  const clubRules = { ...rules, maxPlayersPerClub: 1, captainEnabled: true, strikerEnabled: true,
    captainMaxValue: 7, strikerMaxValue: 5 };
  const draft = recommendLineup(pool, clubRules);
  assert.ok(draft.playerIds.includes("other defender"));
  assert.equal(draft.captainId, "role midfielder");
  assert.equal(draft.strikerId, "role forward");
  assert.deepEqual(validateLineup(draft, pool, clubRules).errors, []);
  assert.match(validateLineup({ ...draft, captainId: "role forward" }, pool, clubRules).errors.join(), /deben ser jugadores distintos/);
  assert.match(validateLineup({ ...draft, strikerId: "keeper" }, pool, clubRules).errors.join(), /valor del ariete/);
});

test("scores only supplied signal bonuses and counts reserves against both limits", () => {
  const pool = [...starters(), player("reserve defender", "DF", 10, 1), player("reserve keeper", "PT", 10, 1)];
  const draft = recommendLineup(pool, rules, { "reserve defender": 20 });
  assert.ok(draft.playerIds.includes("reserve defender"));
  assert.equal(draft.captainId, null);
  assert.equal(draft.strikerId, null);
  assert.deepEqual(draft.substituteIds, {});

  const manual = { ...draft, substituteIds: { PT: "reserve keeper", MC: null } };
  const blocked = validateLineup(manual, pool, rules);
  assert.equal(blocked.playerCount, 12);
  assert.equal(blocked.totalValue, 120);
  assert.equal(blocked.errors.length, 3);
  assert.deepEqual(validateLineup(manual, pool, { ...rules, reservesEnabled: true, budget: 120, maxPlayers: 12 }).errors, []);
  assert.match(validateLineup({ ...draft, substituteIds: { PT: "keeper" } }, pool, rules).errors.join(), /aparece más de una vez/);
  assert.match(validateLineup({ ...draft, playerIds: [null, ...draft.playerIds.slice(1)] }, pool, rules).errors.join(), /Completa los once/);
});

test("uses the assigned position for role restrictions, including multiposition starters", () => {
  const pool = starters().filter(({ id }) => id !== "midfield3");
  pool.push(player("multi", "DF", 10, 100, "multi", ["MC"]));
  const roleRules = { ...rules, multiPosition: true, captainEnabled: true, captainPositions: ["MC"],
    strikerEnabled: true, strikerPositions: [] };
  const draft = recommendLineup(pool, roleRules);
  assert.equal(draft.captainId, "multi");
  assert.equal(draft.strikerId, null);
  assert.deepEqual(validateLineup(draft, pool, roleRules).errors, []);
  assert.match(validateLineup({ ...draft, captainId: "defense0", strikerId: "forward0" }, pool, roleRules).errors.join(),
    /puesto asignado no está permitido para el capitán.*puesto asignado no está permitido para el ariete/);
});

test("limits changes to the previous starters under club and budget constraints", () => {
  const base = starters();
  const pool = [...base, player("new defender", "DF", 5, 120), player("new forward", "DL", 5, 90),
    player("blocked keeper", "PT", 5, 1000)];
  pool.at(-1).selectable = false;
  const changeRules = { ...rules, budget: 106, maxPlayersPerClub: 1,
    previousPlayerIds: base.map(({ id }) => id), maxChanges: 1 };
  const draft = recommendLineup(pool, changeRules);
  assert.ok(draft.playerIds.includes("new defender"));
  assert.ok(!draft.playerIds.includes("new forward"));
  assert.deepEqual(validateLineup(draft, pool, changeRules).errors, []);
  assert.match(validateLineup({ ...draft, playerIds: ["blocked keeper", ...draft.playerIds.slice(1)] }, pool, changeRules).errors.join(),
    /no se puede seleccionar.*máximo de cambios/);
  assert.equal(recommendLineup(pool, { ...changeRules, maxChanges: 0 }), null);
  const noClubLimit = recommendLineup(pool, { ...changeRules, maxPlayersPerClub: null });
  assert.deepEqual(noClubLimit.playerIds, draft.playerIds);
});

test("includes a retained coach in price and roster limits", () => {
  const pool = starters();
  const coachRules = { ...rules, fixedPlayerCount: 1, fixedCost: 15, budget: 125, maxPlayers: 12 };
  const draft = recommendLineup(pool, coachRules);
  assert.deepEqual(validateLineup(draft, pool, coachRules), { errors: [], totalValue: 125, playerCount: 12 });
  assert.equal(recommendLineup(pool, { ...coachRules, maxPlayers: 11 }), null);
  assert.equal(recommendLineup(pool, { ...coachRules, budget: 124 }), null);
});

test("spends the 3-3-4 budget on sporting ties without buying a weaker player", () => {
  const million = 1000000;
  const base = [player("keeper", "PT", million),
    ...["DF", "MC", "DL"].flatMap((position) => Array.from({ length: position === "DL" ? 4 : 3 },
      (_, index) => player(`${position}${index}`, position, 2 * million)))];
  const pool = [...base, player("keeper upgrade", "PT", 30 * million), player("defense upgrade", "DF", 42 * million),
    player("midfield upgrade", "MC", 32 * million), player("weaker forward", "DL", 80 * million, 9.9)];
  const leagueRules = { ...rules, formations: ["3-3-4"], budget: 120 * million };
  const draft = recommendLineup(pool, leagueRules);
  assert.equal(validateLineup(draft, pool, leagueRules).totalValue, 120 * million);
  assert.ok(draft.playerIds.includes("keeper upgrade"));
  assert.ok(draft.playerIds.includes("defense upgrade"));
  assert.ok(draft.playerIds.includes("midfield upgrade"));
  assert.ok(!draft.playerIds.includes("weaker forward"));
  assert.deepEqual(draft.substituteIds, {});

  const sportFirst = recommendLineup(pool.slice(0, -1), leagueRules, { keeper: 0.1 });
  assert.ok(sportFirst.playerIds.includes("keeper"));
  assert.equal(validateLineup(sportFirst, pool, leagueRules).totalValue, 91 * million);
});

test("combines intermediate equal-score choices to use the budget ceiling", () => {
  const pool = [...starters(), player("keeper A", "PT", 40), player("keeper B", "PT", 33),
    player("forward A", "DL", 48), player("forward B", "DL", 44)];
  const leagueRules = { ...rules, budget: 167 };
  const draft = recommendLineup(pool, leagueRules);
  assert.ok(draft.playerIds.includes("keeper B"));
  assert.ok(draft.playerIds.includes("forward B"));
  assert.equal(validateLineup(draft, pool, leagueRules).totalValue, 167);
});

test("protects distinct role availability and sporting quality before filling the budget", () => {
  const base = starters();
  base.find(({ id }) => id === "keeper").score = 30;
  base.find(({ id }) => id === "forward0").score = 28;
  base.find(({ id }) => id === "forward1").score = 28;
  const pool = [...base, player("ineligible captain", "PT", 32, 30),
    player("ineligible striker", "DL", 35, 28), player("equivalent defender", "DF", 20)];
  const leagueRules = { ...rules, budget: 167, captainEnabled: true, captainPositions: ["PT"], captainMaxValue: 20,
    strikerEnabled: true, strikerPositions: ["DL"], strikerMaxValue: 20 };
  const draft = recommendLineup(pool, leagueRules);
  assert.equal(draft.captainId, "keeper");
  assert.ok(["forward0", "forward1"].includes(draft.strikerId));
  assert.ok(draft.playerIds.includes("equivalent defender"));
  assert.equal(validateLineup(draft, pool, leagueRules).totalValue, 145);
});

test("keeps high sporting score when a large catalog has many equal-score players above a tight cap", () => {
  let seed = 17819;
  function random(bound) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed >>> 4) % bound;
  }
  const positions = ["PT", "DF", "MC", "DL"];
  const pool = [60, 170, 170, 150].flatMap((size, positionIndex) => Array.from({ length: size }, (_, index) => {
    const position = positions[positionIndex];
    const alternate = positions[positionIndex === 3 ? 2 : positionIndex + 1];
    const eligible = positionIndex > 0 && random(4) === 0 ? [position, alternate] : [position];
    return {
      ...player(`${position}${index}`, position, 0, 50 + 10 * random(4), undefined, eligible),
      marketValue: 1000000 * (1 + random(11)), teamId: 1 + random(8), selectable: random(15) !== 0
    };
  }));
  for (const candidate of pool) candidate.score += random(80) / 10;
  const sportingBonuses = Object.fromEntries(pool.filter((_, index) => index % 17 === 0).map(({ id }) => [id, 12.5]));
  const leagueRules = { ...rules, budget: 21000000, multiPosition: true, maxPlayersPerClub: 3,
    formations: ["3-3-4", "4-4-2", "3-4-3", "4-3-3", "3-5-2", "4-5-1", "5-3-2"] };
  const draft = recommendLineup(pool, leagueRules, sportingBonuses);
  const selectedIds = new Set(draft.playerIds);
  const score = pool.filter(({ id }) => selectedIds.has(id))
    .reduce((total, { id, score }) => total + score + (sportingBonuses[id] || 0), 0);
  assert.ok(score >= 1009.4 - 1e-9, `Sporting score ${score} fell below the prior recommendation`);
  assert.deepEqual(validateLineup(draft, pool, leagueRules).errors, []);
});

test("spends up to the cap within a fixed sporting tolerance and leaves strict default intact", () => {
  const pool = [...starters(), player("more expensive defender", "DF", 14, 9.2),
    player("more expensive keeper", "PT", 16, 8.6), player("outside floor forward", "DL", 20, 7.7)];
  const leagueRules = { ...rules, budget: 120 };
  const strict = recommendLineup(pool, leagueRules);
  assert.equal(validateLineup(strict, pool, leagueRules).totalValue, 110);
  const tolerant = recommendLineup(pool, { ...leagueRules, sportingToleranceRatio: 0.02 });
  assert.equal(validateLineup(tolerant, pool, leagueRules).totalValue, 120);
  assert.ok(tolerant.playerIds.includes("more expensive defender"));
  assert.ok(tolerant.playerIds.includes("more expensive keeper"));
  assert.ok(!tolerant.playerIds.includes("outside floor forward"));
});

test("does not recalculate the floor after taking a more expensive option", () => {
  const pool = [...starters(), player("close keeper", "PT", 16, 8.5), player("close defender", "DF", 15, 8.6),
    player("below floor keeper", "PT", 20, 7.7)];
  const leagueRules = { ...rules, budget: 121, sportingToleranceRatio: 0.02 };
  const draft = recommendLineup(pool, leagueRules);
  assert.equal(validateLineup(draft, pool, leagueRules).totalValue, 116);
  assert.ok(draft.playerIds.includes("close keeper"));
  assert.ok(!draft.playerIds.includes("close defender"));
  assert.ok(!draft.playerIds.includes("below floor keeper"));
});

test("respects a starter-per-club restriction, fixed coach cost and available roles in spend mode", () => {
  const pool = [...starters(), player("unavailable captain", "PT", 25, 10),
    player("same club defender", "DF", 20, 10, "keeper"), player("available upgrade", "DF", 16, 9)];
  const leagueRules = { ...rules, budget: 120, maxPlayers: 12, maxPlayersPerClub: 1, fixedCost: 4, fixedPlayerCount: 1,
    captainEnabled: true, captainPositions: ["PT"], captainMaxValue: 20, sportingToleranceRatio: 0.02 };
  const draft = recommendLineup(pool, leagueRules);
  assert.equal(draft.captainId, "keeper");
  assert.ok(draft.playerIds.includes("available upgrade"));
  assert.ok(!draft.playerIds.includes("same club defender"));
  assert.deepEqual(validateLineup(draft, pool, leagueRules), { errors: [], totalValue: 120, playerCount: 12 });
});
