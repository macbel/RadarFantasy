<?php
declare(strict_types=1);

function biwenger_fantasy_source_signals(
    array $players,
    string $competition,
    int $roundNumber,
    int $timeoutSeconds,
    array $headers,
    bool $strictTls,
    string $dbDir
): array {
    $result = ['signals' => (object)[], 'sources' => []];
    if (!in_array(slugify($competition), ['la-liga', 'laliga', 'laliga-ea-sports'], true)
        || $roundNumber < 1 || $roundNumber > 38 || !$players) {
        return $result;
    }

    $publicHeaders = array_values(array_filter($headers, static function ($header): bool {
        return is_string($header) && preg_match('/^(?:Accept|Accept-Language|User-Agent): [^\r\n]*$/iD', $header) === 1;
    }));
    $now = new DateTimeImmutable('now', new DateTimeZone('Europe/Madrid'));
    $season = (int)$now->format('Y') - ((int)$now->format('n') < 7 ? 1 : 0);
    $cacheDir = rtrim($dbDir, '/\\') . '/fantasy-lineups-v1-' . $season . '-' . $roundNumber;
    $sources = [
        'ff' => ['name' => 'FutbolFantasy', 'url' => 'https://www.futbolfantasy.com/laliga/posibles-alineaciones/' . $roundNumber],
        'jp' => ['name' => 'Jornada Perfecta', 'url' => 'https://www.jornadaperfecta.com/onces-posibles/?round=' . $roundNumber]
    ];
    $indexes = $matches = [];
    foreach ($sources as $provider => $source) $indexes[$source['url']] = $provider;
    $fetch = static function (array $urls, bool $isIndex) use ($roundNumber, $season, $timeoutSeconds, $publicHeaders, $strictTls, $cacheDir): array {
        return biwenger_fantasy_fetch_source_pages($urls, $isIndex, $roundNumber, $season, min(6, max(1, $timeoutSeconds)), $publicHeaders, $strictTls, $cacheDir);
    };
    $indexPages = $fetch($indexes, true);
    $ownedTeams = [];
    foreach ($players as $player) {
        foreach (biwenger_fantasy_team_keys((string)($player['team'] ?? ''), (int)($player['teamId'] ?? 0)) as $key) {
            $ownedTeams[$key] = true;
        }
    }
    foreach ($sources as $provider => $source) {
        foreach ($indexPages[$source['url']]['data'] as $url => $teams) {
            if (array_intersect_key(array_fill_keys($teams, true), $ownedTeams)) $matches[$url] = $provider;
        }
    }

    $matchPages = $fetch($matches, false);
    $signals = [];
    foreach ($sources as $provider => $source) {
        $index = $indexPages[$source['url']];
        $rows = [];
        $fixtures = $read = 0;
        foreach ($matches as $url => $matchProvider) {
            if ($matchProvider !== $provider) continue;
            $fixtures++;
            $match = $matchPages[$url];
            if ($match['status'] === 'ok') $read++;
            array_push($rows, ...$match['data']);
        }
        $bonuses = biwenger_fantasy_match_source_players($players, $rows);
        foreach ($bonuses as $id => $bonus) $signals[$id] = round(($signals[$id] ?? 0) + $bonus, 1);
        $result['sources'][] = $source + [
            'matched' => count($bonuses),
            'fixtures' => $fixtures,
            'fixturesRead' => $read,
            'status' => $index['status'] !== 'ok' ? $index['status'] : ($read < $fixtures ? ($rows ? 'partial' : 'unavailable') : 'ok')
        ];
    }
    $result['signals'] = (object)$signals;
    return $result;
}

