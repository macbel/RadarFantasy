<?php
declare(strict_types=1);

function biwenger_fantasy_mode(array $league): ?bool
{
    $value = $league['marketMode'] ?? $league['settings']['marketMode'] ?? null;
    return is_string($value) && trim($value) !== '' ? strtolower(trim($value)) === 'fantasy' : null;
}

function biwenger_fantasy_limit($value, int $multiplier = 1): ?int
{
    return is_numeric($value) && $value > 0 ? (int)round($value * $multiplier) : null;
}

function biwenger_fantasy_position($value): ?string
{
    if (is_array($value)) $value = $value['id'] ?? null;
    return [1 => 'PT', 2 => 'DF', 3 => 'MC', 4 => 'DL'][(int)$value] ?? null;
}

function biwenger_fantasy_role_positions($value): ?array
{
    return is_array($value) ? array_values(array_unique(array_filter(array_map('biwenger_fantasy_position', $value)))) : null;
}

function biwenger_fantasy_rules(array $settings, array $user): array
{
    // The user resource exposes the effective Fantasy budget, including competition overrides.
    $budget = $user['balance'] ?? $settings['budget'] ?? null;
    if (!is_numeric($budget) || $budget < 0) {
        throw new RuntimeException('Biwenger no ha devuelto el presupuesto disponible para esta liga.');
    }
    $reserves = !empty($settings['lineupReserves']);
    $maximum = biwenger_fantasy_limit($settings['teamMaxSize'] ?? null);
    $formations = ['3-4-3', '3-5-2', '4-3-3', '4-4-2', '4-5-1', '5-3-2', '5-4-1'];
    if (!empty($settings['lineupAllowExtra'])) {
        $formations = array_merge($formations, ['3-6-1', '3-3-4', '4-2-4', '4-6-0', '5-2-3', '3-2-5', '5-1-4']);
    }
    return [
        'budget' => (int)$budget,
        'maxPlayers' => $maximum ?? (($reserves ? 15 : 11) + (int)!empty($settings['lineupCoach'])),
        'formations' => $formations,
        'multiPosition' => !empty($settings['lineupMultiPos']),
        'maxPlayersPerClub' => biwenger_fantasy_limit($settings['lineupMaxClubPlayers'] ?? null),
        'captainEnabled' => !empty($settings['lineupCaptain']),
        'strikerEnabled' => !empty($settings['lineupStriker']),
        'captainMaxValue' => biwenger_fantasy_limit($settings['lineupCaptainMaxValue'] ?? null, 1000000),
        'strikerMaxValue' => biwenger_fantasy_limit($settings['lineupStrikerMaxValue'] ?? null, 1000000),
        'captainPositions' => biwenger_fantasy_role_positions($settings['lineupCaptainPositions'] ?? null),
        'strikerPositions' => biwenger_fantasy_role_positions($settings['lineupStrikerPositions'] ?? null),
        'reservesEnabled' => $reserves,
        'maxChanges' => biwenger_fantasy_limit($settings['lineupChanges'] ?? null),
        'previousPlayerIds' => [],
        'fixedCost' => 0,
        'fixedPlayerCount' => 0
    ];
}

function biwenger_fantasy_round(array $season, string $splitMode): array
{
    $previous = null;
    foreach ((array)($season['rounds'] ?? []) as $round) {
        if (!is_array($round) || (int)($round['id'] ?? 0) <= 0) continue;
        if ((int)($round['part'] ?? 0) > 1 && $splitMode !== 'split') continue;
        $status = strtolower((string)($round['status'] ?? ''));
        if (in_array($status, ['pending', 'preview', 'scheduled', 'upcoming'], true)) {
            preg_match('/(?:^j\s*|jornada\s+|^)(\d+)/iu', (string)($round['short'] ?? $round['name'] ?? ''), $number);
            return ['id' => (int)$round['id'], 'name' => (string)($round['name'] ?? $round['short'] ?? 'Próxima jornada'),
                'number' => (int)($number[1] ?? 0), 'previousId' => $previous];
        }
        if (in_array($status, ['finished', 'live', 'active', 'started', 'playing', 'running', 'inprogress'], true)) {
            $previous = (int)$round['id'];
        }
    }
    throw new RuntimeException('Biwenger no indica una próxima jornada editable para esta competición.');
}

function biwenger_fantasy_id($player): ?string
{
    if (is_array($player)) $player = $player['id'] ?? $player['playerID'] ?? null;
    return (is_int($player) || is_string($player)) && preg_match('/^[1-9]\d{0,9}$/D', (string)$player)
        ? (string)$player : null;
}

