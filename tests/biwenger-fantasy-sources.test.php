<?php
declare(strict_types=1);

require_once __DIR__ . '/../api/biwenger-fantasy-sources.php';

$source = str_replace("\r\n", "\n", file_get_contents(__DIR__ . '/../api/index.php'));
foreach (['normalize_text', 'slugify'] as $name) {
    $start = strpos($source, "function $name(");
    if ($start === false) throw new RuntimeException("Falta la función $name");
    $end = strpos($source, "\nfunction ", $start + 1);
    if ($end === false) throw new RuntimeException("No se pudo aislar $name");
    eval(substr($source, $start, $end - $start));
}

function check_fantasy_source(bool $pass, string $message): void
{
    if (!$pass) throw new RuntimeException($message);
}

$result = biwenger_fantasy_source_signals([['id' => 1]], 'segunda', 17, 1, [], true, '');
check_fantasy_source(json_encode($result) === '{"signals":{},"sources":[]}', 'Otras competiciones no deben consultar LaLiga.');

$ffIndex = <<<'HTML'
<title>Alineaciones Probables de LaLiga 2026/27 - Jornada 17</title>
<h1>Alineaciones Probables de LaLiga - Jornada 17</h1>
<section class="mod proxjornada">
  <div class="partido-container"><a href="https://www.futbolfantasy.com/partidos/22618-sevilla-racing"><img alt="Sevilla"><img alt="Racing"></a></div>
  <div class="partido-container"><a href="https://www.futbolfantasy.com.invalid/partidos/22618-sevilla-racing"><img alt="Sevilla"><img alt="Racing"></a></div>
</section>
HTML;
$index = biwenger_fantasy_parse_source_page($ffIndex, 'ff', true, 17, 2026);
check_fantasy_source($index['status'] === 'ok' && count($index['data']) === 1, 'Solo la ficha del dominio de la fuente es válida.');
check_fantasy_source(biwenger_fantasy_parse_source_page($ffIndex, 'ff', true, 16, 2026)['status'] === 'different-round', 'Una jornada distinta no aporta señales.');
check_fantasy_source(biwenger_fantasy_parse_source_page($ffIndex, 'ff', true, 17, 2025)['status'] === 'different-season', 'Una temporada distinta no aporta señales.');

$ffStart = <<<'HTML'
<div class="partido-competicion"><strong>LaLiga 2026/27</strong><span class="partido-fase">Jornada 17</span></div>
<div class="resultado"><div class="equipo local"><span class="nombre">Sevilla</span></div></div>
<div class="match-p11-side row-local" data-match-p11-team="17">
  <div data-onceFF="titular">
    <a class="camiseta" data-probabilidad="70%" href="#"></a>
    <div class="juggadores">
      <a class="juggador pos-0" href="https://www.futbolfantasy.com/jugadores/lucas-stassin/laliga-26-27"><span class="truncate-name">Stassin</span></a>
      <a class="juggador pos-1" href="https://www.futbolfantasy.com/jugadores/otro-rival/laliga-26-27"><span class="truncate-name">Otro</span></a>
    </div>
  </div>
HTML;
$ffEnd = <<<'HTML'
</div>
<div class="match-p11-suplentes-side local" data-match-p11-team="17">
  <div data-onceFF="suplente"><a class="camiseta" data-probabilidad="10%" href="https://www.futbolfantasy.com/jugadores/suplente/laliga-26-27"></a></div>
</div>
HTML;
$ff = $ffStart;
for ($i = 1; $i <= 10; $i++) {
    $ff .= "<div data-onceFF=\"titular\"><a class=\"camiseta\" href=\"https://www.futbolfantasy.com/jugadores/player-$i/laliga-26-27\"></a></div>";
}
$ff .= $ffEnd;
$page = biwenger_fantasy_parse_source_page($ff, 'ff', false, 17, 2026);
check_fantasy_source($page['status'] === 'partial' && count($page['data']) === 12, 'La alineación principal admite las dudas como posiciones y separa el banquillo.');
check_fantasy_source(!biwenger_fantasy_parse_source_page($ffStart . $ffEnd, 'ff', false, 17, 2026)['data'], 'Una alineación incompleta no debe generar señales.');
$players = [
    ['id' => 43264, 'name' => 'Stassin', 'slug' => 'stassin', 'team' => 'Sevilla', 'teamId' => 17],
    ['id' => 99, 'name' => 'Stassin', 'slug' => 'stassin-2', 'team' => 'Valencia', 'teamId' => 18],
    ['id' => 31, 'name' => 'Suplente', 'slug' => 'suplente', 'team' => 'Sevilla', 'teamId' => 17],
    ['id' => 32, 'name' => 'Ausente', 'slug' => 'ausente', 'team' => 'Sevilla', 'teamId' => 17]
];
check_fantasy_source(biwenger_fantasy_match_source_players($players, $page['data']) === [43264 => 8.6, 31 => -4.0],
    'Debe cruzarse por club y nombre, y distinguir el banquillo explícito de un jugador ausente del documento.');
$ambiguous = $players;
$ambiguous[] = ['id' => 33, 'name' => 'Stassin', 'slug' => 'stassin-b', 'team' => 'Sevilla', 'teamId' => 17];
check_fantasy_source(!isset(biwenger_fantasy_match_source_players($ambiguous, $page['data'])[43264]),
    'Un nombre compartido por dos jugadores del mismo equipo queda sin señal.');

$jp = <<<'HTML'
<title>Sevilla - Racing | Alineaciones probables Jornada 17</title>
<meta name="description" content="Alineaciones probables de la temporada 2026/2027">
<div class="campo-futbol lineas-5">
  <div class="escudo-equipo-alineacion"><img src="https://cdn.biwenger.com/i/t/17.png" title="Sevilla"></div>
  <div class="campo-fila"><a class="player alternative-border" href="https://www.jornadaperfecta.com/jugador/un-alias">
    <img class="face" src="https://cdn.biwenger.com/i/p/43264.png" alt="Alias"><div class="percent-budget">60</div>
  </a></div>
HTML;
for ($i = 1; $i <= 10; $i++) {
    $jp .= "<div class=\"campo-fila\"><a class=\"player\" href=\"https://www.jornadaperfecta.com/jugador/player-$i\"><img class=\"face\" src=\"https://cdn.biwenger.com/i/p/$i.png\"></a></div>";
}
$jp .= '</div>';
$page = biwenger_fantasy_parse_source_page($jp, 'jp', false, 17, 2026);
check_fantasy_source($page['status'] === 'partial' && count($page['data']) === 11, 'Jornada Perfecta debe entregar solo el once en el campo.');
check_fantasy_source(biwenger_fantasy_match_source_players($ambiguous, $page['data']) === [43264 => 6.8],
    'El identificador de Biwenger debe resolver un alias cuando el equipo concuerda.');
$ambiguous[0]['teamId'] = 999;
check_fantasy_source(!biwenger_fantasy_match_source_players($ambiguous, $page['data']),
    'Un identificador de club contradictorio impide el cruce.');

echo "Fuentes de alineaciones de Biwenger verificadas.\n";