function biwenger_fantasy_fetch_source_pages(
    array $urls,
    bool $isIndex,
    int $round,
    int $season,
    int $timeout,
    array $headers,
    bool $strictTls,
    string $cacheDir
): array {
    $pages = $pending = $paths = [];
    foreach ($urls as $url => $provider) {
        $path = $cacheDir . '/' . hash('sha256', $url) . '.json';
        $cached = read_json_file($path, []);
        $ttl = ($cached['status'] ?? '') === 'ok' ? 600 : 45;
        if (($cached['updatedAt'] ?? 0) >= time() - $ttl && is_array($cached['data'] ?? null)) {
            $pages[$url] = $cached;
            continue;
        }
        $paths[$url] = $path;
        $pending[$url] = $provider;
    }
    // FutbolFantasy match pages are large. Bound the number retained in memory in each batch.
    foreach (array_chunk($pending, 4, true) as $batch) {
        $documents = http_get_text_many(array_keys($batch), $timeout, $headers, $strictTls);
        foreach ($batch as $url => $provider) {
            $html = $documents[$url] ?? null;
            $page = $html === null ? ['status' => 'unavailable', 'data' => []]
                : biwenger_fantasy_parse_source_page($html, $provider, $isIndex, $round, $season);
            $page['updatedAt'] = time();
            $pages[$url] = $page;
            write_json_file($paths[$url], $page);
        }
        unset($documents);
    }
    return $pages;
}

function biwenger_fantasy_team_keys(string $name, int $id = 0): array
{
    $name = slugify($name);
    $name = [
        'deportivo-alaves' => 'alaves', 'athletic-club' => 'athletic',
        'athletic-bilbao' => 'athletic', 'atletico-de-madrid' => 'atletico',
        'atletico-madrid' => 'atletico', 'fc-barcelona' => 'barcelona',
        'real-betis' => 'betis', 'celta-de-vigo' => 'celta', 'rc-celta' => 'celta',
        'deportivo-la-coruna' => 'deportivo', 'rc-deportivo' => 'deportivo',
        'rayo' => 'rayo-vallecano', 'racing-de-santander' => 'racing',
        'racing-santander' => 'racing', 'real-racing-club' => 'racing'
    ][$name] ?? $name;
    return array_values(array_filter([$name === '' ? '' : 'team:' . $name, $id > 0 ? 'id:' . $id : '']));
}

function biwenger_fantasy_parse_source_page(string $html, string $provider, bool $isIndex, int $round, int $season): array
{
    $page = ['status' => 'unavailable', 'data' => []];
    if ($html === '' || !class_exists(DOMDocument::class)) return $page;
    $dom = new DOMDocument();
    if (!@$dom->loadHTML('<?xml encoding="UTF-8">' . $html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING)) return $page;
    $xpath = new DOMXPath($dom);
    $ff = $provider === 'ff';
    if ($isIndex) {
        $label = $xpath->evaluate($ff ? 'string((//h1)[1])' : 'string((//*[@data-jp-ui-fixtures-title-round])[1])');
    } else {
        $label = $xpath->evaluate($ff ? 'string((//*[contains(@class,"partido-fase")])[1])' : 'string((//title)[1])');
    }
    if (!preg_match('/\bJornada\s*(\d+)\b/iu', $label, $number)) return $page;
    if ($round !== (int)$number[1]) return ['status' => 'different-round', 'data' => []];

    $seasonLabel = $xpath->evaluate($ff && !$isIndex
        ? 'string((//*[contains(@class,"partido-competicion")]/strong)[1])'
        : 'concat(string((//title)[1]), " ", string((//meta[@name="description"]/@content)[1]))');
    if ($isIndex && !$ff) {
        $seasonLabel .= $xpath->evaluate('string((//*[@data-jp-ui-fixtures-title-round]/parent::h1/preceding-sibling::*[1])[1])');
    }
    if (!preg_match('/\b(20\d{2})\s*\/\s*(\d{2}(?:\d{2})?)\b/', $seasonLabel, $years)) return $page;
    if ((int)$years[1] !== $season || (int)$years[2] % 100 !== ($season + 1) % 100) {
        return ['status' => 'different-season', 'data' => []];
    }

    $data = $isIndex ? biwenger_fantasy_parse_source_index($xpath, $ff)
        : ($ff ? biwenger_fantasy_parse_ff_lineups($xpath) : biwenger_fantasy_parse_jp_lineups($xpath));
    if (!$data) return $page;
    $teams = $isIndex ? [] : array_unique(array_map(static fn(array $entry): string => $entry['team'][0], $data));
    return ['status' => !$isIndex && count($teams) !== 2 ? 'partial' : 'ok', 'data' => $data];
}