function biwenger_fantasy_read_lineup(array $lineup): ?array
{
    $type = (string)($lineup['type'] ?? '');
    if (preg_match('/^\d-\d-\d$/D', $type) !== 1) return null;
    $players = array_slice(array_map('biwenger_fantasy_id', array_values((array)($lineup['playersID'] ?? $lineup['players'] ?? []))), 0, 11);
    $reserves = array_slice(array_map('biwenger_fantasy_id', array_values((array)($lineup['reservesID'] ?? $lineup['reserves'] ?? []))), 0, 4);
    return [
        'formationName' => $type, 'playerIds' => array_pad($players, 11, null),
        'captainId' => biwenger_fantasy_id($lineup['captain'] ?? null), 'strikerId' => biwenger_fantasy_id($lineup['striker'] ?? null),
        'substituteIds' => (object)array_filter(array_combine(['PT', 'DF', 'MC', 'DL'], array_pad($reserves, 4, null)))
    ];
}

function biwenger_fantasy_confirmed_lineup(array $saved, array $submitted): bool
{
    $readback = biwenger_fantasy_read_lineup($saved);
    return $readback !== null && $readback == biwenger_fantasy_read_lineup($submitted)
        && biwenger_fantasy_id($saved['coach'] ?? null) === biwenger_fantasy_id($submitted['coach'] ?? null);
}

function biwenger_fantasy_previous_players(array $round, int $userId): array
{
    $league = $round['league'] ?? null;
    if (!is_array($league)) throw new RuntimeException('Biwenger no ha devuelto la alineación de la jornada anterior.');
    $own = $league['currentUser'] ?? null;
    if (!is_array($own) || (int)($own['id'] ?? 0) !== $userId) {
        $own = null;
        foreach ((array)($league['standings'] ?? []) as $entry) {
            if ((int)($entry['id'] ?? $entry['user']['id'] ?? 0) === $userId) {
                $own = $entry;
                break;
            }
        }
    }
    if (!is_array($own) || !array_key_exists('lineup', $own)) {
        throw new RuntimeException('Biwenger no permite comprobar el límite de cambios con la jornada anterior.');
    }
    $lineup = biwenger_fantasy_read_lineup((array)$own['lineup']);
    return array_values(array_unique(array_filter($lineup['playerIds'] ?? [])));
}

function biwenger_fantasy_players(array $catalog, array $settings, array $user, ?array $lineup): array
{
    $priceKey = ($settings['marketValues'] ?? 'fixed') === 'fixed' ? 'fantasyPrice' : 'price';
    $allowedClubs = array_map('intval', (array)($settings['lineupClubs'] ?? []));
    $usage = (array)($user['playerUsage'] ?? []);
    $savedIds = array_flip(array_filter(array_merge($lineup['playerIds'] ?? [], (array)($lineup['substituteIds'] ?? []))));
    $players = [];
    foreach ($catalog['playersById'] as $entry) {
        $id = biwenger_fantasy_id($entry);
        $position = biwenger_fantasy_position($entry['position'] ?? null);
        $teamId = (int)($entry['teamID'] ?? $entry['team']['id'] ?? 0);
        $price = $entry[$priceKey] ?? null;
        if ($id === null || $position === null || !is_numeric($price) || $price < 0) continue;
        $team = $catalog['teamsById'][$teamId] ?? [];
        $allowed = $teamId > 0 && (!$allowedClubs || in_array($teamId, $allowedClubs, true));
        if (is_string($usage[$id] ?? null) && preg_match('/^(\d+)\s*\/\s*(\d+)$/D', $usage[$id], $count) && (int)$count[2] > 0) {
            $allowed = $allowed && (int)$count[1] < (int)$count[2];
        }
        if (!$allowed && !isset($savedIds[$id])) continue;
        $positions = array_values(array_unique(array_merge([$position],
            biwenger_fantasy_role_positions($entry['altPositions'] ?? []) ?? [])));
        $status = strtolower((string)($entry['status'] ?? ''));
        $recent = array_values(array_filter((array)($entry['fitness'] ?? []), 'is_numeric'));
        $played = max(0, (int)($entry['playedHome'] ?? 0) + (int)($entry['playedAway'] ?? 0));
        $seasonAverage = ((float)($entry['points'] ?? 0) + 10) / ($played + 4);
        $recentAverage = $recent ? array_sum($recent) / count($recent) : $seasonAverage;
        $score = min(80, max(0, 23 + 5.5 * (0.55 * $recentAverage + 0.45 * $seasonAverage)));
        $score -= ['injured' => 80, 'sanctioned' => 80, 'out' => 80, 'doubt' => 17][$status] ?? 0;
        $players[$id] = [
            'id' => $id, 'name' => (string)($entry['name'] ?? ('Jugador ' . $id)),
            'slug' => (string)($entry['slug'] ?? ''),
            'team' => (string)($team['name'] ?? ''), 'teamId' => $teamId,
            'position' => $position, 'positions' => $positions, 'marketValue' => (int)$price,
            'selectable' => $allowed, 'status' => $status, 'score' => round($score, 2),
            'media' => ['playerImage' => 'https://cdn.biwenger.com/i/p/' . $id . '.png']
        ];
    }
    return $players;
}

