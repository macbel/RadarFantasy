<?php
declare(strict_types=1);
require __DIR__ . '/../api/biwenger-fantasy-team.php';

function fantasy_test(bool $condition, string $message): void
{
    if (!$condition) throw new RuntimeException($message);
}

function fantasy_expect_rejected(callable $fn, string $message): void
{
    try {
        $fn();
    } catch (DomainException $error) {
        fantasy_test(str_contains($error->getMessage(), $message), $error->getMessage());
        return;
    }
    throw new RuntimeException('Expected validation failure: ' . $message);
}

fantasy_test(biwenger_fantasy_mode(['type' => 'ultra', 'marketMode' => 'fantasy']) === true, 'Fantasy market flag');
fantasy_test(biwenger_fantasy_mode(['marketMode' => 'classic']) === false, 'Classic market flag');
fantasy_test(biwenger_fantasy_mode(['type' => 'premium']) === null, 'Unknown mode');

$settings = ['budget' => 130000000, 'lineupReserves' => true, 'lineupCoach' => true, 'lineupCaptain' => true,
    'lineupCaptainMaxValue' => 12, 'lineupCaptainPositions' => [3], 'lineupStriker' => true, 'lineupStrikerMaxValue' => 20,
    'lineupAllowExtra' => true, 'lineupMaxClubPlayers' => 2, 'lineupMultiPos' => true, 'teamMaxSize' => 13, 'lineupChanges' => 2];
$rules = biwenger_fantasy_rules($settings, ['balance' => 127000000]);
fantasy_test($rules['budget'] === 127000000 && $rules['maxPlayers'] === 13 && in_array('5-1-4', $rules['formations'], true), 'League budget and formations');
fantasy_test($rules['captainMaxValue'] === 12000000 && $rules['strikerMaxValue'] === 20000000, 'Role limits in currency units');

$round = biwenger_fantasy_round(['rounds' => [
    ['id' => 2100, 'short' => 'J16', 'status' => 'finished'],
    ['id' => 2199, 'short' => 'J12', 'part' => 2, 'status' => 'pending'],
    ['id' => 2101, 'short' => 'J17', 'name' => 'Jornada 17', 'status' => 'pending']
]], 'ignore');
fantasy_test($round === ['id' => 2101, 'name' => 'Jornada 17', 'number' => 17, 'previousId' => 2100], 'Editable round uses round ID, not round number');

$data = ['playersById' => [], 'teamsById' => []];
$positions = [1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 1, 2];
foreach ($positions as $index => $position) {
    $id = $index + 1;
    $team = 1 + intdiv($index, 2);
    $data['playersById'][$id] = ['id' => $id, 'name' => 'Jugador ' . $id, 'position' => $position,
        'teamID' => $team, 'price' => 6000000, 'fantasyPrice' => 10000000];
    $data['teamsById'][$team] = ['name' => 'Club ' . $team];
}
$raw = ['type' => '4-4-2', 'playersID' => range(1, 11), 'reservesID' => [12, null, null, null], 'captain' => 6, 'striker' => 11];
$draft = biwenger_fantasy_read_lineup($raw);
$draft['substituteIds'] = (array)$draft['substituteIds'];
$fixed = biwenger_fantasy_players($data, $settings, [], $draft);
$variable = biwenger_fantasy_players($data, array_replace($settings, ['marketValues' => 'variable']), [], $draft);
$restricted = biwenger_fantasy_players($data, $settings, ['playerUsage' => [12 => '3/3', 13 => '3/3']], $draft);
fantasy_test($fixed[1]['marketValue'] === 10000000 && $variable[1]['marketValue'] === 6000000, 'Fixed and variable catalog prices');
fantasy_test($restricted[12]['selectable'] === false && !isset($restricted[13]), 'Season quotas prevent selection');
fantasy_test(biwenger_fantasy_previous_players(['league' => ['currentUser' => ['id' => 17, 'lineup' => $raw]]], 17)
    === array_map('strval', range(1, 11)), 'Read previous starters for change cap');

$rules['fixedCost'] = 7000000;
$rules['fixedPlayerCount'] = 1;
$rules['previousPlayerIds'] = array_map('strval', range(1, 11));
$ctx = ['rules' => $rules, 'players' => $fixed, 'preservedCoach' => ['id' => '50']];
$accepted = biwenger_fantasy_lineup_payload($draft, $ctx);
fantasy_test($accepted === $raw + ['coach' => 50], 'Save request matches Biwenger lineup field and positional reserve ordering');
fantasy_test(biwenger_fantasy_confirmed_lineup($accepted + ['date' => 1797500000], $accepted), 'Compare the submitted lineup with the provider response');
fantasy_test(!biwenger_fantasy_confirmed_lineup(array_replace($accepted, ['striker' => 10]), $accepted), 'A success date cannot confirm a different lineup');
fantasy_expect_rejected(fn() => biwenger_fantasy_lineup_payload(array_replace($draft, ['captainId' => '11']), $ctx), 'capitán');
fantasy_expect_rejected(fn() => biwenger_fantasy_lineup_payload($draft, array_replace($ctx,
    ['rules' => array_replace($rules, ['budget' => 126999999])])), 'presupuesto');
fantasy_expect_rejected(fn() => biwenger_fantasy_lineup_payload($draft, array_replace($ctx,
    ['rules' => array_replace($rules, ['maxPlayers' => 12])])), 'máximo de jugadores');
fantasy_expect_rejected(fn() => biwenger_fantasy_lineup_payload($draft, array_replace($ctx, ['players' => $restricted])), 'no está disponible');
fantasy_expect_rejected(fn() => biwenger_fantasy_lineup_payload($draft, array_replace($ctx,
    ['rules' => array_replace($rules, ['previousPlayerIds' => array_map('strval', range(3, 13)), 'maxChanges' => 1])])), 'número de cambios');
fantasy_expect_rejected(fn() => biwenger_fantasy_lineup_payload($draft, array_replace($ctx,
    ['rules' => array_replace($rules, ['maxPlayersPerClub' => 1])])), 'mismo club');

echo "Biwenger Fantasy team and submission validation passed.\n";