function biwenger_fantasy_parse_source_index(DOMXPath $xpath, bool $ff): array
{
    $selector = $ff ? '//section[contains(@class,"proxjornada")]//div[contains(@class,"partido-container")]/a'
        : '//a[contains(@class,"jp-ui-fixture-card__link")]';
    $allowed = $ff ? '~^https://www\.futbolfantasy\.com/partidos/\d+-[a-z0-9-]+$~D'
        : '~^https://www\.jornadaperfecta\.com/partido/\d+/[a-z0-9-]+/?$~D';
    $matches = [];
    foreach ($xpath->query($selector) as $link) {
        $url = $link->getAttribute('href');
        if (!preg_match($allowed, $url)) continue;
        $teams = [];
        foreach ($xpath->query($ff ? './img[@alt]' : './/div[contains(@class,"jp-ui-fixture-card__crest")]/img[@alt]', $link) as $badge) {
            $teamId = $ff ? 0 : biwenger_fantasy_jp_biwenger_id($badge->getAttribute('src'), 't');
            $keys = biwenger_fantasy_team_keys($badge->getAttribute('alt'), $teamId);
            if ($keys) $teams[] = $keys;
        }
        if (count($teams) === 2) $matches[$url] = array_merge(...$teams);
    }
    return $matches;
}

function biwenger_fantasy_parse_ff_lineups(DOMXPath $xpath): array
{
    $rows = [];
    foreach ($xpath->query('//*[contains(@class,"match-p11-side") and @data-match-p11-team]') as $side) {
        $role = preg_match('/\brow-local\b/', $side->getAttribute('class')) ? 'local' : 'visitante';
        $teamName = $xpath->evaluate('string((//*[contains(@class,"resultado")]//*[contains(concat(" ",normalize-space(@class)," ")," equipo ") and contains(concat(" ",normalize-space(@class)," ")," ' . $role . ' ")]//*[contains(@class,"nombre")])[1])');
        $team = biwenger_fantasy_team_keys($teamName);
        if (!$team) continue;
        $lineup = [];
        $providerTeamId = (int)$side->getAttribute('data-match-p11-team');
        $cards = './/*[@data-onceff="titular"] | //*[contains(@class,"match-p11-suplentes-side") and @data-match-p11-team="' . $providerTeamId . '"]//*[@data-onceff="suplente"]';
        foreach ($xpath->query($cards, $side) as $entry) {
            $card = $xpath->query('./a[contains(@class,"camiseta")]', $entry)->item(0);
            if (!$card) continue;
            $primary = $xpath->query('./*[contains(@class,"juggadores")]/a[contains(concat(" ",normalize-space(@class)," ")," pos-0 ")]', $entry)->item(0);
            // In a contested slot the shirt opens a popup and the primary name carries the profile URL.
            $profile = $primary ?? $card;
            if (!preg_match('~^https://www\.futbolfantasy\.com/jugadores/([a-z0-9-]+)(?:/|$)~',
                $profile->getAttribute('href'), $url)) continue;
            $starter = $entry->getAttribute('data-onceff') === 'titular';
            $name = $xpath->evaluate('string((.//*[contains(@class,"truncate-name")])[1])', $profile);
            $fullName = $xpath->evaluate('string((.//img[contains(@class,"fotozoom") and @alt])[1]/@alt)', $card);
            $probability = biwenger_fantasy_source_probability($card->getAttribute('data-probabilidad'), $starter ? 85.0 : 50.0);
            $lineup[] = ['team' => $team, 'slug' => $url[1], 'names' => [$name, $fullName], 'id' => 0,
                'starter' => $starter, 'bonus' => $starter ? biwenger_fantasy_starter_bonus($probability) : ($probability <= 25.0 ? -4.0 : 0.0)];
        }
        if (count(array_filter($lineup, static fn(array $entry): bool => $entry['starter'])) === 11) {
            array_push($rows, ...$lineup);
        }
    }
    return $rows;
}