function biwenger_fantasy_context(array $session, int $timeout, array $headers, bool $strictTls, string $dbDir, bool $fresh): array
{
    $competition = biwenger_public_competition_slug((string)($session['competition'] ?? ''));
    $score = (int)($session['scoreId'] ?? 2);
    $catalogPath = $dbDir . DIRECTORY_SEPARATOR . 'fantasy-catalog-' . slugify($competition) . '-' . $score . '.json';
    $cached = $fresh ? [] : read_json_file($catalogPath, []);
    $catalog = ($cached['at'] ?? 0) >= time() - 90 ? $cached['catalog'] : null;
    if (!is_array($catalog)) {
        $catalog = biwenger_fetch_competition_catalog($competition, $timeout, $headers, $strictTls, $score);
        write_json_file($catalogPath, ['at' => time(), 'catalog' => $catalog]);
    }
    if (($catalog['sport'] ?? null) !== 'football') {
        throw new DomainException('El editor Fantasy está disponible para competiciones de fútbol.');
    }
    $response = biwenger_private_get_json(
        'https://biwenger.as.com/api/v2/user?fields=*,lineup(*,playersID,reservesID),playerUsage,league(id,marketMode,settings)', $session, $timeout, $headers, $strictTls
    );
    $user = $response['data']['user'] ?? $response['data'] ?? null;
    if (!is_array($user) || (int)($user['id'] ?? 0) !== (int)$session['userId']) {
        throw new RuntimeException('Biwenger no ha confirmado el equipo de esta liga.');
    }
    $remoteLeague = (array)($user['league'] ?? $response['data']['league'] ?? []);
    if (isset($remoteLeague['id']) && (int)$remoteLeague['id'] !== (int)$session['leagueId']) {
        throw new DomainException('Biwenger ha devuelto otra liga. Selecciona de nuevo la liga Fantasy.');
    }
    if ((biwenger_fantasy_mode($remoteLeague) ?? $session['fantasyMode'] ?? null) !== true) {
        throw new DomainException('La liga seleccionada no usa el modo Fantasy.');
    }
    $settings = array_replace((array)($session['fantasySettings'] ?? []), (array)($remoteLeague['settings'] ?? []));
    $rules = biwenger_fantasy_rules($settings, $user);
    $round = biwenger_fantasy_round((array)($catalog['season'] ?? []), (string)($settings['splitRound'] ?? ''));
    if ($rules['maxChanges'] !== null && $round['previousId'] !== null) {
        $previous = biwenger_private_get_json('https://biwenger.as.com/api/v2/rounds/league', $session, $timeout, $headers, $strictTls);
        $rules['previousPlayerIds'] = biwenger_fantasy_previous_players($previous['data'] ?? $previous, (int)$session['userId']);
    }
    $savedLineup = (array)($user['lineup'] ?? []);
    $lineup = biwenger_fantasy_read_lineup($savedLineup);
    $coach = null;
    if (!empty($settings['lineupCoach']) && ($coachId = biwenger_fantasy_id($savedLineup['coach'] ?? null)) !== null) {
        $coachEntry = $catalog['playersById'][$coachId] ?? [];
        $priceKey = ($settings['marketValues'] ?? 'fixed') === 'fixed' ? 'fantasyPrice' : 'price';
        $coachPrice = $coachEntry[$priceKey] ?? $savedLineup['coach']['price'] ?? null;
        if (!is_numeric($coachPrice) || $coachPrice < 0) throw new RuntimeException('No se pudo comprobar el valor del entrenador alineado.');
        $coach = ['id' => $coachId, 'name' => $coachEntry['name'] ?? $savedLineup['coach']['name'] ?? 'Entrenador',
            'marketValue' => (int)$coachPrice];
        $rules['fixedCost'] = $coach['marketValue'];
        $rules['fixedPlayerCount'] = 1;
    }
    $players = biwenger_fantasy_players($catalog, $settings, $user, $lineup);
    if (!$players) throw new RuntimeException('Biwenger no ha devuelto jugadores elegibles para esta liga.');
    return [
        'leagueId' => (int)$session['leagueId'], 'roundId' => $round['id'], 'roundName' => $round['name'],
        'roundNumber' => $round['number'], 'competition' => $competition, 'rules' => $rules,
        'players' => $players, 'lineup' => $lineup, 'preservedCoach' => $coach
    ];
}

