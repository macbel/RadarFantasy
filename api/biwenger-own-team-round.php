<?php
declare(strict_types=1);

/** The URL identifies the round; standings.points is always a season aggregate. */
function biwenger_own_league_round(array $payload, array $round, array $session): ?array
{
    $data = is_array($payload['data'] ?? null) ? $payload['data'] : $payload;
    $league = $data['league'] ?? null;
    if (!is_array($league)) return null;
    if (isset($data['id']) && (string)$data['id'] !== (string)($round['id'] ?? '')) return null;
    foreach ([$data, $league] as $context) {
        $leagueId = $context['leagueId'] ?? ($context === $league ? ($context['id'] ?? null) : null);
        if ($leagueId !== null && (string)$leagueId !== (string)($session['leagueId'] ?? '')) return null;
        $roundId = $context['roundId'] ?? $context['roundID'] ?? (is_array($context['round'] ?? null) ? ($context['round']['id'] ?? null) : ($context['round'] ?? null));
        if ($roundId !== null && (string)$roundId !== (string)($round['id'] ?? '')) return null;
        $scoreId = $context['scoreID'] ?? $context['scoreId'] ?? null;
        if ($scoreId !== null && (int)$scoreId !== (int)($session['scoreId'] ?? 2)) return null;
    }
    $standings = (array)($league['standings'] ?? []);
    if (is_array($league['currentUser'] ?? null)) $standings[] = $league['currentUser'];
    foreach ($standings as $standing) {
        if (!is_array($standing) || (int)($standing['id'] ?? 0) !== (int)($session['userId'] ?? 0)) continue;
        if (!is_array($standing['lineup'] ?? null)) continue;
        $lineup = $standing['lineup'];
        foreach ([$standing, $lineup] as $context) {
            if (isset($context['leagueId']) && (int)$context['leagueId'] !== (int)($session['leagueId'] ?? 0)) return null;
            $scoreId = $context['scoreID'] ?? $context['scoreId'] ?? null;
            if ($scoreId !== null && (int)$scoreId !== (int)($session['scoreId'] ?? 2)) return null;
            $id = $context['roundId'] ?? $context['roundID'] ?? (is_array($context['round'] ?? null) ? ($context['round']['id'] ?? null) : ($context['round'] ?? null));
            if ($id !== null && (string)$id !== (string)($round['id'] ?? '')) return null;
        }
        $lineup['roundId'] = $round['id'];
        $result = biwenger_own_team_round(['id' => $session['userId'], 'lineup' => $lineup], $round, $session);
        if ($result !== null) $result['source'] = 'biwenger-round-league-lineup';
        return $result;
    }
    return null;
}

