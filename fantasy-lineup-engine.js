(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FantasyLineupEngine = factory();
})(globalThis, function () {
  "use strict";

  const positions = ["PT", "DF", "MC", "DL"];

  function normalizePosition(position) {
    return position === "POR" ? "PT" : position;
  }

  function numberOr(value, fallback) {
    if (value == null || value === "" || typeof value === "boolean") return fallback;
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function normalizeRules(rules = {}) {
    const previousIds = new Set((Array.isArray(rules.previousPlayerIds) ? rules.previousPlayerIds : [])
      .filter((id) => id != null && id !== "").map(String));
    const maxChanges = Math.floor(numberOr(rules.maxChanges, Infinity));
    const minOverlap = previousIds.size ? Math.max(0, Math.max(previousIds.size, 11) - maxChanges) : 0;
    return {
      ...rules,
      previousIds,
      maxNew: 11 - minOverlap,
      budget: numberOr(rules.budget, Infinity),
      maxPlayers: numberOr(rules.maxPlayers, Infinity),
      fixedCost: Math.max(0, numberOr(rules.fixedCost, 0)),
      fixedPlayerCount: Math.max(0, Math.min(1, Math.floor(numberOr(rules.fixedPlayerCount, 0)))),
      maxPlayersPerClub: numberOr(rules.maxPlayersPerClub, Infinity),
      captainMaxValue: numberOr(rules.captainMaxValue, Infinity),
      strikerMaxValue: numberOr(rules.strikerMaxValue, Infinity)
    };
  }

  function normalizePlayers(players, rules, signals) {
    const catalog = Array.isArray(players) ? players : [];
    const clubIdsByName = new Map();
    function clubInfo(player) {
      const id = String(player?.teamId ?? "").trim();
      return { clubId: id === "0" ? "" : id, clubName: String(player?.team ?? "").trim().toLowerCase() };
    }
    for (const player of catalog) {
      const { clubId, clubName } = clubInfo(player);
      if (!clubId || !clubName) continue;
      if (!clubIdsByName.has(clubName)) clubIdsByName.set(clubName, clubId);
      else if (clubIdsByName.get(clubName) !== clubId) clubIdsByName.set(clubName, null);
    }
    const seen = new Set();
    const candidates = [];
    for (const player of catalog) {
      if (player?.id == null || String(player.id) === "") continue;
      const id = String(player.id);
      const primary = normalizePosition(player.position);
      const value = numberOr(player.marketValue, NaN);
      if (seen.has(id) || !positions.includes(primary) || !Number.isFinite(value) || value < 0) continue;
      const eligible = [primary];
      if (rules.multiPosition && Array.isArray(player.positions)) {
        eligible.push(...player.positions.map(normalizePosition).filter((position) => positions.includes(position)));
      }
      const signal = signals && Object.hasOwn(signals, id) ? signals[id] : 0;
      const { clubId, clubName } = clubInfo(player);
      const resolvedClubId = clubId || clubIdsByName.get(clubName);
      const club = resolvedClubId ? `id:${resolvedClubId}` : clubName ? `name:${clubName}` : `player:${id}`;
      seen.add(id);
      candidates.push({ id, name: player.name || id, eligible: [...new Set(eligible)], value, club,
        selectable: player.selectable !== false, previous: rules.previousIds.has(id),
        score: numberOr(player.score, 0) + numberOr(signal, 0) });
    }
    return candidates;
  }

  function formationSlots(formation, rules) {
    if (!Array.isArray(rules.formations) || !rules.formations.includes(formation)) return null;
    const match = /^(\d)-(\d)-(\d)$/.exec(formation);
    if (!match) return null;
    const counts = [1, ...match.slice(1).map(Number)];
    return counts.reduce((total, count) => total + count, 0) === 11 ? counts : null;
  }

  function validateLineup(draft, players, rawRules) {
    const rules = normalizeRules(rawRules);
    const candidates = new Map(normalizePlayers(players, rules).map((player) => [player.id, player]));
    const errors = [];
    const formation = formationSlots(draft?.formationName, rules);
    const slots = formation?.flatMap((count, index) => Array(count).fill(positions[index]));
    const starters = Array.isArray(draft?.playerIds) ? draft.playerIds : [];
    const starterIds = new Set();
    const starterPositions = new Map();
    const seen = new Set();
    const clubs = new Map();
    let totalValue = rules.fixedCost;

    if (!formation) errors.push("La formación seleccionada no está permitida.");
    if (starters.length !== 11 || starters.filter((id) => id != null && id !== "").length !== 11) {
      errors.push("Completa los once puestos de la formación.");
    }

    function checkPlayer(id, position) {
      const key = String(id);
      const player = candidates.get(key);
      if (seen.has(key)) {
        errors.push(`${player?.name || key} aparece más de una vez en la alineación.`);
        return;
      }
      seen.add(key);
      if (!player) {
        errors.push(`El jugador ${key} no está disponible en el catálogo.`);
        return;
      }
      if (!player.selectable) errors.push(`${player.name} no se puede seleccionar con las reglas de la liga.`);
      if (position && !player.eligible.includes(position)) errors.push(`${player.name} no puede ocupar el puesto ${position}.`);
      totalValue += player.value;
      clubs.set(player.club, (clubs.get(player.club) || 0) + 1);
    }

    starters.forEach((id, index) => {
      if (id == null || id === "") return;
      checkPlayer(id, slots?.[index]);
      if (candidates.has(String(id))) {
        starterIds.add(String(id));
        starterPositions.set(String(id), slots?.[index]);
      }
    });

    for (const [rawPosition, id] of Object.entries(draft?.substituteIds || {})) {
      if (id == null || id === "") continue;
      if (!rules.reservesEnabled) errors.push("Los suplentes están desactivados.");
      if (!positions.includes(rawPosition)) errors.push(`El puesto de suplente ${rawPosition} no existe.`);
      checkPlayer(id, rawPosition);
    }

    const playerCount = seen.size + rules.fixedPlayerCount;
    if (totalValue > rules.budget) errors.push("La alineación supera el presupuesto máximo.");
    if (playerCount > rules.maxPlayers) errors.push("La alineación supera el número máximo de jugadores.");
    if ([...clubs.values()].some((count) => count > rules.maxPlayersPerClub)) {
      errors.push("La alineación supera el máximo de jugadores de un mismo club.");
    }
    if ([...starterIds].filter((id) => !rules.previousIds.has(id)).length > rules.maxNew) {
      errors.push("La alineación supera el máximo de cambios respecto al once anterior.");
    }

    function checkRole(id, enabled, maxValue, rolePositions, role) {
      if (id == null || id === "") return;
      const key = String(id);
      if (!enabled) errors.push(`La opción de ${role} está desactivada.`);
      if (!starterIds.has(key)) errors.push(`El ${role} debe ser titular.`);
      if (candidates.get(key)?.value > maxValue) errors.push(`El valor del ${role} supera el máximo permitido.`);
      if (starterIds.has(key) && !rolePositionAllowed(rolePositions, starterPositions.get(key))) {
        errors.push(`El puesto asignado no está permitido para el ${role}.`);
      }
    }

    checkRole(draft?.captainId, rules.captainEnabled, rules.captainMaxValue, rules.captainPositions, "capitán");
    checkRole(draft?.strikerId, rules.strikerEnabled, rules.strikerMaxValue, rules.strikerPositions, "ariete");
    if (draft?.captainId != null && draft.captainId !== "" && String(draft.captainId) === String(draft.strikerId)) {
      errors.push("El capitán y el ariete deben ser jugadores distintos.");
    }
    return { errors: [...new Set(errors)], totalValue, playerCount };
  }

  function summarize(selected) {
    let score = 0;
    let cost = 0;
    let changes = 0;
    for (const { player } of selected) {
      score += player.score;
      cost += player.value;
      if (!player.previous) changes++;
    }
    return { selected, score, cost, changes };
  }

  function compareSelections(left, right, rules) {
    const scoreDifference = left.score - right.score;
    if (Math.abs(scoreDifference) > 1e-9) return scoreDifference;
    if (rules.captainEnabled || rules.strikerEnabled) {
      const leftRoles = left.roles ?? (left.roles = chooseRoles(left.selected, rules));
      const rightRoles = right.roles ?? (right.roles = chooseRoles(right.selected, rules));
      const roleDifference = leftRoles.count - rightRoles.count || leftRoles.score - rightRoles.score;
      if (roleDifference) return roleDifference;
    }
    return left.cost - right.cost;
  }

  // The flow network enforces the club cap, unique players and exact positions together.
  function assignPlayers(candidates, counts, clubLimit, maxNew, weight, tieWeight) {
    const groupFor = clubLimit >= 11 ? (player) => player.previous : (player) => player.club;
    const groups = [...new Set(candidates.map(groupFor))];
    const groupNodes = new Map(groups.map((group, index) => [group, index + 1]));
    const firstPlayer = groups.length + 1;
    const firstPosition = firstPlayer + candidates.length;
    const sink = firstPosition + positions.length;
    const graph = Array.from({ length: sink + 1 }, () => []);
    const assignmentEdges = [];

    function edge(from, to, capacity, cost, tieCost = 0) {
      const forward = { to, capacity, cost, tieCost, reverse: graph[to].length };
      graph[from].push(forward);
      graph[to].push({ to: from, capacity: 0, cost: -cost, tieCost: -tieCost, reverse: graph[from].length - 1 });
      return forward;
    }

    for (const [group, node] of groupNodes) edge(0, node, group === false ? maxNew : clubLimit, 0);
    candidates.forEach((player, index) => {
      const node = firstPlayer + index;
      edge(groupNodes.get(groupFor(player)), node, 1, weight(player), tieWeight?.(player));
      for (const position of player.eligible) {
        const index = positions.indexOf(position);
        if (counts[index] > 0) {
          const connection = edge(node, firstPosition + index, 1, 0);
          assignmentEdges.push({ connection, player, position });
        }
      }
    });
    counts.forEach((count, index) => edge(firstPosition + index, sink, count, 0));

    for (let assigned = 0; assigned < 11; assigned++) {
      const distance = Array(graph.length).fill(Infinity);
      const tieDistance = Array(graph.length).fill(0);
      const previousNode = Array(graph.length);
      const previousEdge = Array(graph.length);
      const queued = Array(graph.length).fill(false);
      const queue = [0];
      distance[0] = 0;
      queued[0] = true;
      for (let head = 0; head < queue.length; head++) {
        const from = queue[head];
        queued[from] = false;
        if (from === sink) continue;
        graph[from].forEach((current, index) => {
          if (!current.capacity || current.to === 0) return;
          const next = distance[from] + current.cost;
          const nextTie = tieDistance[from] + current.tieCost;
          if (next >= distance[current.to] - 1e-9
            && !(tieWeight && next === distance[current.to] && nextTie < tieDistance[current.to])) return;
          distance[current.to] = next;
          tieDistance[current.to] = nextTie;
          previousNode[current.to] = from;
          previousEdge[current.to] = index;
          if (!queued[current.to]) {
            queued[current.to] = true;
            queue.push(current.to);
          }
        });
      }
      if (distance[sink] === Infinity) return null;
      for (let node = sink; node !== 0; node = previousNode[node]) {
        const current = graph[previousNode[node]][previousEdge[node]];
        current.capacity--;
        graph[node][current.reverse].capacity++;
      }
    }

    return summarize(assignmentEdges.filter(({ connection }) => connection.capacity === 0));
  }

  function refineSelection(candidates, counts, rules, best, roleUpper, checks = 22000, spending) {
    const groups = positions.map((position, index) => ({
      position, count: counts[index], players: candidates.filter((player) => player.eligible.includes(position))
    })).filter((group) => group.count > 0)
      .sort((left, right) => left.players.length / left.count - right.players.length / right.count);
    for (const group of groups) {
      const { players, count } = group;
      group.previousSuffix = Array(players.length + 1).fill(0);
      group.highestScore = Array.from({ length: players.length + 1 }, () => [0, ...Array(count).fill(-Infinity)]);
      group.cheapest = Array.from({ length: players.length + 1 }, () => [0, ...Array(count).fill(Infinity)]);
      group.dearest = Array.from({ length: players.length + 1 }, () => [0, ...Array(count).fill(-Infinity)]);
      for (let start = players.length - 1; start >= 0; start--) {
        group.previousSuffix[start] = group.previousSuffix[start + 1] + Number(players[start].previous);
        for (let remaining = 1; remaining <= count; remaining++) {
          group.highestScore[start][remaining] = Math.max(group.highestScore[start + 1][remaining],
            players[start].score + group.highestScore[start + 1][remaining - 1]);
          group.cheapest[start][remaining] = Math.min(group.cheapest[start + 1][remaining],
            players[start].value + group.cheapest[start + 1][remaining - 1]);
          group.dearest[start][remaining] = Math.max(group.dearest[start + 1][remaining],
            players[start].value + group.dearest[start + 1][remaining - 1]);
        }
      }
    }

    const laterScores = Array(groups.length + 1).fill(0);
    const laterCosts = Array(groups.length + 1).fill(0);
    const laterMaximumCosts = Array(groups.length + 1).fill(0);
    const laterMinimumChanges = Array(groups.length + 1).fill(0);
    for (let index = groups.length - 1; index >= 0; index--) {
      const group = groups[index];
      laterScores[index] = laterScores[index + 1] + group.highestScore[0][group.count];
      laterCosts[index] = laterCosts[index + 1] + group.cheapest[0][group.count];
      laterMaximumCosts[index] = laterMaximumCosts[index + 1] + group.dearest[0][group.count];
      laterMinimumChanges[index] = laterMinimumChanges[index + 1] + Math.max(0, group.count - group.previousSuffix[0]);
    }

    const selected = [];
    const used = new Set();
    const clubs = new Map();
    let remainingChecks = checks;

    function search(groupIndex, start, remaining, score, cost, changes) {
      if (groupIndex === groups.length) {
        const result = { selected, score, cost, changes };
        if (spending ? spending.improves(result, best) : !best || compareSelections(result, best, rules) > 0) {
          best = { ...result, selected: [...selected] };
        }
        return;
      }

      const group = groups[groupIndex];
      const upperScore = score + group.highestScore[start][remaining] + laterScores[groupIndex + 1];
      const lowerCost = cost + group.cheapest[start][remaining] + laterCosts[groupIndex + 1];
      if (lowerCost > rules.budget || upperScore < (spending?.scoreFloor ?? best?.score ?? -Infinity) - 1e-9) return;
      const upperCost = Math.min(rules.budget, cost + group.dearest[start][remaining] + laterMaximumCosts[groupIndex + 1]);
      if (spending && best && (upperCost < best.cost || (upperCost === best.cost && upperScore <= best.score + 1e-9))) return;
      if (!spending && best && upperScore <= best.score + 1e-9) {
        const roles = best.roles ?? (best.roles = chooseRoles(best.selected, rules));
        if (upperCost <= best.cost && roles.count === roleUpper.count && roles.score >= roleUpper.score) return;
      }

      for (let index = start; index <= group.players.length - remaining && remainingChecks > 0; index++) {
        remainingChecks--;
        const player = group.players[index];
        const clubCount = clubs.get(player.club) || 0;
        if (used.has(player.id) || clubCount >= rules.maxPlayersPerClub || cost + player.value > rules.budget) continue;
        const nextScore = score + player.score;
        const nextCost = cost + player.value;
        const nextChanges = changes + Number(!player.previous);
        const minimumChanges = Math.max(0, remaining - 1 - group.previousSuffix[index + 1]);
        if (nextChanges + minimumChanges + laterMinimumChanges[groupIndex + 1] > rules.maxNew) continue;
        if (nextCost + group.cheapest[index + 1][remaining - 1] + laterCosts[groupIndex + 1] > rules.budget) continue;
        used.add(player.id);
        clubs.set(player.club, clubCount + 1);
        selected.push({ player, position: group.position });
        if (remaining > 1) search(groupIndex, index + 1, remaining - 1, nextScore, nextCost, nextChanges);
        else search(groupIndex + 1, 0, groups[groupIndex + 1]?.count, nextScore, nextCost, nextChanges);
        selected.pop();
        clubs.set(player.club, clubCount);
        used.delete(player.id);
      }
    }

    search(0, 0, groups[0].count, 0, 0, 0);
    return best;
  }

  function optimizeFormation(candidates, counts, rules) {
    const clubLimit = Math.min(11, Math.floor(rules.maxPlayersPerClub));
    const solve = (weight, tieWeight) => assignPlayers(candidates, counts, clubLimit, rules.maxNew, weight, tieWeight);
    const sportingWeight = (player) => -Math.round(player.score * 1e9);
    const highest = solve(sportingWeight, (player) => -player.value);
    if (!highest) return null;
    const roleCandidates = (rules.captainEnabled || rules.strikerEnabled)
      ? candidates.flatMap((player) => player.eligible.filter((position) => counts[positions.indexOf(position)] > 0)
        .map((position) => ({ player, position }))) : [];
    const roleUpper = chooseRoles(roleCandidates, rules);
    const highestLegal = highest.cost <= rules.budget && highest.changes <= rules.maxNew;
    if (highestLegal) {
      highest.roles = chooseRoles(highest.selected, rules);
      if (highest.roles.count === roleUpper.count && highest.roles.score >= roleUpper.score) return highest;
    }
    const cheapest = solve((player) => player.value);
    if (!cheapest || cheapest.cost > rules.budget) return null;

    let best = highestLegal ? highest : null;
    function consider(assignment) {
      if (assignment.cost <= rules.budget && assignment.changes <= rules.maxNew
        && (!best || compareSelections(assignment, best, rules) > 0)) best = assignment;
    }
    consider(cheapest);
    const cheapestHighest = solve(sportingWeight, (player) => player.value);
    consider(cheapestHighest);
    if (clubLimit < 11 && rules.maxNew < 11) {
      const maxValue = candidates.reduce((max, player) => Math.max(max, player.value), 0);
      const cheapestKeepingMost = solve((player) => player.value + (player.previous ? 0 : (maxValue + 1) * 11));
      if (cheapestKeepingMost.changes > rules.maxNew) return null;
      consider(cheapestKeepingMost);

      let tooManyChanges = cheapest;
      let fewChanges = cheapestKeepingMost;
      for (let iteration = 0; tooManyChanges.changes > rules.maxNew && iteration < 10; iteration++) {
        const penalty = (fewChanges.cost - tooManyChanges.cost) / (tooManyChanges.changes - fewChanges.changes);
        const assignment = solve((player) => player.value + (player.previous ? 0 : penalty + 1e-7));
        if (assignment.changes <= rules.maxNew) {
          consider(assignment);
          if (assignment.changes === fewChanges.changes) break;
          fewChanges = assignment;
        } else {
          if (assignment.changes === tooManyChanges.changes) break;
          tooManyChanges = assignment;
        }
      }
    }

    let expensive = highest;
    let affordable = cheapestHighest.cost <= rules.budget ? cheapestHighest : cheapest;
    // Sample the value-versus-score boundary before refining combinations on either side of it.
    for (let iteration = 0; expensive.cost > rules.budget && iteration < 10; iteration++) {
      const penalty = (expensive.score - affordable.score) / (expensive.cost - affordable.cost);
      const assignment = solve(
        (player) => (penalty + Math.max(penalty * 1e-8, Number.EPSILON)) * player.value - player.score);
      if (assignment.cost <= rules.budget) {
        consider(assignment);
        if (assignment.score <= affordable.score) break;
        affordable = assignment;
      } else {
        if (assignment.cost === expensive.cost) break;
        expensive = assignment;
      }
    }
    best = refineSelection(candidates, counts, rules, best, roleUpper);
    if (best && Math.abs(best.score - highest.score) <= 1e-9 && best.cost < rules.budget) {
      const higherValueFirst = [...candidates].sort((left, right) => right.score - left.score || right.value - left.value);
      best = refineSelection(higherValueFirst, counts, rules, best, roleUpper, 12000);
    }
    return best;
  }

  function rolePositionAllowed(allowed, position) {
    return !Array.isArray(allowed) || allowed.some((entry) => normalizePosition(entry) === position);
  }

  function chooseRoles(selected, rules) {
    function eligible(enabled, maxValue, allowed, preferForward = false) {
      if (!enabled) return [];
      const ranked = selected.filter(({ player, position }) => player.value <= maxValue && rolePositionAllowed(allowed, position))
        .sort((left, right) => right.player.score - left.player.score
          || (preferForward ? Number(right.position === "DL") - Number(left.position === "DL") : 0));
      const [first] = ranked;
      return first ? [first, ranked.find(({ player }) => player.id !== first.player.id)].filter(Boolean) : [];
    }
    const captains = eligible(rules.captainEnabled, rules.captainMaxValue, rules.captainPositions);
    const strikers = eligible(rules.strikerEnabled, rules.strikerMaxValue, rules.strikerPositions, true);
    let best = { count: -1, score: -Infinity, strikerForward: false };
    for (const captain of [null, ...captains]) {
      for (const striker of [null, ...strikers]) {
        if (captain && striker && captain.player.id === striker.player.id) continue;
        const count = Number(Boolean(captain)) + Number(Boolean(striker));
        const score = (captain?.player.score ?? 0) + (striker?.player.score ?? 0);
        const strikerForward = striker?.position === "DL";
        if (count > best.count || (count === best.count && (score > best.score
          || (score === best.score && strikerForward && !best.strikerForward)))) {
          best = { count, score, strikerForward, captainId: captain?.player.id ?? null, strikerId: striker?.player.id ?? null };
        }
      }
    }
    return best;
  }

  function spendingGoal(anchor, tolerance, rules) {
    const scoreFloor = anchor.score - Math.max(0, anchor.score) * tolerance;
    const minimumRoles = chooseRoles(anchor.selected, rules).count;
    return {
      scoreFloor,
      improves(candidate, best) {
        if (candidate.score < scoreFloor - 1e-9 || candidate.cost > rules.budget || candidate.changes > rules.maxNew) return false;
        if (best && (candidate.cost < best.cost || (candidate.cost === best.cost && candidate.score <= best.score + 1e-9))) return false;
        return minimumRoles === 0 || chooseRoles(candidate.selected, rules).count >= minimumRoles;
      }
    };
  }

  function improveByReplacingStarters(best, candidates, rules, spending) {
    for (let iteration = 0; iteration < 8 && best.cost < rules.budget; iteration++) {
      const current = best;
      const selectedIds = new Set(current.selected.map(({ player }) => player.id));
      const clubCounts = new Map();
      for (const { player } of current.selected) clubCounts.set(player.club, (clubCounts.get(player.club) || 0) + 1);
      for (let index = 0; index < current.selected.length; index++) {
        const { player: replaced, position } = current.selected[index];
        for (const player of candidates) {
          const cost = current.cost + player.value - replaced.value;
          if (cost < best.cost || cost > rules.budget) continue;
          const score = current.score + player.score - replaced.score;
          if (score < spending.scoreFloor - 1e-9 || (cost === best.cost && score <= best.score + 1e-9)) continue;
          if (selectedIds.has(player.id) || !player.eligible.includes(position)
            || (player.club !== replaced.club && (clubCounts.get(player.club) || 0) >= rules.maxPlayersPerClub)) continue;
          const selected = [...current.selected];
          selected[index] = { player, position };
          const replacement = summarize(selected);
          if (spending.improves(replacement, best)) best = replacement;
        }
      }
      if (best === current) break;
    }
    return best;
  }

  function tryExactBudget(best, candidates, rules, spending) {
    if (!best || !Number.isSafeInteger(rules.budget) || best.cost >= rules.budget) return best;
    const gap = rules.budget - best.cost;
    const selectedIds = new Set(best.selected.map(({ player }) => player.id));
    const clubCounts = new Map();
    const replacements = [];
    best.selected.forEach(({ player: starter, position }, index) => {
      clubCounts.set(starter.club, (clubCounts.get(starter.club) || 0) + 1);
      for (const player of candidates) {
        if (selectedIds.has(player.id) || !player.eligible.includes(position)) continue;
        replacements.push({ index, player, starter, position, cost: player.value - starter.value, score: player.score - starter.score });
      }
    });
    const byCost = new Map();
    for (const replacement of replacements) {
      if (!byCost.has(replacement.cost)) byCost.set(replacement.cost, []);
      byCost.get(replacement.cost).push(replacement);
    }
    let exact = null;
    let checks = 25000;
    for (const first of replacements) {
      for (const second of byCost.get(gap - first.cost) || []) {
        if (--checks < 0) return exact || best;
        if (first.index >= second.index || first.player.id === second.player.id) continue;
        const score = best.score + first.score + second.score;
        if (score < spending.scoreFloor - 1e-9 || (exact && score <= exact.score + 1e-9)) continue;
        const viableClub = (club) => (clubCounts.get(club) || 0) + Number(first.player.club === club) + Number(second.player.club === club)
          - Number(first.starter.club === club) - Number(second.starter.club === club) <= rules.maxPlayersPerClub;
        if (!viableClub(first.player.club) || !viableClub(second.player.club)) continue;
        const selected = [...best.selected];
        for (const { index, player, position } of [first, second]) selected[index] = { player, position };
        const option = summarize(selected);
        if (spending.improves(option, exact)) exact = option;
      }
    }
    return exact || best;
  }

  function optimizeSpending(candidates, counts, rules, sporting, spending) {
    const clubLimit = Math.min(11, Math.floor(rules.maxPlayersPerClub));
    const maxValue = candidates.reduce((max, player) => Math.max(max, player.value), 1);
    const scoreScale = candidates.reduce((max, player) => Math.max(max, Math.abs(player.score)), 1);
    const solve = (priceWeight) => assignPlayers(candidates, counts, clubLimit, rules.maxNew,
      (player) => -(1 - priceWeight) * player.score / scoreScale - priceWeight * player.value / maxValue);
    let best = spending.improves(sporting, null) ? sporting : null;
    let lowerWeight = 0;
    let upperWeight = 1;
    for (let iteration = 0; iteration < 12; iteration++) {
      const weight = iteration === 0 ? 1 : (lowerWeight + upperWeight) / 2;
      const option = solve(weight);
      if (spending.improves(option, best)) best = option;
      if (best?.cost === rules.budget && best.score >= sporting.score - 1e-9) return best;
      if (option.cost > rules.budget || option.score < spending.scoreFloor - 1e-9 || option.changes > rules.maxNew) upperWeight = weight;
      else if (weight === 1) break;
      else lowerWeight = weight;
    }
    if (best) best = improveByReplacingStarters(best, candidates, rules, spending);
    const higherValueFirst = [...candidates].sort((left, right) => right.value - left.value || right.score - left.score);
    best = refineSelection(higherValueFirst, counts, rules, best, null, 36000, spending);
    return tryExactBudget(best, candidates, rules, spending);
  }

  function recommendLineup(players, rawRules, signals) {
    const rules = normalizeRules(rawRules);
    rules.budget -= rules.fixedCost;
    if (rules.maxPlayers < 11 + rules.fixedPlayerCount || rules.maxPlayersPerClub < 1 || rules.budget < 0 || rules.maxNew < 0) return null;
    const candidates = normalizePlayers(players, rules, signals)
      .filter((player) => player.selectable && player.value <= rules.budget && (rules.maxNew > 0 || player.previous))
      .sort((left, right) => right.score - left.score || left.value - right.value || left.id.localeCompare(right.id));
    if (candidates.length < 11) return null;

    let best = null;
    const formations = [];
    for (const formationName of new Set(Array.isArray(rules.formations) ? rules.formations : [])) {
      const counts = formationSlots(formationName, rules);
      if (!counts) continue;
      const lineup = optimizeFormation(candidates, counts, rules);
      if (lineup) formations.push({ formationName, counts, lineup });
      if (lineup && (!best || compareSelections(lineup, best, rules) > 0)) best = { ...lineup, formationName };
    }
    if (!best) return null;
    const tolerance = Math.min(1, numberOr(rules.sportingToleranceRatio, 0));
    if (tolerance > 0 && best.cost < rules.budget) {
      const spending = spendingGoal(best, tolerance, rules);
      for (const { formationName, counts, lineup } of formations) {
        if (lineup.score < spending.scoreFloor - 1e-9) continue;
        const option = optimizeSpending(candidates, counts, rules, lineup, spending);
        if (option && spending.improves(option, best)) best = { ...option, formationName };
      }
    }
    best.selected.sort((left, right) => positions.indexOf(left.position) - positions.indexOf(right.position)
      || right.player.score - left.player.score || left.player.id.localeCompare(right.player.id));
    const { captainId, strikerId } = chooseRoles(best.selected, rules);
    return {
      formationName: best.formationName,
      playerIds: best.selected.map(({ player }) => player.id),
      captainId,
      strikerId,
      substituteIds: {}
    };
  }

  return { recommendLineup, validateLineup };
});