function biwenger_fantasy_lineup_payload(array $draft, array $context): array
{
    $rules = $context['rules'];
    $type = $draft['formationName'] ?? null;
    if (!is_string($type) || !in_array($type, $rules['formations'], true)) throw new DomainException('La formación no está permitida en esta liga.');
    [$defenders, $midfield, $forwards] = array_map('intval', explode('-', $type));
    $positions = ['PT', ...array_fill(0, $defenders, 'DF'), ...array_fill(0, $midfield, 'MC'), ...array_fill(0, $forwards, 'DL')];
    $players = $draft['playerIds'] ?? [];
    if (!is_array($players) || count($players) !== 11) throw new DomainException('Selecciona los 11 titulares.');
    $totalValue = $rules['fixedCost'];
    $selected = [];
    $clubs = [];
    $select = static function ($value, string $position) use ($context, $rules, &$selected, &$clubs, &$totalValue): int {
        $id = biwenger_fantasy_id($value);
        $player = $id !== null ? ($context['players'][$id] ?? null) : null;
        if (!($player['selectable'] ?? false)) throw new DomainException('Hay un jugador que no está disponible para esta jornada.');
        if (isset($selected[$id])) throw new DomainException('No puedes alinear al mismo jugador dos veces.');
        if (!in_array($position, $rules['multiPosition'] ? $player['positions'] : [$player['position']], true)) {
            throw new DomainException($player['name'] . ' no puede jugar en esa posición.');
        }
        $selected[$id] = $position;
        $totalValue += $player['marketValue'];
        $club = $player['teamId'];
        $clubs[$club] = ($clubs[$club] ?? 0) + 1;
        if ($rules['maxPlayersPerClub'] !== null && $clubs[$club] > $rules['maxPlayersPerClub']) {
            throw new DomainException('La alineación supera el máximo de jugadores del mismo club.');
        }
        return (int)$id;
    };
    $lineup = ['type' => $type, 'playersID' => array_map($select, array_values($players), $positions)];
    $starters = $selected;
    $priorIds = $rules['previousPlayerIds'];
    if ($priorIds && $rules['maxChanges'] !== null
        && max(count($priorIds), 11) - count(array_intersect(array_keys($starters), $priorIds)) > $rules['maxChanges']) {
        throw new DomainException('El once supera el número de cambios permitidos respecto a la jornada anterior.');
    }
    $lineup['reservesID'] = [];
    $reserves = $draft['substituteIds'] ?? [];
    if (!is_array($reserves) || array_diff(array_keys($reserves), ['PT', 'DF', 'MC', 'DL'])) {
        throw new DomainException('Los suplentes deben indicar una posición válida.');
    }
    foreach (['PT', 'DF', 'MC', 'DL'] as $position) {
        $value = $reserves[$position] ?? null;
        if ($value !== null && $value !== '' && !$rules['reservesEnabled']) throw new DomainException('La liga no permite suplentes.');
        if ($rules['reservesEnabled']) $lineup['reservesID'][] = $value === null || $value === '' ? null : $select($value, $position);
    }
    if (count($selected) + $rules['fixedPlayerCount'] > $rules['maxPlayers']) throw new DomainException('La alineación supera el máximo de jugadores.');
    if ($totalValue > $rules['budget']) throw new DomainException('La alineación supera el presupuesto actual de la liga.');
    foreach (['captain' => 'capitán', 'striker' => 'ariete'] as $role => $label) {
        $value = $draft[$role . 'Id'] ?? null;
        if ($value === null || $value === '') continue;
        $id = biwenger_fantasy_id($value);
        $limit = $rules[$role . 'MaxValue'];
        $allowed = $rules[$role . 'Positions'];
        if ($id === null || !$rules[$role . 'Enabled'] || !isset($starters[$id])
            || ($limit !== null && $context['players'][$id]['marketValue'] > $limit)
            || ($allowed !== null && !in_array($starters[$id], $allowed, true))) {
            throw new DomainException('El jugador seleccionado no puede ser ' . $label . ' según las reglas de la liga.');
        }
        $lineup[$role] = (int)$id;
    }
    if (isset($lineup['captain'], $lineup['striker']) && $lineup['captain'] === $lineup['striker']) {
        throw new DomainException('El capitán y el ariete deben ser jugadores distintos.');
    }
    if ($context['preservedCoach'] !== null) $lineup['coach'] = (int)$context['preservedCoach']['id'];
    return $lineup;
}