/** Only inspect the authenticated user's round records, never profile/season totals. */
function biwenger_own_team_round(array $own, array $round, array $session): ?array
{
    $userId = (int)($session['userId'] ?? 0);
    $roundId = (string)($round['id'] ?? '');
    $roundName = trim((string)($round['name'] ?? ''));
    if ($userId <= 0 || ($roundId === '' && $roundName === '')) return null;
    if (is_array($own['data'] ?? null)) $own = $own['data'];
    if (is_array($own['user'] ?? null)) $own = array_merge($own, $own['user']);
    if (isset($own['id']) && (int)$own['id'] !== $userId) return null;
    $ownLeagueId = $own['leagueId'] ?? $own['league']['id'] ?? null;
    if ($ownLeagueId !== null && (int)$ownLeagueId !== (int)($session['leagueId'] ?? 0)) return null;
    $candidates = [];
    foreach (['currentRound', 'lineup'] as $key) {
        if (is_array($own[$key] ?? null)) $candidates[] = [$own[$key], false, $key];
    }
    foreach (['rounds', 'lineups'] as $key) {
        foreach ((array)($own[$key] ?? []) as $entry) {
            if (is_array($entry)) $candidates[] = [$entry, $key === 'rounds', $key];
        }
    }
    $best = null;
    foreach ($candidates as [$entry, $isRound, $source]) {
        $identity = is_array($entry['round'] ?? null) ? $entry['round'] : [];
        $id = (string)($entry['roundId'] ?? $entry['roundID'] ?? $identity['id'] ?? ($isRound || $source === 'currentRound' ? ($entry['id'] ?? '') : ''));
        if ($id === '' && $roundId !== '' && is_numeric($entry['round'] ?? null)
            && (string)$entry['round'] === $roundId) $id = $roundId;
        $name = trim((string)($entry['roundName'] ?? $identity['name'] ?? ($isRound || $source === 'currentRound' ? ($entry['name'] ?? '') : '')));
        // IDs take precedence when both records expose one. Names may be compared only
        // when an ID is absent, so contradictory IDs cannot silently select another round.
        $sameName = $roundName !== '' && $name === $roundName;
        $ordinal = $entry['roundNumber'] ?? (is_numeric($entry['round'] ?? null) ? $entry['round'] : null);
        if (!$sameName && is_numeric($ordinal) && preg_match('/^(?:Jornada|J)\s*(\d+)$/iu', $roundName, $publicOrdinal)) {
            $sameName = (int)$ordinal > 0 && (int)$ordinal === (int)$publicOrdinal[1];
        }
        if (!$sameName && preg_match('/^(?:Jornada|J)\s*(\d+)$/iu', $roundName, $publicName)
            && preg_match('/^(?:Jornada|J)\s*(\d+)$/iu', $name, $privateName)) {
            $sameName = (int)$publicName[1] === (int)$privateName[1];
        }
        if ($roundId !== '' && $id !== '' ? $id !== $roundId : !$sameName) continue;
        if (isset($entry['userId']) && (int)$entry['userId'] !== $userId) continue;
        if (isset($entry['leagueId']) && (int)$entry['leagueId'] !== (int)($session['leagueId'] ?? 0)) continue;
        if (isset($entry['scoreId']) && (int)$entry['scoreId'] !== (int)($session['scoreId'] ?? 2)) continue;
        $base = ['roundId' => $round['id'] ?? null, 'roundName' => $roundName,
            'scoreId' => (int)($session['scoreId'] ?? 2), 'userId' => $userId,
            'total' => null, 'totalReliable' => false, 'source' => 'biwenger-own-' . $source,
            'known' => 0, 'count' => 0, 'updatedAt' => gmdate('c')];
        // Explicit round aggregates include captain/penalty adjustments. Zero is a valid result.
        foreach ([$entry, is_array($entry['lineup'] ?? null) ? $entry['lineup'] : []] as $aggregate) {
            foreach (['points', 'score', 'roundPoints', 'currentPoints'] as $key) {
                $value = $aggregate[$key] ?? null;
                if (is_array($value)) $value = $value[$base['scoreId']] ?? null;
                if (is_numeric($value)) {
                    return array_merge($base, ['total' => (float)$value, 'totalReliable' => true]);
                }
            }
        }
        $lineup = is_array($entry['lineup'] ?? null) ? $entry['lineup'] : $entry;
        $ids = [];
        foreach (['playersID', 'playersId', 'playersIDs', 'startersID', 'starterIds', 'eleven'] as $key) {
            foreach ((array)($lineup[$key] ?? []) as $player) {
                $pid = (int)(is_array($player) ? ($player['id'] ?? $player['playerID'] ?? 0) : $player);
                if ($pid > 0) $ids[$pid] = true;
            }
        }
        $points = [];
        $excluded = [];
        // A confirmed lineup's players collection is the official selection.
        if (!$ids && ($source === 'lineup' || isset($entry['lineup']))) foreach ((array)($lineup['players'] ?? []) as $player) {
            $pid = (int)(is_array($player) ? ($player['id'] ?? $player['playerID'] ?? $player['playerId'] ?? 0) : $player);
            if ($pid > 0) $ids[$pid] = true;
        }
        if (!$ids) foreach ((array)($lineup['players'] ?? []) as $player) {
            if (!is_array($player) || (empty($player['starter']) && empty($player['isStarter']))) continue;
            $pid = (int)($player['id'] ?? $player['playerID'] ?? $player['playerId'] ?? 0);
            if ($pid > 0) $ids[$pid] = true;
        }
        foreach ((array)($lineup['players'] ?? []) as $player) {
            if (!is_array($player)) continue;
            $pid = (int)($player['id'] ?? $player['playerID'] ?? $player['playerId'] ?? 0);
            if (!empty($player['bench']) || !empty($player['isBench']) || !empty($player['reserved']) || !empty($player['discarded']) || !empty($player['substitute']) || !empty($player['isSubstitute']) || (isset($player['starter']) && !$player['starter']) || (isset($player['isStarter']) && !$player['isStarter'])) { $excluded[$pid] = true; continue; }
            if ($pid <= 0) continue;
            if (!$ids) continue; // Do not infer an official eleven from an unlabelled squad.
            $value = $player['points'] ?? $player['roundPoints'] ?? $player['score'] ?? null;
            if (is_array($value)) $value = $value[$base['scoreId']] ?? null;
            if (isset($ids[$pid]) && is_numeric($value)) $points[$pid] = (float)$value;
        }
        foreach (['reservesID', 'reservesId', 'reservedPlayersID', 'discardedPlayersID', 'discardedID', 'bench', 'reserves', 'discarded'] as $key) {
            foreach ((array)($lineup[$key] ?? []) as $player) {
                $pid = (int)(is_array($player) ? ($player['id'] ?? $player['playerID'] ?? 0) : $player);
                if ($pid > 0) { $excluded[$pid] = true; unset($points[$pid]); }
            }
        }
        $raw = $lineup['pointsByPlayer'] ?? $lineup['playersPoints'] ?? [];
        if (is_array($raw)) {
            $list = !$raw || array_keys($raw) === range(0, count($raw) - 1);
            foreach (array_keys($ids) as $index => $pid) {
                if (isset($excluded[$pid])) continue;
                $value = $raw[$list ? $index : $pid] ?? null;
                if (is_array($value)) $value = $value[$base['scoreId']] ?? null;
                if (is_numeric($value)) $points[$pid] = (float)$value;
            }
        }
        // The public payload was fetched for this exact round and league scoring.
        // It can fill missing scores only for the proven own-round starter IDs.
        foreach (array_keys($ids) as $pid) {
            if (isset($excluded[$pid])) continue;
            $value = $round['pointsByPlayer'][$pid] ?? null;
            if (!array_key_exists($pid, $points) && is_numeric($value)) $points[$pid] = (float)$value;
        }
        $count = count(array_diff_key($ids, $excluded));
        $known = count($points);
        // Even eleven known player scores omit captain/striker bonuses and penalties.
        // Only an explicit official aggregate above is a reliable team total.
        $result = array_merge($base, ['total' => $known ? array_sum($points) : null,
            'totalReliable' => false, 'known' => $known, 'count' => $count]);
        if ($best === null || $known > $best['known']) $best = $result;
    }
    return $best;
}