function biwenger_fantasy_parse_jp_lineups(DOMXPath $xpath): array
{
    $rows = [];
    foreach ($xpath->query('//*[contains(concat(" ",normalize-space(@class)," ")," campo-futbol ")]') as $pitch) {
        $badge = $xpath->query('.//*[contains(@class,"escudo-equipo-alineacion")]/img[@title]', $pitch)->item(0);
        if (!$badge) continue;
        $team = biwenger_fantasy_team_keys($badge->getAttribute('title'), biwenger_fantasy_jp_biwenger_id($badge->getAttribute('src'), 't'));
        if (!$team) continue;
        $lineup = [];
        foreach ($xpath->query('.//*[contains(concat(" ",normalize-space(@class)," ")," campo-fila ")]/a[contains(concat(" ",normalize-space(@class)," ")," player ")]', $pitch) as $card) {
            if (!preg_match('~^https://www\.jornadaperfecta\.com/jugador/([a-z0-9-]+)/?$~D', $card->getAttribute('href'), $url)) continue;
            $face = $xpath->query('./img[contains(concat(" ",normalize-space(@class)," ")," face ")]', $card)->item(0);
            $id = $face ? biwenger_fantasy_jp_biwenger_id($face->getAttribute('src'), 'p') : 0;
            $probability = biwenger_fantasy_source_probability($xpath->evaluate('string((./*[contains(@class,"percent-budget")])[1])', $card), 100.0);
            $lineup[] = ['team' => $team, 'slug' => $url[1], 'names' => [$face ? $face->getAttribute('alt') : ''],
                'id' => $id, 'bonus' => biwenger_fantasy_starter_bonus($probability)];
        }
        if (count($lineup) === 11) array_push($rows, ...$lineup);
    }
    return $rows;
}

function biwenger_fantasy_jp_biwenger_id(string $url, string $type): int
{
    return preg_match('~^https://cdn\.biwenger\.com/i/' . $type . '/([1-9]\d*)\.(?:png|webp)$~D', $url, $id)
        ? (int)$id[1] : 0;
}

function biwenger_fantasy_source_probability(string $label, float $default): float
{
    $label = trim($label, "% \t\r\n");
    return is_numeric($label) ? max(0.0, min(100.0, (float)$label)) : $default;
}

function biwenger_fantasy_starter_bonus(float $probability): float
{
    return $probability < 50.0 ? 0.0 : round(5 + ($probability - 50) * 0.18, 1);
}

function biwenger_fantasy_match_source_players(array $players, array $rows): array
{
    $identities = $byId = [];
    foreach ($players as $player) {
        $id = (int)($player['id'] ?? 0);
        if ($id <= 0) continue;
        $team = biwenger_fantasy_team_keys((string)($player['team'] ?? ''), (int)($player['teamId'] ?? 0));
        $byId[$id] = $team;
        foreach ($team as $key) {
            $slug = slugify((string)($player['slug'] ?? ''));
            $name = slugify((string)($player['name'] ?? ''));
            if ($slug !== '') $identities[$key]['slug'][$slug][$id] = true;
            if ($name !== '') $identities[$key]['name'][$name][$id] = true;
        }
    }
    $bonuses = $seen = [];
    foreach ($rows as $row) {
        $id = (int)$row['id'];
        if ($id > 0) {
            if (!array_intersect($row['team'], $byId[$id] ?? [])) continue;
        } else {
            $bySlug = $byName = [];
            foreach ($row['team'] as $key) {
                $bySlug += $identities[$key]['slug'][$row['slug']] ?? [];
                // Editorial slugs often agree with the short display name even when an image
                // uses the full name.
                foreach (array_merge([$row['slug']], $row['names']) as $name) {
                    $byName += $identities[$key]['name'][slugify($name)] ?? [];
                }
            }
            $candidates = $bySlug ?: $byName;
            if (count($candidates) !== 1) continue;
            $id = (int)array_key_first($candidates);
            if ($bySlug && $byName && !isset($byName[$id])) continue;
        }
        // A conflicting club ID outweighs a textual match.
        $rowTeamIds = preg_grep('/^id:/', $row['team']);
        $playerTeamIds = preg_grep('/^id:/', $byId[$id]);
        if ($rowTeamIds && $playerTeamIds && !array_intersect($rowTeamIds, $playerTeamIds)) continue;
        if (isset($seen[$id])) {
            unset($bonuses[$id]);
        } else {
            $bonuses[$id] = (float)$row['bonus'];
        }
        $seen[$id] = true;
    }
    return $bonuses;
}
