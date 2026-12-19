const fs = require("fs");
const vm = require("vm");

const storageMemory = new Map();
const context = {
  console,
  window: {
    localStorage: {
      getItem: (key) => storageMemory.has(key) ? storageMemory.get(key) : null,
      setItem: (key, value) => storageMemory.set(key, String(value)),
      removeItem: (key) => storageMemory.delete(key)
    }
  }
};

vm.createContext(context);
vm.runInContext(fs.readFileSync("data.js", "utf8"), context);

const appCode = fs.readFileSync("app.js", "utf8").replace(
  /\n(?:void\s+)?init\(\);\s*$/,
  `
const sample = [
  "Oihan Sancet - Athletic - MC - 12.300.000",
  "Ante Budimir - Osasuna - DL - 9.800.000",
  "Pepelu - Valencia - MC - 5.900.000"
].join("\\n");

if (parseCurrencyInput("5.500.000 €") !== 5500000
  || parseCurrencyInput("5,5 M") !== 5500000
  || parseCurrencyInput("750 mil") !== 750000) {
  throw new Error("Currency input parsing changed sale amounts");
}

const signatureA = biwengerImportSignature("market", { players: [
  { biwengerPlayerId: 2, price: 2000000, ownerId: 8 },
  { biwengerPlayerId: 1, price: 1000000, ownerId: 7 }
] });
const signatureSame = biwengerImportSignature("market", { players: [
  { biwengerPlayerId: 1, price: 1000000, ownerId: 7 },
  { biwengerPlayerId: 2, price: 2000000, ownerId: 8 }
] });
const signatureChanged = biwengerImportSignature("market", { players: [
  { biwengerPlayerId: 1, price: 1100000, ownerId: 7 },
  { biwengerPlayerId: 2, price: 2000000, ownerId: 8 }
] });
if (signatureA !== signatureSame || signatureA === signatureChanged) {
  throw new Error("Incremental sync signatures must ignore ordering and detect market changes");
}

state.players = parseMarketText(sample);
const favoriteSample = hydrateImportedPlayers([{
  id: "favorite-sample",
  biwengerPlayerId: 9876,
  name: "Jugador seguido",
  team: "Equipo A",
  position: "DL",
  price: 5000000,
  watchStatus: { inMarket: true, marketSellerType: "rival", marketOwnerName: "Rival A", salePrice: 5500000, clauseAvailable: true, clause: 9000000 }
}])[0];
state.favorites = [favoriteStoredPlayer(favoriteSample)];
const favoriteStatus = favoriteWatchStatus(favoriteSample);
if (favoritePlayerKey(favoriteSample) !== "biwenger:9876" || !favoriteStatus.inMarket || !favoriteStatus.clauseAvailable || favoriteStatus.sellerName !== "Rival A") {
  throw new Error("Favorite identity or Biwenger market/clause status normalization failed");
}
if (!renderFavoriteButton(favoriteSample).includes("Quitar de favoritos")) {
  throw new Error("Favorite players must render an active star control");
}
state.favorites = [];
const analyzed = state.players
  .map((player) => analyzePlayer(player, state.players))
  .sort((a, b) => b.recommendation - a.recommendation);

if (analyzed.length !== 3) {
  throw new Error("Expected 3 analyzed players");
}

if (!analyzed.every((player) => Number.isInteger(player.recommendation))) {
  throw new Error("Recommendation score must be an integer");
}

if (!analyzed[0].name || analyzed[0].recommendation < analyzed[2].recommendation) {
  throw new Error("Players are not ranked correctly");
}

const previousMaximumBid = state.finance.maximumBid;
const previousOperations = state.biwengerOperations;
state.finance.maximumBid = 6000000;
state.biwengerOperations = { offers: [] };
const budgetPlayers = hydrateImportedPlayers([
  {
    id: "expensive-star",
    name: "Estrella cara",
    team: "Francia",
    position: "DL",
    price: 25000000,
    biwengerValue: 25000000,
    starter: 96,
    form: 94,
    asScore: 94,
    sofascore: 94,
    stats: 94,
    risk: "low",
    sourceStatus: "live",
    dataConfidence: 94,
    sourceSummary: {
      recentMatches: [
        { provider: "biwenger", points: { biwenger: 10, mixed: 10 }, minutes: 90 },
        { provider: "biwenger", points: { biwenger: 8, mixed: 8 }, minutes: 88 },
        { provider: "biwenger", points: { biwenger: 9, mixed: 9 }, minutes: 90 }
      ]
    }
  },
  {
    id: "affordable-fit",
    name: "Pujable util",
    team: "Francia",
    position: "MC",
    price: 4500000,
    biwengerValue: 4500000,
    starter: 70,
    form: 68,
    asScore: 68,
    sofascore: 68,
    stats: 68,
    risk: "low",
    sourceStatus: "live",
    dataConfidence: 82,
    sourceSummary: {
      recentMatches: [
        { provider: "biwenger", points: { biwenger: 5, mixed: 5 }, minutes: 72 },
        { provider: "biwenger", points: { biwenger: 6, mixed: 6 }, minutes: 90 },
        { provider: "biwenger", points: { biwenger: 4, mixed: 4 }, minutes: 66 }
      ]
    }
  }
]);
const budgetAnalyzed = budgetPlayers
  .map((player) => analyzePlayer(player, budgetPlayers))
  .sort((a, b) => b.recommendation - a.recommendation);
const expensiveStar = budgetAnalyzed.find((player) => player.id === "expensive-star");
const affordableFit = budgetAnalyzed.find((player) => player.id === "affordable-fit");
if (!expensiveStar?.exceedsMaximumBid || expensiveStar.recommendation > 44) {
  throw new Error("Maximum bid cap did not demote unaffordable player: " + JSON.stringify(expensiveStar));
}
if (!affordableFit || budgetAnalyzed[0].id !== "affordable-fit") {
  throw new Error("Affordable player should outrank unaffordable player: " + JSON.stringify(budgetAnalyzed));
}
state.finance.maximumBid = 0;
const zeroBidPlayer = analyzePlayer(affordableFit, budgetPlayers);
if (!zeroBidPlayer.exceedsMaximumBid || zeroBidPlayer.marketDecision.type !== "avoid" || zeroBidPlayer.marketDecision.recommendedBid !== 0) {
  throw new Error("Zero maximum bid must block all paid recommendations: " + JSON.stringify(zeroBidPlayer.marketDecision));
}
state.finance.maximumBid = Number(previousMaximumBid) === 0 ? null : previousMaximumBid;
state.biwengerOperations = previousOperations;

const noMinutesPlayers = hydrateImportedPlayers([
  {
    id: "no-minutes-forward",
    name: "Delantero sin minutos",
    team: "Equipo prueba",
    position: "DL",
    price: 4300000,
    starter: 59,
    form: 95,
    asScore: 80,
    sofascore: 80,
    stats: 80,
    risk: "low",
    sourceStatus: "live",
    dataConfidence: 90,
    sourceSummary: {
      recentMatches: [
        { provider: "biwenger", points: { biwenger: 0, mixed: 0 }, minutes: 0 },
        { provider: "biwenger", points: { biwenger: 0, mixed: 0 }, minutes: 0 },
        { provider: "biwenger", points: { biwenger: 0, mixed: 0 }, minutes: 0 }
      ]
    }
  }
]);
const noMinutesAnalyzed = analyzePlayer(noMinutesPlayers[0], noMinutesPlayers);
if (!noMinutesAnalyzed.recentForm.noRecentMinutes || noMinutesAnalyzed.marketDecision.type !== "avoid") {
  throw new Error("A player without recent minutes must be excluded regardless of form weight: " + JSON.stringify(noMinutesAnalyzed));
}
if (marketTopCandidates([noMinutesAnalyzed]).length !== 0) {
  throw new Error("Players marked avoid or without minutes must never enter the Top 5");
}
const decisionOrdered = [
  { id: "avoid-high", recommendation: 95, marketDecision: { type: "avoid" }, recentForm: {} },
  { id: "limited-low", recommendation: 60, marketDecision: { type: "limited" }, recentForm: {} }
].sort(compareMarketRecommendations);
if (decisionOrdered[0].id !== "limited-low") {
  throw new Error("Final market decision must take priority over raw score");
}

const previousFixtureCompetition = state.competition;
const previousLeagueFixtures = state.leagueFixtures;
const previousFinanceForCalendar = { ...state.finance };

if (!isBiwengerStaleEntityError(new Error("Biwenger no ha aceptado la peticion privada (HTTP 404): Entity not found"))
  || isBiwengerAuthenticationError(new Error("Biwenger no ha aceptado la peticion privada (HTTP 404): Entity not found"))
  || !isBiwengerAuthenticationError(new Error("Biwenger no ha aceptado la peticion privada (HTTP 401)"))
  || !isBiwengerRateLimitError(new Error("Biwenger no ha aceptado la peticion privada (HTTP 429): Too Many Requests"))) {
  throw new Error("Biwenger errors must distinguish expired entities from expired authentication");
}

const futureTimestamp = Math.floor(Date.now() / 1000) + 86400;
state.competition = "worldcup";
state.leagueFixtures = {
  events: [{
    id: "usa-next",
    timestamp: futureTimestamp,
    home: { name: "USA" },
    away: { name: "Bosnia & Herzegovina" }
  }]
};
const usaMatch = nextMatchForPlayer({ team: "Estados Unidos" });
if (!usaMatch || usaMatch.opponent?.name !== "Bosnia & Herzegovina") {
  throw new Error("National-team aliases must link Estados Unidos with USA fixtures");
}
const worldCupAliasPairs = [
  ["Jordania", "Jordan"],
  ["Nueva Zelanda", "New Zealand"],
  ["Arabia Saudita", "Saudi Arabia"],
  ["Sudáfrica", "South Africa"],
  ["Turquía", "Türkiye"],
  ["Chequia", "Czechia"],
  ["Curazao", "Curaçao"],
  ["Costa de Marfil", "Côte d'Ivoire"],
  ["Egipto", "Egypt"],
  ["Suiza", "Switzerland"],
  ["Congo (RDC)", "DR Congo"]
];
if (worldCupAliasPairs.some(([biwengerName, fixtureName]) => teamNameMatchScore(biwengerName, fixtureName) < 88)) {
  throw new Error("World Cup team translations must match SofaScore fixture names: " + JSON.stringify(worldCupAliasPairs));
}
if (!fixtureDataNeedsRefresh({ schemaVersion: 9, fetchedAtTs: Math.floor(Date.now() / 1000), events: state.leagueFixtures.events })
  || fixtureDataNeedsRefresh({ schemaVersion: 10, fetchedAtTs: Math.floor(Date.now() / 1000), events: state.leagueFixtures.events })) {
  throw new Error("Fixture cache freshness must invalidate old schemas without refetching a current complete snapshot");
}
if (fixturePayloadMatchesCompetition({ competition: "Bundesliga" }, "la-liga")
  || !fixturePayloadMatchesCompetition({ competition: "LaLiga" }, "la-liga")) {
  throw new Error("Fixture competition validation must never confuse Bundesliga with LaLiga");
}

const laLigaAliasPairs = [
  ["Alaves", "Deportivo Alavés"],
  ["Betis", "Real Betis"],
  ["Celta", "Celta Vigo"],
  ["Deportivo", "Deportivo de A Coruña"],
  ["Levante", "Levante UD"],
  ["Malaga", "Málaga CF"],
  ["Racing", "Real Racing Club"]
];
if (laLigaAliasPairs.some(([biwengerName, fixtureName]) => teamNameMatchScore(biwengerName, fixtureName) < 88)) {
  throw new Error("LaLiga aliases must link Biwenger teams with current fixture providers: " + JSON.stringify(laLigaAliasPairs));
}

const coverageFixture = {
  events: [{
    timestamp: Math.floor(Date.now() / 1000) + 86400,
    home: { name: "Real Betis" },
    away: { name: "Deportivo Alavés" }
  }]
};
const fixtureCoverage = fixturePlayerCoverage(coverageFixture, [
  { id: "betis-player", team: "Betis" },
  { id: "alaves-player", team: "Alaves" },
  { id: "celta-player", team: "Celta" }
]);
if (fixtureCoverage.covered !== 2 || fixtureCoverage.total !== 3) {
  throw new Error("Fixture refresh must report how many players received a next match: " + JSON.stringify(fixtureCoverage));
}

const recentNews = recentPlayerNewsArticles([
  { title: "Antigua", publishedAt: new Date(Date.now() - 8 * 86400000).toISOString() },
  { title: "Ayer", publishedAt: new Date(Date.now() - 86400000).toISOString() },
  { title: "Hoy", publishedAt: new Date(Date.now() - 3600000).toISOString() },
  { title: "Sin fecha" }
]);
if (recentNews.length !== 2 || recentNews[0].title !== "Hoy" || recentNews[1].title !== "Ayer"
  || !/20\\d{2}/.test(formatPlayerNewsDate(recentNews[0].publishedAt))) {
  throw new Error("Player news must reject undated/stale items, include a date, and remain newest-first: " + JSON.stringify(recentNews));
}

const premiumDecisionInput = {
  id: "calendar-premium",
  name: "Premium calendario",
  position: "DL",
  price: 25000000,
  starter: 90,
  health: { status: "available" },
  recentForm: { score: 80, hot: false }
};
const decisionIntel = { noNextMatch: false, role: "Titular inmediato", contextualRisk: 10, expectedPoints: 7, calendar: { label: "calendario favorable", score: 70 }, revaluationScore: 60 };
state.finance.balance = 100000000;
state.finance.teamValue = 0;
state.finance.maximumBid = 100000000;
state.biwengerOperations = { offers: [] };
state.leagueFixtures = {
  events: Array.from({ length: 5 }, (_, index) => ({
    id: "final-round-" + index,
    timestamp: futureTimestamp + index * 3600,
    round: "Jornada 38",
    home: { name: "Equipo " + index }, away: { name: "Rival " + index }
  }))
};
const finalRoundDecision = marketDecisionForPlayer(premiumDecisionInput, 88, decisionIntel, {}, 30000000);
if (!competitionMarketContext().biddingClosed || finalRoundDecision.type !== "avoid" || finalRoundDecision.recommendedBid !== 0) {
  throw new Error("Final matchday must close new bid recommendations: " + JSON.stringify(finalRoundDecision));
}
state.leagueFixtures = {
  events: [2, 3, 4].flatMap((round) => Array.from({ length: 4 }, (_, index) => ({
    id: "early-" + round + "-" + index,
    timestamp: futureTimestamp + (round - 2) * 7 * 86400 + index * 3600,
    round: "Jornada " + round,
    home: { name: "Equipo " + index }, away: { name: "Rival " + index }
  })))
};
const earlySeasonDecision = marketDecisionForPlayer(premiumDecisionInput, 88, decisionIntel, {}, 30000000);
if (!competitionMarketContext().earlySeason || earlySeasonDecision.type !== "avoid" || earlySeasonDecision.recommendedBid !== 0) {
  throw new Error("Early season must protect budget from premium 20% bids: " + JSON.stringify(earlySeasonDecision));
}

state.leagueFixtures = {
  seasonId: 2026,
  events: Array.from({ length: 4 }, (_, index) => ({
    id: "opening-round-" + index,
    timestamp: futureTimestamp + index * 3600,
    round: "Jornada 1",
    home: { name: "Equipo " + index }, away: { name: "Rival " + index },
    homeScore: null,
    awayScore: null
  }))
};
const openingHistory = recentFormProfile({
  sourceSummary: {
    recentMatches: [{ provider: "biwenger", points: { biwenger: 0, mixed: 0 } }],
    sourceRecentMatches: [
      { provider: "sofascore", seasonId: 2025, seasonName: "2025/26", minutes: 90, played: true, points: { mixed: 7 } },
      { provider: "sofascore", seasonId: 2025, seasonName: "2025/26", minutes: 82, played: true, points: { mixed: 8 } }
    ]
  }
});
if (competitionMarketContext().biddingClosed || !openingHistory.usesPreviousSeason || openingHistory.seasonLabel !== "2025/26" || openingHistory.matches !== 2 || openingHistory.average !== 7.5) {
  throw new Error("Opening matchday must use the last previous-season sample: " + JSON.stringify(openingHistory));
}

state.leagueFixtures.eliminatedTeams = ["Japón"];
const eliminatedMaeda = marketIntelligenceForPlayer({
  name: "Maeda",
  team: "Japan",
  position: "DL",
  starter: 90,
  form: 90,
  price: 5000000,
  health: { status: "available" }
}, 90, 90, 90);
if (!eliminatedMaeda.noNextMatch || !eliminatedMaeda.contextualReasons.some((reason) => reason.includes("eliminada"))) {
  throw new Error("An explicitly eliminated national team must never remain a bid candidate: " + JSON.stringify(eliminatedMaeda));
}

const previousNeedTeam = state.teamPlayers;
state.teamPlayers = [
  ...Array.from({ length: 5 }, (_, index) => ({ id: "need-df-" + index, name: "Defensa " + index, team: "España", position: "DF" })),
  { id: "need-mc-1", name: "Medio 1", team: "España", position: "MC" },
  { id: "need-mc-2", name: "Medio 2", team: "España", position: "MC" },
  { id: "need-mc-eliminated", name: "Medio eliminado", team: "Costa de Marfil", position: "MC", biwengerValue: 8000000, starter: 90 }
];
state.leagueFixtures.eliminatedTeams = ["Ivory Coast"];
const urgentNeed = teamNeedPositions()[0];
if (urgentNeed?.position !== "MC" || urgentNeed.current !== 2 || urgentNeed.gap !== 3) {
  throw new Error("Squad needs must exclude eliminated players and prioritize midfield depth: " + JSON.stringify(teamNeedPositions()));
}
const needOrdered = [
  { name: "Defensa fuerte", squadFitScore: 58, recommendation: 92, marketDecision: { type: "buy" } },
  { name: "Medio necesario", squadFitScore: 96, recommendation: 72, marketDecision: { type: "limited" } }
].sort(compareMarketRecommendations);
if (needOrdered[0].name !== "Medio necesario") {
  throw new Error("Actionable market ordering must prioritize the squad position need");
}
const eliminatedSale = saleUrgencyForPlayer({
  id: "need-mc-eliminated",
  name: "Medio eliminado",
  team: "Costa de Marfil",
  position: "MC",
  biwengerValue: 8000000,
  starter: 90,
  lineupScore: 90
});
if (eliminatedSale.action !== "Vender hoy" || eliminatedSale.score < 90) {
  throw new Error("Eliminated players must be proposed for sale even when they were top players: " + JSON.stringify(eliminatedSale));
}
state.teamPlayers = previousNeedTeam;

state.competition = "club";
state.finance.maximumBid = null;
state.leagueFixtures = {
  events: [{
    id: "unrelated-next",
    timestamp: futureTimestamp,
    home: { name: "Equipo ajeno A" },
    away: { name: "Equipo ajeno B" }
  }]
};
const unmatchedFixturePlayers = hydrateImportedPlayers([{
  id: "strong-unmatched-fixture",
  name: "Titular sin enlace",
  team: "Equipo fuerte",
  position: "MC",
  price: 3000000,
  starter: 90,
  form: 88,
  asScore: 86,
  sofascore: 87,
  stats: 86,
  risk: "low",
  sourceStatus: "live",
  dataConfidence: 88,
  sourceSummary: {
    recentMatches: [
      { provider: "biwenger", points: { biwenger: 8, mixed: 8 }, minutes: 90 },
      { provider: "biwenger", points: { biwenger: 7, mixed: 7 }, minutes: 85 },
      { provider: "biwenger", points: { biwenger: 9, mixed: 9 }, minutes: 90 }
    ]
  }
}]);
const strongUnmatched = analyzePlayer(unmatchedFixturePlayers[0], unmatchedFixturePlayers);
if (strongUnmatched.marketIntelligence.noNextMatch || !strongUnmatched.marketIntelligence.fixtureUnresolved || strongUnmatched.marketDecision.type === "avoid") {
  throw new Error("A fixture matching failure must not become an automatic no-match rejection: " + JSON.stringify(strongUnmatched));
}
state.competition = previousFixtureCompetition;
state.leagueFixtures = previousLeagueFixtures;
state.finance = { ...state.finance, ...previousFinanceForCalendar };

const ocrSample = [
  "Mercado",
  "Oihan Sancet",
  "Athletic",
  "12.300.000 €",
  "Comprar",
  "Pepelu",
  "Valencia",
  "5.900.000 €"
].join("\\n");

const ocrPlayers = parseMarketText(ocrSample);
if (ocrPlayers.length !== 2) {
  throw new Error(\`Expected 2 OCR players, got \${ocrPlayers.length}\`);
}

if (ocrPlayers[0].name !== "Oihan Sancet" || ocrPlayers[0].price !== 12300000) {
  throw new Error("OCR-style player reconstruction failed");
}

state.competition = "worldcup";
const worldcupPlayers = state.players
  .map((player) => playerForCompetition(player))
  .map((player, index, players) => analyzePlayer(player, players))
  .sort((a, b) => b.recommendation - a.recommendation);

const worldcupSancet = worldcupPlayers.find((player) => player.name === "Oihan Sancet");
if (!worldcupSancet || worldcupSancet.team !== "Espana") {
  throw new Error("World Cup context did not switch player to national team");
}

if (worldcupSancet.starter >= 86) {
  throw new Error("World Cup context did not adjust starter probability");
}

const dirtyWorldcupSample = [
  "James Trafford - England - POR - 2230000",
  "Ørjan Nyland Norway Sin seleccion - Sin seleccion - POR - 1760000",
  "Nikola Vasilj Bosnia & Herzegovina - Sin seleccion - POR - 1430000",
  "Archie Brown - Fenerbahçe - DF - 2610000",
  "Gaël Kakuta DR Congo Sin seleccion - Sin seleccion - MC - 840000"
].join("\\n");

const dirtyWorldcupPlayers = parseMarketText(dirtyWorldcupSample);
const nyland = dirtyWorldcupPlayers.find((player) => player.name.includes("Nyland"));
if (!nyland || nyland.team !== "Noruega" || /sin seleccion/i.test(nyland.name)) {
  throw new Error("Dirty World Cup OCR cleanup failed for Nyland: " + JSON.stringify(nyland));
}

const archieBrown = dirtyWorldcupPlayers.find((player) => player.name === "Archie Brown");
if (!archieBrown || archieBrown.team !== "Sin seleccion") {
  throw new Error("World Cup club segment should not become selection: " + JSON.stringify(archieBrown));
}

const kakuta = dirtyWorldcupPlayers.find((player) => player.name.includes("Kakuta"));
if (!kakuta || kakuta.team !== "RD Congo") {
  throw new Error("DR Congo alias was not detected: " + JSON.stringify(kakuta));
}

if (detectBiwengerPosterKind("PLANTILLA LA MANDARINA MECANICA MUNDIAL") !== "squad") {
  throw new Error("Squad poster header was not detected");
}

if (detectCompetitionFromOcrText("PLANTILLA MUNDIAL LUCENTINO") !== "worldcup") {
  throw new Error("World Cup squad header was not detected");
}

const biwengerCardSamples = [
  ["Trafford 0 2.230.000 €", "", "POR", "Trafford", 2230000],
  ["Nikola Vasilj 0 1.430.00", "", "POR", "Nikola Vasilj", 1430000],
  ["JalalHassan 0 190.000 €", "", "POR", "Jalal Hassan", 190000],
  ["Min-jaeKim 0 3.330.000 €", "", "DF", "Min-jae Kim", 3330000],
  ["ozbeh Cheshmi 0 J 370.000 €", "", "MC", "Roozbeh Cheshmi", 370000],
  ["Rafaelledao 0 13.720.000 €", "", "DL", "Rafael Leao", 13720000],
  ["S.Tounekti 0 550.000 €", "", "DL", "Sebastian Tounekti", 550000]
];

for (const [text, priceText, position, expectedName, expectedPrice] of biwengerCardSamples) {
  const parsed = parseBiwengerCardOcr(text, priceText, position);
  if (!parsed || parsed.name !== expectedName || parsed.price !== expectedPrice) {
    throw new Error(\`Bad Biwenger card parse for "\${text}": \${JSON.stringify(parsed)}\`);
  }
}

const squadCardSamples = [
  ["Maignan 0 5.570.000 â‚¬", "", "POR", "Maignan", 5570000],
  ["Meshaal Barsham 0 360.000 â‚¬", "", "POR", "Meshaal Barsham", 360000],
  ["Otamendi 0 3.890.000 â‚¬", "", "DF", "Otamendi", 3890000],
  ["Mudau 0 550.000 â‚¬", "", "DF", "Mudau", 550000],
  ["Jordan Ayew 0 1.380.000 â‚¬", "", "DL", "Jordan Ayew", 1380000]
];

for (const [text, priceText, position, expectedName, expectedPrice] of squadCardSamples) {
  const parsed = parseBiwengerCardOcr(text, priceText, position, { requirePrice: true });
  if (!parsed || parsed.name !== expectedName || parsed.price !== expectedPrice) {
    throw new Error("Bad squad card parse: " + JSON.stringify(parsed));
  }
}

if (parseBiwengerCardOcr("Hugo Broos", "", "ENT", { requirePrice: true })) {
  throw new Error("Coach card without price should not be accepted as player");
}

const maignanWithoutPrice = parseBiwengerCardOcr("Maignan 0", "", "POR", { requireTrustedName: true });
if (!maignanWithoutPrice || maignanWithoutPrice.name !== "Maignan" || maignanWithoutPrice.position !== "POR") {
  throw new Error("Trusted squad player should be accepted even if price OCR fails");
}

if (parseBiwengerCardOcr("PLANTILLA o", "", "MC", { requireTrustedName: true })) {
  throw new Error("Generic squad OCR garbage should not be accepted as trusted player");
}

const importedTeamPlayer = {
  ...state.players[0],
  id: "biwenger-team-99",
  biwengerPlayerId: 99,
  media: { playerImage: "https://example.com/player.png", emblemImage: "https://example.com/team.png" },
  sourceLinks: { futbolFantasy: "https://example.com/profile" }
};
const savedTeam = mergeTeamPlayerEdits(parseMarketText("Oihan Sancet - Athletic - MC - 12.300.000"), [importedTeamPlayer]);
if (savedTeam[0].biwengerPlayerId !== 99 || !savedTeam[0].media.playerImage || !savedTeam[0].sourceLinks.futbolFantasy) {
  throw new Error("Saving team must preserve imported player identity, media and source data");
}

const marketOwnerPlayer = hydrateImportedPlayers([{
  id: "market-owner-test",
  biwengerPlayerId: 77,
  marketOwnerId: 42,
  name: "Jugador rival",
  team: "Equipo rival",
  position: "MC",
  price: 1000000
}])[0];
if (marketOwnerPlayer.marketOwnerId !== 42) {
  throw new Error("Market seller identity must survive hydration so bids reach the correct rival");
}

const nowSeconds = Math.floor(Date.now() / 1000);
state.players = hydrateImportedPlayers([{
  id: "market-current-501",
  biwengerPlayerId: 501,
  marketOwnerId: 42,
  name: "Jugador actual",
  team: "Equipo rival",
  position: "MC",
  price: 1000000
}, {
  id: "market-stale-502",
  biwengerPlayerId: 502,
  marketOwnerId: 43,
  name: "Samu Costa",
  team: "Mallorca",
  position: "MC",
  price: 2000000
}]);
state.teamPlayers = hydrateImportedPlayers([{
  id: "team-owned-503",
  biwengerPlayerId: 503,
  name: "Jugador propio",
  team: "Mi equipo",
  position: "DF",
  price: 1500000
}]);
const safeOwnOffers = activeOwnBidOffers([
  { offerId: 10, playerId: 502, playerName: "Samu Costa", amount: 2100000, isMine: true, isIncoming: false, status: "waiting", source: "outgoing", expiresTs: nowSeconds - 60 },
  { offerId: 20, playerId: 501, playerName: "Jugador actual", amount: 1000000, isMine: true, isIncoming: false, status: "waiting", source: "user", timestampTs: nowSeconds },
  { offerId: 21, playerId: 501, playerName: "Jugador actual", amount: 1200000, isMine: true, isIncoming: false, status: "waiting", source: "outgoing", timestampTs: nowSeconds },
  { offerId: 22, playerId: 503, playerName: "Jugador propio", amount: 900000, isMine: true, isIncoming: false, status: "waiting", source: "outgoing", timestampTs: nowSeconds },
  { offerId: 23, playerId: 504, playerName: "Jugador Brasil", amount: 1400000, isMine: true, isIncoming: false, status: "waiting", source: "outgoing", isAuthoritativeOutgoing: true, timestampTs: nowSeconds },
  { offerId: 24, playerId: 505, playerName: "Puja ya resuelta", amount: 1800000, isMine: true, isIncoming: false, status: "processed", source: "outgoing", isAuthoritativeOutgoing: true, timestampTs: nowSeconds }
]);
if (safeOwnOffers.length !== 2
  || !safeOwnOffers.some((offer) => offer.playerId === 501 && offer.amount === 1200000)
  || !safeOwnOffers.some((offer) => offer.playerId === 504 && offer.amount === 1400000)) {
  throw new Error("Own bid filter must drop expired, owned-player and duplicate stale offers: " + JSON.stringify(safeOwnOffers));
}

const safeIncomingOffers = activeIncomingOffers([
  { offerId: 30, playerId: 503, fromId: 88, toId: 77, amount: 1000000, isIncoming: true, status: "waiting", timestampTs: nowSeconds - 10 },
  { offerId: 31, playerId: 503, fromId: 88, toId: 77, amount: 1100000, isIncoming: true, status: "waiting", timestampTs: nowSeconds },
  { offerId: 32, playerId: 503, fromId: 89, toId: 77, amount: 1200000, isIncoming: true, status: "waiting", timestampTs: nowSeconds }
]);
if (safeIncomingOffers.length !== 2 || !safeIncomingOffers.some((offer) => offer.offerId === 31)) {
  throw new Error("Incoming offers must be deduplicated by player and bidder: " + JSON.stringify(safeIncomingOffers));
}
const bestIncomingOffers = bestIncomingOffersByPlayer(safeIncomingOffers);
if (bestIncomingOffers.length !== 1 || bestIncomingOffers[0].offerId !== 32) {
  throw new Error("Financial projections must keep only the best mutually exclusive offer per player: " + JSON.stringify(bestIncomingOffers));
}
const exclusiveIncomingSummary = incomingOfferSummary(safeIncomingOffers);
const exclusiveOfferRows = assistantOfferRows(safeIncomingOffers, [], 0);
if (exclusiveIncomingSummary.count !== 2 || exclusiveIncomingSummary.applicableCount !== 1
  || exclusiveIncomingSummary.total !== 1200000 || exclusiveOfferRows.length !== 1) {
  throw new Error("Plan totals and actions must count a player sale only once: " + JSON.stringify({ exclusiveIncomingSummary, exclusiveOfferRows }));
}
const exclusiveRecommendedOffers = chooseRecommendedOfferSet([
  ...safeIncomingOffers,
  { offerId: 33, playerId: 504, fromId: 90, toId: 77, amount: 900000, isIncoming: true, status: "waiting", timestampTs: nowSeconds }
], 2000000);
if (exclusiveRecommendedOffers.length !== 2
  || new Set(exclusiveRecommendedOffers.map((offer) => offer.playerId)).size !== exclusiveRecommendedOffers.length
  || exclusiveRecommendedOffers.reduce((sum, offer) => sum + offer.amount, 0) !== 2100000) {
  throw new Error("Recommended offer sets must never accept two offers for the same player: " + JSON.stringify(exclusiveRecommendedOffers));
}
if (roundBidAmount(1000001) !== 1010000) {
  throw new Error("Bid rounding must never reduce the current minimum amount");
}
if (teamPlayerBiwengerValue({ biwengerPlayerId: 1, price: 9000000, biwengerValue: 1000000 }) !== 1000000) {
  throw new Error("Sale suggestions must use the official player value, not a stale listing price");
}
if (saleListingPrice({ price: 79348870, value: 12150000, priceSource: "amount" }) !== 12150000
  || saleListingPrice({ price: 13500000, value: 12150000, priceSource: "price" }) !== 13500000) {
  throw new Error("Sale listings must reject legacy amount-derived prices while preserving official prices");
}

state.finance.balance = -4000000;
state.teamPlayers = hydrateImportedPlayers([
  {
    id: "team-hot-sale-1",
    biwengerPlayerId: 901,
    name: "Jugador en racha",
    team: "Mi equipo",
    position: "DL",
    price: 11150000,
    biwengerValue: 11150000,
    starter: 84,
    form: 88,
    asScore: 84,
    sofascore: 86,
    stats: 84,
    risk: "low",
    sourceStatus: "live",
    dataConfidence: 88,
    sourceSummary: {
      recentMatches: [
        { provider: "biwenger", scoreProvenance: "official-exact", points: { biwenger: 8, mixed: 8 }, minutes: 83 },
        { provider: "biwenger", scoreProvenance: "official-exact", points: { biwenger: 9, mixed: 9 }, minutes: 90 },
        { provider: "biwenger", scoreProvenance: "official-exact", points: { biwenger: 7, mixed: 7 }, minutes: 76 }
      ]
    }
  },
  { id: "team-sale-dl-2", biwengerPlayerId: 902, name: "Delantero suplente 1", team: "Mi equipo", position: "DL", price: 1800000, biwengerValue: 1800000, starter: 24, form: 30, sourceStatus: "live", sourceSummary: { recentMatches: [{ provider: "biwenger", points: { biwenger: 0, mixed: 0 } }, { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }, { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }] } },
  { id: "team-sale-dl-3", biwengerPlayerId: 903, name: "Delantero suplente 2", team: "Mi equipo", position: "DL", price: 1700000, biwengerValue: 1700000, starter: 22, form: 28, sourceStatus: "live", sourceSummary: { recentMatches: [{ provider: "biwenger", points: { biwenger: 0, mixed: 0 } }, { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }, { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }] } },
  { id: "team-sale-dl-4", biwengerPlayerId: 904, name: "Delantero suplente 3", team: "Mi equipo", position: "DL", price: 1600000, biwengerValue: 1600000, starter: 20, form: 26, sourceStatus: "live", sourceSummary: { recentMatches: [{ provider: "biwenger", points: { biwenger: 0, mixed: 0 } }, { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }, { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }] } },
  { id: "team-sale-dl-5", biwengerPlayerId: 905, name: "Delantero suplente 4", team: "Mi equipo", position: "DL", price: 1500000, biwengerValue: 1500000, starter: 18, form: 24, sourceStatus: "live", sourceSummary: { recentMatches: [{ provider: "biwenger", points: { biwenger: 0, mixed: 0 } }, { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }, { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }] } }
]);
const saleRows = assistantSaleRows();
if (saleRows.some((row) => row.player.name === "Jugador en racha")) {
  throw new Error("Hot streak player should not be recommended for sale: " + JSON.stringify(saleRows));
}
const hotSale = saleUrgencyForPlayer(assistantTeamPlayers().find((player) => player.name === "Jugador en racha"));
if (hotSale.action !== "Mantener" || hotSale.suggestedPrice < hotSale.value) {
  throw new Error("Hot streak sale advice should protect player and keep sale price above market value: " + JSON.stringify(hotSale));
}
const urgentSale = saleUrgencyForPlayer({
  id: "urgent-sale-price",
  name: "Venta urgente",
  team: "Mi equipo",
  position: "MC",
  price: 5555000,
  biwengerValue: 5555000,
  lineupScore: 35,
  recommendation: 35,
  health: { status: "injured" },
  sourceSummary: {
    recentMatches: [
      { provider: "biwenger", points: { biwenger: 0, mixed: 0 } },
      { provider: "biwenger", points: { biwenger: 0, mixed: 0 } },
      { provider: "biwenger", points: { biwenger: 0, mixed: 0 } }
    ]
  }
});
if (urgentSale.action === "Mantener" || urgentSale.suggestedPrice < urgentSale.value) {
  throw new Error("Urgent sale price must not go below market value: " + JSON.stringify(urgentSale));
}

state.leagueFixtures = { events: [] };
state.finance = { balance: -9426050, teamValue: 45000000, maximumBid: 0, activeBids: 0, bidTotal: 0 };
state.biwengerOperations = { offers: [], sales: [], finance: { balance: -9426050, maximumBid: 0 } };
const solvencyPositions = ["POR", "POR", "DF", "DF", "DF", "DF", "DF", "MC", "MC", "MC", "MC", "MC", "DL", "DL", "DL"];
state.teamPlayers = hydrateImportedPlayers(solvencyPositions.map((position, index) => ({
  id: "solvency-" + (index + 1),
  biwengerPlayerId: 1000 + index,
  name: "Jugador solvencia " + (index + 1),
  team: "Mi equipo",
  position,
  price: 3000000,
  biwengerValue: 3000000,
  starter: 70,
  form: 66,
  sourceStatus: "live",
  dataConfidence: 78,
  sourceSummary: { recentMatches: [{ provider: "biwenger", points: { biwenger: 5, mixed: 5 }, minutes: 90 }] }
})));
const solvencySales = assistantSaleRows(assistantTeamPlayers(), {
  baseBalance: -9426050,
  roundRewardAmount: 0,
  balanceAfterRoundAndOffers: -9426050
});
if (!solvencySales.length
  || solvencySales.some((row) => row.sale.action === "Mantener" || !row.sale.reason.includes("saldo negativo"))
  || solvencySales.reduce((sum, row) => sum + row.sale.suggestedPrice, 0) < 9426050) {
  throw new Error("A negative balance must force a lineup-safe sale plan that covers the deficit: " + JSON.stringify(solvencySales));
}

// A confirmed new purchase is a preference, never immunity from a real debt.
const liquidityOriginal = { players: state.teamPlayers, operations: state.biwengerOperations, userId: state.biwenger.userId, finance: state.finance };
state.biwenger.userId = 77;
state.finance.balance = -9000000;
state.biwengerOperations = { offers: [], sales: [], finance: { balance: -9000000 }, activity: [{ playerId: 1000, direction: "bought-from-market", to: { id: 77 }, from: { id: 0 }, date: new Date().toISOString() }] };
const recentPurchase = state.teamPlayers.find((player) => player.biwengerPlayerId === 1000);
if (!recentOwnAcquisition(recentPurchase)) throw new Error("A dated own-account purchase must be recognised");
const preferredAlternative = assistantSaleRows(assistantTeamPlayers(), { baseBalance: -9000000 });
if (preferredAlternative.some((row) => row.player.biwengerPlayerId === 1000)
  || preferredAlternative.reduce((sum,row) => sum + row.sale.suggestedPrice,0) < 9000000
  || preferredAlternative.some((row) => row.sale.action !== "Valorar venta por liquidez" || !row.sale.reason.includes("no un descarte deportivo"))) {
  throw new Error("A safe alternative covering nine million must preserve a recent purchase and explain liquidity");
}
state.teamPlayers = hydrateImportedPlayers(["POR","POR","DF","DF","DF","DF","MC","MC","MC","MC","DL","DL","DL"].map((position,index) => ({
  id: "liquidity-recent-"+index, biwengerPlayerId: 1000+index, name: "Liquidez "+index, team: "Equipo", position,
  price: index===0?10000000:100000, biwengerValue: index===0?10000000:100000, lineupScore:80, recommendation:80, starter:90, health:{status:"ok"}
})));
const necessaryRecent = assistantSaleRows(assistantTeamPlayers(), { baseBalance: -9000000 });
if (!necessaryRecent.some((row) => row.player.biwengerPlayerId===1000 && row.sale.recentAcquisition)
  || necessaryRecent.reduce((sum,row)=>sum+row.sale.suggestedPrice,0)<9000000) {
  throw new Error("Recent purchase must remain a conditional liquidity option when alternatives cannot cover the real debt");
}
const keysSold = new Set(necessaryRecent.map((row)=>String(row.player.biwengerPlayerId||row.player.id)));
const survivors = state.teamPlayers.filter((player)=>!keysSold.has(String(player.biwengerPlayerId||player.id)));
if (survivors.length < 11) throw new Error("Liquidity sales must retain eleven players");
state.finance.balance = 1000000; state.biwengerOperations.finance.balance = 1000000;
if (assistantSaleRows(assistantTeamPlayers(), { baseBalance: 1000000 }).some((row)=>row.player.biwengerPlayerId===1000)) throw new Error("Recent purchase without debt or actual risk must not receive an ordinary immediate sale");
state.teamPlayers[0].outOfCompetition=true;
if (!assistantSaleRows(assistantTeamPlayers(), { baseBalance: 1000000 }).some((row)=>row.player.biwengerPlayerId===1000)) throw new Error("A confirmed elimination must prevail over recent acquisition preference");
state.teamPlayers[0].outOfCompetition=false;
state.biwengerOperations.activity[0].date = new Date(Date.now()-72*3600000).toISOString();
if (recentOwnAcquisition(state.teamPlayers[0])) throw new Error("Old transfers must not be classified as recent acquisitions");
state.biwengerOperations.activity[0].date = new Date().toISOString(); state.biwengerOperations.activity[0].to.id=88;
if (recentOwnAcquisition(state.teamPlayers[0])) throw new Error("Another account's purchase must not protect the current user's player");
state.biwengerOperations.activity=[];
if (recentOwnAcquisition({...state.teamPlayers[0], importedAt:new Date().toISOString()})) throw new Error("Import time must never become acquisition evidence");
if (recentFormProfile({name:"Sin historial", sourceSummary:{}}).noRecentMinutes) throw new Error("Unknown minutes are not evidence of not playing");
state.teamPlayers=liquidityOriginal.players; state.biwengerOperations=liquidityOriginal.operations; state.biwenger.userId=liquidityOriginal.userId; state.finance=liquidityOriginal.finance;

state.editableLineup = { formationName: "4-4-2", playerIds: ["alert-injured"] };
state.teamPlayers = hydrateImportedPlayers([
  { id: "alert-injured", name: "Lesionado titular", team: "Espana", position: "DF", health: { status: "injured", detail: "Baja muscular" } },
  { id: "alert-suspended", name: "Sancionado", team: "Espana", position: "MC", health: { status: "suspended", detail: "Acumulacion de tarjetas" } },
  { id: "alert-doubtful", name: "Jugador duda", team: "Espana", position: "DL", health: { status: "doubtful" } },
  { id: "alert-bench", name: "Suplente confirmado", team: "Espana", position: "MC", sourceSummary: { fantasy: { lineupStatus: "bench" } } },
  { id: "alert-low-estimate", name: "Titularidad baja estimada", team: "Espana", position: "MC", starter: 5 }
]);
state.teamDepartures = hydrateImportedPlayers([
  { id: "alert-departed", biwengerPlayerId: 99001, name: "Fuera de competicion", team: "Espana", position: "DF", outOfCompetition: true, activeInCompetition: false }
]);
const teamAlerts = buildTeamAlerts();
if (teamAlerts.length !== 5 || teamAlerts[0].player.id !== "alert-injured" || !teamAlerts[0].inLineup) {
  throw new Error("Team alert priority or incident detection failed: " + JSON.stringify(teamAlerts));
}
if (!teamAlerts.some((alert) => alert.player.id === "alert-departed" && alert.kind === "outside")) {
  throw new Error("Departed player must remain visible as an out-of-competition alert");
}
if (teamAlerts.some((alert) => alert.player.id === "alert-low-estimate")) {
  throw new Error("Low estimated starter probability must not become a confirmed team alert");
}

state.competition = "club";
state.activeLeagueId = "daily-plan-test";
state.finance = { balance: 10000000, teamValue: 25000000, maximumBid: 6000000, activeBids: 0, bidTotal: 0 };
state.biwengerOperations = { offers: [], sales: [], finance: { balance: 10000000, maximumBid: 6000000 } };
state.teamPlayers = [];
state.teamDepartures = [];
state.editableLineup = null;
state.players = hydrateImportedPlayers([
  { id: "daily-star-1", biwengerPlayerId: 2001, name: "Objetivo uno", team: "Equipo A", position: "DF", price: 2200000, starter: 94, form: 90, asScore: 88, sofascore: 89, stats: 88, risk: "low", sourceStatus: "live", dataConfidence: 90, sourceSummary: { recentMatches: [{ provider: "biwenger", points: { biwenger: 8, mixed: 8 } }, { provider: "biwenger", points: { biwenger: 9, mixed: 9 } }] } },
  { id: "daily-star-2", biwengerPlayerId: 2002, name: "Objetivo dos", team: "Equipo B", position: "MC", price: 2800000, starter: 90, form: 86, asScore: 86, sofascore: 87, stats: 86, risk: "low", sourceStatus: "live", dataConfidence: 86, sourceSummary: { recentMatches: [{ provider: "biwenger", points: { biwenger: 7, mixed: 7 } }, { provider: "biwenger", points: { biwenger: 8, mixed: 8 } }] } }
]);
const conservativePlan = dailyScenarioSnapshot("conservative");
const aggressivePlan = dailyScenarioSnapshot("aggressive");
if (aggressivePlan.projectedBalance !== aggressivePlan.base.balance - activeBidCommitmentTotal() - aggressivePlan.bidCost) {
  throw new Error("Daily scenario must exclude all uncompleted income from its safe balance");
}
const preservedRoster = JSON.stringify(state.teamPlayers);
const preservedMarket = JSON.stringify(state.players);
const simBuy = { player: state.players[0], amount: 12000000 };
const simulatedOnly = operationSimulation([], [simBuy, simBuy]);
if (simulatedOnly.guaranteed !== -2000000 || simulatedOnly.conditional !== -2000000) {
  throw new Error("Simulator must show debt before contingent sales and charge every selected cost");
}
if (simulatedOnly.selected.filter((p) => p.id === simBuy.player.id).length > 1
  || JSON.stringify(state.teamPlayers) !== preservedRoster || JSON.stringify(state.players) !== preservedMarket) {
  throw new Error("Simulator must deduplicate squad without mutating real players");
}
const previousVisit = { players: { a: { name: "Uno", health: "ok", starter: 90, price: 100 } }, rivals: [{ id: 1, points: 20 }] };
const nextVisit = { players: { a: { name: "Uno", health: "injured", starter: 10, price: 90 } }, rivals: [{ id: 1, points: 22 }] };
if (decisionVisitChanges(previousVisit, nextVisit).length !== 4 || decisionVisitChanges(null, nextVisit).length) {
  throw new Error("Visit comparison must detect changed evidence and keep first visit explicit");
}
const overnightPolicy = { quietStart: "23:00", quietEnd: "08:00" };
if (!notificationIsQuiet(overnightPolicy, new Date(2026, 9, 17, 23, 30))
  || !notificationIsQuiet(overnightPolicy, new Date(2026, 9, 17, 7, 59))
  || notificationIsQuiet(overnightPolicy, new Date(2026, 9, 17, 8, 0))
  || notificationIsQuiet({ quietStart: "08:00", quietEnd: "08:00" }, new Date())) {
  throw new Error("Quiet hours must handle midnight and exact boundaries");
}
const priorAuthForVisit = { ...state.auth };
state.auth = { authenticated: true, user: { id: "visit-test", role: "admin" }, permissions: [] };
const analyzedBefore = decisionVisitSnapshot([{ id: "recommend-test", name: "Objetivo", marketDecision: { type: "buy" } }]);
const analyzedAfter = decisionVisitSnapshot([{ id: "recommend-test", name: "Objetivo", marketDecision: { type: "avoid" } }]);
if (!decisionVisitChanges(analyzedBefore, analyzedAfter).some((row) => row.includes("recomendación anterior revisada"))) {
  throw new Error("Visit snapshots must compare analyzed recommendations, not raw imported players");
}
state.auth = priorAuthForVisit;
const rivalActivityBefore = { at: "2026-10-17T08:00:00Z", players: {}, rivals: [], activity: [{ id: "old" }] };
const rivalActivityAfter = { players: {}, rivals: [], activity: [{ id: "old", message: "old" }, { id: "new", date: "2026-10-17T09:00:00Z", message: "Rival ficha" }, { id: "historical", date: "2026-10-16T09:00:00Z", message: "Histórico" }] };
if (decisionVisitChanges(rivalActivityBefore, rivalActivityAfter).filter((row) => row.includes("Movimiento visible")).length !== 1) {
  throw new Error("Activity changes must exclude pre-baseline historical events");
}
const contextBefore = decisionContextKey();
state.activeLeagueId = "another-league";
if (decisionContextKey() === contextBefore) throw new Error("Visit and simulator context must isolate leagues");
state.activeLeagueId = "daily-plan-test";

if (conservativePlan.bids.length > aggressivePlan.bids.length || aggressivePlan.bids.meta.used > state.finance.maximumBid) {
  throw new Error("Daily plan scenarios must respect risk ordering and maximum bid budget");
}
state.leagueFixtures = { events: [{
  timestamp: Math.floor(Date.now() / 1000) + 86400,
  round: "Jornada 1",
  home: { name: "Equipo A" },
  away: { name: "Equipo B" }
}] };
state.finance = { ...state.finance, balance: 1000000, maximumBid: 6000000, bidTotal: 0 };
state.biwengerOperations = { offers: [], sales: [], finance: { balance: 1000000, maximumBid: 6000000 } };
const insolventRecommendation = analyzePlayer(state.players[0], state.players);
if (insolventRecommendation.marketDecision.type !== "avoid"
  || insolventRecommendation.marketDecision.recommendedBid !== 0
  || !insolventRecommendation.marketDecision.solvencyGuard?.blocksBid
  || !insolventRecommendation.marketDecision.solvencyGuard?.message.includes("faltan")) {
  throw new Error("A signing that causes a negative balance at the next matchday must be blocked: " + JSON.stringify(insolventRecommendation.marketDecision));
}
const activeRoundStart = Math.floor(Date.now() / 1000) - 86400;
state.leagueFixtures = { events: [
  { timestamp: activeRoundStart, round: "Jornada 1", home: { name: "A" }, away: { name: "B" } },
  { timestamp: Math.floor(Date.now() / 1000) + 7200, round: "Jornada 1", home: { name: "C" }, away: { name: "D" } },
  { timestamp: Math.floor(Date.now() / 1000) + 7 * 86400, round: "Jornada 2", home: { name: "E" }, away: { name: "F" } }
] };
const activeRoundGuard = matchdaySolvencyGuard(state.players[0], 2200000);
if (!activeRoundGuard.blocksBid || !activeRoundGuard.deadline.active || activeRoundGuard.deadline.timestamp !== activeRoundStart
  || !activeRoundGuard.message.includes("jornada en curso")) {
  throw new Error("An active round must block new bids at its real first kickoff: " + JSON.stringify(activeRoundGuard));
}

state.leagueFixtures = { seasonId: 2026, seasonName: "2026/27", events: [] };
state.competition = "la-liga";
const currentSeasonHistory = recentDisplayHistoryMatches({ sourceSummary: {
  biwengerHistorySeasonId: "2027",
  recentMatches: [
    { provider: "biwenger", matchKey: "biwenger:la-liga:2027:1", scoreScope: "match", seasonId: "2027", timestamp: 1787241600, date: "2026-08-20", played: true, points: { biwenger: 8 } },
    { provider: "biwenger", matchKey: "biwenger:la-liga:2026:2", scoreScope: "match", seasonId: "2026", timestamp: 1748102400, date: "2025-05-24", played: true, points: { biwenger: 6 } }
  ],
  sourceRecentMatches: [
    { date: "2026-08-20", seasonName: "2026/27", historyScope: "current-season", minutes: 90, played: true },
    { date: "2025-05-24", seasonName: "2024/25", historyScope: "previous-season", minutes: 90, played: true }
  ]
} });
if (currentSeasonHistory.matches.length !== 1 || currentSeasonHistory.matches[0].date !== "2026-08-20") {
  throw new Error("The recent-form popup must only expose matches from the current season: " + JSON.stringify(currentSeasonHistory));
}

const starterSubstitutionDetail = recentMatchDetail({
  provider: "api-football",
  played: true,
  starter: true,
  minutes: 63,
  minuteIn: 0,
  minuteOut: 63,
  minuteOutLabel: "63"
}, 7, true);
if (!starterSubstitutionDetail.rows.includes("Titular")
  || !starterSubstitutionDetail.rows.includes("↓ Sustituido en el 63'")
  || starterSubstitutionDetail.rows.some((row) => row.includes("Entró en el 0"))
  || !renderRecentPopoverRow("↓ Sustituido en el 63'").includes("sub-minute out")) {
  throw new Error("Starter minute popups must show the red substitution minute and never a minute-zero entry: " + JSON.stringify(starterSubstitutionDetail));
}

const injuredHealthHtml = renderHealthBadge({ health: { status: "injured", detail: "Lesión muscular", expectedReturn: "principios de septiembre", medicalUrl: "https://example.com/parte" } });
const suspendedHealthHtml = renderHealthBadge({ health: { status: "suspended", detail: "Sancionado jornadas 1 y 2" } });
if (!injuredHealthHtml.includes("×") || !injuredHealthHtml.includes("Parte médico") || !injuredHealthHtml.includes("Lesión muscular")
  || !suspendedHealthHtml.includes("health-badge suspended") || !suspendedHealthHtml.includes("Sancionado jornadas 1 y 2")) {
  throw new Error("Market health cells must show distinct injury/suspension marks, duration and medical link");
}
state.leagueFixtures = { events: [{
  timestamp: Math.floor(Date.now() / 1000) + 86400,
  round: "Jornada 1",
  home: { name: "Equipo A" },
  away: { name: "Equipo B" }
}] };
if (assistantBidBudget() !== 1000000 || assistantBidCandidates().length !== 0) {
  throw new Error("The daily assistant must use cash-safe budget instead of Biwenger credit");
}
state.finance = { ...state.finance, balance: 10000000, maximumBid: 6000000 };
state.biwengerOperations = { offers: [], sales: [], finance: { balance: 10000000, maximumBid: 6000000 } };
recordDailyActionFeedback({ id: "bid:2001", type: "bid", player: state.players[0] }, true);
if (learnedDecisionAdjustment(state.players[0], "bid") <= 0) {
  throw new Error("Useful daily-plan feedback should create a bounded positive adjustment");
}

const requiredFormations = ["3-3-4", "3-6-1", "4-2-4", "4-6-0", "5-2-3"];
if (requiredFormations.some((name) => !FORMATIONS.some((formation) => formation.name === name))) {
  throw new Error("All official Biwenger extra formations must be selectable: " + JSON.stringify(FORMATIONS));
}

const lineupTestTeam = state.teamPlayers;
const lineupTestFixtures = state.leagueFixtures;
const lineupTestCompetition = state.competition;
const lineupTestEditable = state.editableLineup;
const lineupTestBiwenger = state.biwenger;
state.competition = "worldcup";
state.leagueFixtures = { eliminatedTeams: ["Ivory Coast"], events: [{ timestamp: Math.floor(Date.now() / 1000) + 86400, home: { name: "Spain" }, away: { name: "France" } }] };
state.teamPlayers = [
  ...Array.from({ length: 4 }, (_, index) => ({ id: "eligible-df-" + index, name: "Defensa disponible " + index, team: "Spain", position: "DF", starter: 60, form: 55, asScore: 55, sofascore: 55, stats: 55, risk: "low", health: { status: "available" } })),
  { id: "injured-df", name: "Defensa lesionado", team: "Spain", position: "DF", starter: 99, form: 99, asScore: 99, sofascore: 99, stats: 99, risk: "low", health: { status: "injured" } },
  { id: "suspended-df", name: "Defensa sancionado", team: "Spain", position: "DF", starter: 98, form: 98, asScore: 98, sofascore: 98, stats: 98, risk: "low", health: { status: "suspended" } },
  { id: "eliminated-df", name: "Defensa eliminado", team: "Costa de Marfil", position: "DF", starter: 97, form: 97, asScore: 97, sofascore: 97, stats: 97, risk: "low", health: { status: "available" } },
  { id: "eligible-mc", name: "Medio disponible", team: "Spain", position: "MC", starter: 60, form: 55, asScore: 55, sofascore: 55, stats: 55, risk: "low", health: { status: "available" } },
  { id: "injured-mc", name: "Medio lesionado", team: "Spain", position: "MC", starter: 90, form: 90, asScore: 90, sofascore: 90, stats: 90, risk: "low", health: { status: "injured" } }
];
const availabilityLineup = calculateBestLineup();
const availabilityIds = availabilityLineup.selected.map((player) => player.id);
if (availabilityIds.some((id) => ["injured-df", "suspended-df", "eliminated-df"].includes(id))) {
  throw new Error("Ideal lineup chose an unavailable defender despite having enough alternatives: " + JSON.stringify(availabilityIds));
}
const forcedFormation = lineupForFormation("5-2-3");
const forcedPlayers = forcedFormation.playerIds.map((id) => state.teamPlayers.find((player) => player.id === id)).filter(Boolean);
if (forcedPlayers.filter((player) => player.position === "DF").length !== 5 || forcedPlayers.filter((player) => player.position === "MC").length !== 2) {
  throw new Error("A chosen formation must be filled with unavailable players when no alternatives exist: " + JSON.stringify(forcedFormation));
}
state.editableLineup = { formationName: "5-2-3", playerIds: ["injured-df", "eligible-mc"] };
if (!resolvedEditableLineup().selected.some((player) => player.id === "injured-df")) {
  throw new Error("Manual and imported Biwenger lineups must preserve the user's unavailable selections");
}

state.competition = "club";
state.biwenger = { ...state.biwenger, connected: true, lineupMultiPos: true };
state.leagueFixtures = { events: [] };
state.teamPlayers = [
  { id: "multi-por", biwengerPlayerId: 3001, name: "Portero", team: "Alaves", position: "POR", eligiblePositions: ["POR"], starter: 70, form: 70 },
  ...Array.from({ length: 4 }, (_, index) => ({ id: "multi-df-" + index, biwengerPlayerId: 3010 + index, name: "Defensa " + index, team: "Alaves", position: "DF", eligiblePositions: ["DF"], starter: 70, form: 70 })),
  ...Array.from({ length: 3 }, (_, index) => ({ id: "multi-mc-" + index, biwengerPlayerId: 3020 + index, name: "Medio " + index, team: "Alaves", position: "MC", eligiblePositions: ["MC"], starter: 70, form: 70 })),
  { id: "multi-flex", biwengerPlayerId: 3030, name: "Delantero multiposicion", team: "Alaves", position: "DL", eligiblePositions: ["DL", "MC"], starter: 82, form: 82 },
  { id: "multi-dl-1", biwengerPlayerId: 3031, name: "Delantero 1", team: "Alaves", position: "DL", eligiblePositions: ["DL"], starter: 70, form: 70 },
  { id: "multi-dl-2", biwengerPlayerId: 3032, name: "Delantero 2", team: "Alaves", position: "DL", eligiblePositions: ["DL"], starter: 70, form: 70 },
  { id: "reserve-df", biwengerPlayerId: 3040, name: "Reserva defensa", team: "Alaves", position: "DF", eligiblePositions: ["DF"], starter: 1, form: 1 },
  { id: "reserve-dl", biwengerPlayerId: 3041, name: "Reserva delantero", team: "Alaves", position: "DL", eligiblePositions: ["DL"], starter: 1, form: 1 },
  { id: "coach", biwengerPlayerId: 3099, name: "Entrenador", team: "Alaves", position: "ENT", biwengerPosition: "ENT", eligiblePositions: ["ENT"], starter: 99, form: 99 }
];
const multiLineup = lineupForFormation("4-4-2");
if (multiLineup.playerIds.includes("coach") || playerEligiblePositions(state.teamPlayers.find((player) => player.id === "coach")).length !== 0) {
  throw new Error("A coach must never be eligible for an MC slot or enter the eleven");
}
const repairedCoachLineup = reconcileEditableLineup({
  formationName: "4-4-2",
  playerIds: ["coach", ...multiLineup.playerIds.slice(0, 10)],
  lineupPositions: { coach: "MC", ...multiLineup.lineupPositions },
  substituteIds: {}
}, state.teamPlayers);
if (repairedCoachLineup.playerIds.includes("coach") || repairedCoachLineup.playerIds.length !== 11) {
  throw new Error("A saved lineup with a coach in MC must be repaired automatically: " + JSON.stringify(repairedCoachLineup));
}
state.editableLineup = multiLineup;
const multiEditable = resolvedEditableLineup();
const multiOrdered = lineupPlayersInFormationOrder(multiEditable);
const flexIndex = multiOrdered.findIndex((player) => player.id === "multi-flex");
if (multiLineup.lineupPositions["multi-flex"] !== "MC" || flexIndex < 5 || flexIndex > 8 || !lineupFormationState(multiEditable).exact) {
  throw new Error("Multi-position player must fill and serialize the alternate MC slot: " + JSON.stringify(multiLineup));
}
const importedMultiLineup = editableLineupFromBiwengerPayload({
  type: "4-4-2",
  playersID: multiOrdered.map((player) => player.biwengerPlayerId),
  reservesID: [null, 3040, null, 3041]
}, state.teamPlayers);
if (importedMultiLineup?.lineupPositions?.["multi-flex"] !== "MC"
  || importedMultiLineup?.substituteIds?.POR
  || importedMultiLineup?.substituteIds?.DF !== "reserve-df"
  || importedMultiLineup?.substituteIds?.MC
  || importedMultiLineup?.substituteIds?.DL !== "reserve-dl") {
  throw new Error("Imported Biwenger lineup must preserve position by ordered formation slot: " + JSON.stringify(importedMultiLineup));
}
const repairedPartialLineup = reconcileEditableLineup({
  formationName: "4-4-2",
  playerIds: ["multi-por", "multi-df-0", "multi-mc-0", "multi-dl-1"],
  lineupPositions: { "multi-por": "POR", "multi-df-0": "DF", "multi-mc-0": "MC", "multi-dl-1": "DL" },
  substituteIds: {}
}, state.teamPlayers);
if (repairedPartialLineup?.playerIds?.length !== 11) {
  throw new Error("A partial four-player lineup must be completed to eleven players: " + JSON.stringify(repairedPartialLineup));
}
state.biwenger.lineupMultiPos = false;
if (playerEligiblePositions(state.teamPlayers.find((player) => player.id === "multi-flex")).length !== 1) {
  throw new Error("League lineupMultiPos=false must disable alternate positions");
}
state.teamPlayers = lineupTestTeam;
state.leagueFixtures = lineupTestFixtures;
state.competition = lineupTestCompetition;
state.editableLineup = lineupTestEditable;
state.biwenger = lineupTestBiwenger;

const targetPlanPrevious = {
  players: state.players,
  teamPlayers: state.teamPlayers,
  finance: state.finance,
  operations: state.biwengerOperations,
  targetPlayerIds: state.targetPlayerIds,
  fixtures: state.leagueFixtures,
  competition: state.competition
};
state.competition = "club";
state.leagueFixtures = { events: [] };
state.finance = { ...state.finance, balance: 1500000, maximumBid: 50000000, bidTotal: 0 };
state.biwengerOperations = { offers: [], sales: [], finance: { balance: 1500000, maximumBid: 50000000 } };
const targetSquad = [
  ...Array.from({ length: 2 }, (_, index) => ({ id: "target-por-" + index, biwengerPlayerId: 4100 + index, name: "Portero " + index, team: "Club", position: "POR", price: index ? 2500000 : 6000000, biwengerValue: index ? 2500000 : 6000000, starter: index ? 28 : 88, form: index ? 35 : 82, sourceStatus: "live" })),
  ...Array.from({ length: 5 }, (_, index) => ({ id: "target-df-" + index, biwengerPlayerId: 4200 + index, name: "Defensa " + index, team: "Club", position: "DF", price: index === 4 ? 4000000 : 7000000, biwengerValue: index === 4 ? 4000000 : 7000000, starter: index === 4 ? 25 : 82, form: index === 4 ? 30 : 78, sourceStatus: "live" })),
  ...Array.from({ length: 5 }, (_, index) => ({ id: "target-mc-" + index, biwengerPlayerId: 4300 + index, name: "Medio " + index, team: "Club", position: "MC", price: index === 4 ? 4500000 : 7500000, biwengerValue: index === 4 ? 4500000 : 7500000, starter: index === 4 ? 24 : 84, form: index === 4 ? 28 : 80, sourceStatus: "live" })),
  ...Array.from({ length: 3 }, (_, index) => ({ id: "target-dl-" + index, biwengerPlayerId: 4400 + index, name: "Delantero " + index, team: "Club", position: "DL", price: index === 2 ? 3500000 : 8000000, biwengerValue: index === 2 ? 3500000 : 8000000, starter: index === 2 ? 22 : 86, form: index === 2 ? 26 : 82, sourceStatus: "live" }))
];
state.teamPlayers = hydrateImportedPlayers(targetSquad);
state.players = hydrateImportedPlayers([{
  id: "objective-star", biwengerPlayerId: 4991, name: "Objetivo estrella", team: "Rival", position: "DL",
  price: 9000000, biwengerValue: 9000000, starter: 96, form: 94, asScore: 92, sofascore: 92, stats: 91,
  valueTrend: 5, risk: "low", sourceStatus: "live", dataConfidence: 90
}, {
  id: "objective-risk", biwengerPlayerId: 4992, name: "Objetivo lesionado", team: "Rival", position: "MC",
  price: 7000000, biwengerValue: 7000000, starter: 30, form: 35, risk: "high", sourceStatus: "live",
  health: { status: "injured", label: "Lesionado" }
}]);
state.targetPlayerIds = [targetPlayerKey(state.players[0])];
const fundedTargetPlan = targetAcquisitionPlan();
if (fundedTargetPlan.status !== "sell" || !fundedTargetPlan.sales.length || fundedTargetPlan.projectedBalance < 0) {
  throw new Error("A valuable target above the current balance must produce a safe sale plan: " + JSON.stringify(fundedTargetPlan));
}
if (!targetPlanKeepsValidLineup(fundedTargetPlan.sales.map((row) => row.player), fundedTargetPlan.selected)) {
  throw new Error("Target sale plan must preserve a valid eleven");
}
state.targetPlayerIds = [targetPlayerKey(state.players[1])];
const rejectedTargetPlan = targetAcquisitionPlan();
if (rejectedTargetPlan.status !== "not-worth" || rejectedTargetPlan.sales.length) {
  throw new Error("An injured low-value target must be rejected without recommending sales: " + JSON.stringify(rejectedTargetPlan));
}
state.players = targetPlanPrevious.players;
state.teamPlayers = targetPlanPrevious.teamPlayers;
state.finance = targetPlanPrevious.finance;
state.biwengerOperations = targetPlanPrevious.operations;
state.targetPlayerIds = targetPlanPrevious.targetPlayerIds;
state.leagueFixtures = targetPlanPrevious.fixtures;
state.competition = targetPlanPrevious.competition;

if (compareAppVersions("3.2.0", "3.1.9") !== 1 || compareAppVersions("3.2", "3.2.0") !== 0 || compareAppVersions("3.1.9", "3.2.0") !== -1) {
  throw new Error("Mobile release version comparison is not reliable");
}

state.biwenger = { ...state.biwenger, connected: true, userId: 77, rewardSettings: {} };
state.liveRound = {
  teams: [{
    userId: 77,
    isMe: true,
    points: 50,
    pointsReliable: true,
    provisionalRank: 2,
    players: [{ roundGoals: 2, isIdeal: true, isGameMvp: true }, { roundGoals: 1 }]
  }],
  rewardSettings: {
    available: true,
    fixed: 100000,
    pointValue: 10000,
    goal: 50000,
    idealLineup: 25000,
    gameMvp: 40000,
    roundRank2: 200000,
    leagueRank1: 300000
  },
  officialReward: { available: false, amount: 0 }
};
state.leagueOverview = { standings: [{ userId: 77, isMe: true, position: 1 }] };
const rewardEstimate = estimatedRoundReward();
if (rewardEstimate.amount !== 1315000 || rewardEstimate.source !== "Ajustes de liga Biwenger") {
  throw new Error("Round reward must combine the explicit Biwenger fields without guessing unrelated amounts: " + JSON.stringify(rewardEstimate));
}
const roundSummaryOriginal = { currentRoundPoints: state.currentRoundPoints, scoreId: state.biwenger.scoreId, liveRound: state.liveRound, userName: state.biwenger.userName };
state.biwenger.scoreId = 8;
const officialOwnRound = { roundId: 4901, roundName: "Jornada 3", scoreId: 8, userId: 77, total: 0, totalReliable: true, known: 11, count: 11, updatedAt: new Date().toISOString() };
state.currentRoundPoints = { id: 4901, name: "Jornada 3", scoreId: 8, scoreName: "SofaScore", contextKey: decisionContextKey(), ownTeamRound: officialOwnRound };
if (currentOwnTeamRoundPoints().total !== 0 || !currentOwnTeamRoundPoints().reliable) throw new Error("Official zero points must be displayed");
officialOwnRound.total = -4;
if (currentOwnTeamRoundPoints().total !== -4) throw new Error("Official negative points must be displayed");
officialOwnRound.roundId = 4900;
if (currentOwnTeamRoundPoints().total !== null) throw new Error("Previous round total must not populate current-round summary");
officialOwnRound.roundId = 4901;
officialOwnRound.scoreId = 2;
if (currentOwnTeamRoundPoints().total !== null) throw new Error("Different scoring system must not populate current-round summary");
officialOwnRound.scoreId = 8;
officialOwnRound.totalReliable = false; officialOwnRound.known = 7; officialOwnRound.total = 24;
if (currentOwnTeamRoundPoints().reliable || !currentOwnTeamRoundPoints().label.includes("Puntos confirmados de 7 de 11 titulares")) throw new Error("Partial official lineup points must be identified explicitly");
officialOwnRound.total = null;
if (currentOwnTeamRoundPoints().total !== null) throw new Error("Missing official total must not become zero or accumulated season points");
officialOwnRound.total = 24;
state.currentRoundPoints.contextKey = "another-user-league";
if (currentOwnTeamRoundPoints().total !== null) throw new Error("Round points must be isolated by account and league context");
state.liveRound = { teams: [{ userId: 88, name: "Rival", points: 99, pointsReliable: true }] };
state.biwenger.userName = "";
if (currentLiveRoundOwnTeam() !== null) throw new Error("Empty own name must never select a rival team");
state.currentRoundPoints = roundSummaryOriginal.currentRoundPoints;
state.biwenger.scoreId = roundSummaryOriginal.scoreId;
state.liveRound = roundSummaryOriginal.liveRound;
state.biwenger.userName = roundSummaryOriginal.userName;
const hydratedCurrentRound = hydrateImportedPlayers([
  { id: "p1", biwengerPlayerId: 1, name: "Portero", position: "POR", roundPoints: 7, roundPointsRoundId: 4901, roundPointsRoundName: "Jornada 3", roundPointsScoreId: 8, media: {} },
  { id: "p2", biwengerPlayerId: 2, name: "Defensa", position: "DF", roundPoints: 0, roundPointsRoundId: 4901, roundPointsRoundName: "Jornada 3", roundPointsScoreId: 8, media: {} }
]);
if (hydratedCurrentRound[0].roundPoints !== 7 || hydratedCurrentRound[1].roundPoints !== 0) {
  throw new Error("Imported current-round points, including zero, must survive hydration");
}
const pitchHtml = renderLineupPitch({ POR: [hydratedCurrentRound[0]], DF: [], MC: [], DL: [] });
if (!pitchHtml.includes("Puntos en Jornada 3") || !pitchHtml.includes('round-score good') || !pitchHtml.includes(">7</span>")
  || !pitchHtml.includes('class="pitch-player-name"') || pitchHtml.includes("player-points-overlay") || pitchHtml.includes("scoring-badge")) {
  throw new Error("Pitch cards must show the current-round score circle with the recent-form color scale, without accumulated points below");
}
const rolePitchHtml = renderLineupPitch({ POR: [{ ...hydratedCurrentRound[0], isCaptain: true, isStriker: true, roundPoints: 12 }], DF: [], MC: [], DL: [] });
if (!rolePitchHtml.includes('class="pitch-player-portrait"') || !rolePitchHtml.includes('class="pitch-role-badges"')
  || !rolePitchHtml.includes('pitch-role-badge captain') || !rolePitchHtml.includes('pitch-role-badge striker')
  || !rolePitchHtml.includes('class="pitch-player-round-points round-score')
  || !rolePitchHtml.includes('class="pitch-player-name"')) throw new Error("Pitch portrait must group media, score and both roles separately from the player name");
state.biwenger.scoreId = 8;
state.currentRoundPoints = { id: 4901, name: "Jornada 3", scoreId: 8, pointsByPlayer: { "1": 8 } };
const correctedOfficialPitchHtml = renderLineupPitch({ POR: [{ ...hydratedCurrentRound[0], roundPoints: 12 }], DF: [], MC: [], DL: [] });
if (!correctedOfficialPitchHtml.includes(">8</span>") || correctedOfficialPitchHtml.includes(">12</span>")) {
  throw new Error("The lightweight official round snapshot must override stale saved player points");
}
state.currentRoundPoints = null;
const pendingPitchHtml = renderLineupPitch({ POR: [{ ...hydratedCurrentRound[0], roundPoints: null }], DF: [], MC: [], DL: [] });
if (!pendingPitchHtml.includes('round-score pending') || !pendingPitchHtml.includes(">–</span>")) {
  throw new Error("A player without a published current-round score must look pending instead of showing a false zero");
}
if (fixtureCompetitionFamily("LaLiga") !== "la-liga"
  || fixtureCompetitionFamily("LaLiga 2") !== "la-liga-2"
  || fixtureCompetitionFamily("La Liga Profesional de Fútbol") !== "argentina-primera") {
  throw new Error("Fixture competition families must keep LaLiga, LaLiga 2, and Argentina separate");
}
const fixtureSavedLeagues = state.leagues;
const fixtureSavedLeagueId = state.activeLeagueId;
const fixtureSavedCatalog = state.biwenger.availableLeagues;
state.leagues = [{ id: "spanish", biwengerLeagueId: 17, name: "Liga amigos" }, { id: "german", biwengerLeagueId: 29, name: "Liga amigos" }];
state.biwenger.availableLeagues = [{ id: 17, competition: "la-liga" }, { id: 29, competition: "bundesliga" }];
state.activeLeagueId = "spanish";
state.biwenger.competition = "bundesliga";
if (activeFixtureContext().exactCompetitionSlug !== "la-liga" || selectedFixtureCompetition() !== "la-liga") {
  throw new Error("Fixture competition must follow the exact linked league ID, not the stale session");
}
state.activeLeagueId = "german";
if (activeFixtureContext().exactCompetitionSlug !== "bundesliga") throw new Error("Other league ID must resolve Bundesliga");
state.biwenger.availableLeagues = [{ id: 29, competition: "bundesliga" }];
state.activeLeagueId = "spanish";
if (activeFixtureContext().exactCompetitionSlug !== "" || fixturePayloadMatchesCompetition({ competition: "Bundesliga" }, "")) {
  throw new Error("Missing exact league metadata must not silently accept the current session or payload");
}
state.leagues = fixtureSavedLeagues;
state.activeLeagueId = fixtureSavedLeagueId;
state.biwenger.availableLeagues = fixtureSavedCatalog;
state.biwenger.competition = "la-liga";
if (fixturePayloadMatchesCompetition({ competition: "LaLiga 2" }, "la-liga")
  || fixturePayloadMatchesCompetition({ competition: "Liga Profesional de Fútbol" }, "la-liga")) {
  throw new Error("A fixture payload from a different competition must be rejected for the selected Biwenger league");
}
const filteredCompetitionFixtures = filterFixturePayloadByCompetition({
  schemaVersion: 10,
  competition: "LaLiga",
  events: [
    { id: 1, competition: "LaLiga" },
    { id: 2, competition: "LaLiga 2" },
    { id: 3, competition: "Liga Profesional de Fútbol" }
  ]
}, "la-liga");
if (filteredCompetitionFixtures.events.length !== 1 || filteredCompetitionFixtures.events[0].id !== 1) {
  throw new Error("Matchday and live views must remove events outside the exact selected competition");
}
if (filterFixturePayloadByCompetition({ schemaVersion: 8, competition: "LaLiga", events: [{ id: 1 }] }, "la-liga").events.length !== 0) {
  throw new Error("Old fixture caches without per-event competition metadata must stay hidden until refreshed");
}
const signatureRound7 = biwengerImportSignature("team", { players: [hydratedCurrentRound[0]], lineup: { type: "4-4-2", playersID: [1] } });
const signatureRound8 = biwengerImportSignature("team", { players: [{ ...hydratedCurrentRound[0], roundPoints: 8 }], lineup: { type: "4-4-2", playersID: [1] } });
if (signatureRound7 === signatureRound8) {
  throw new Error("A current-round score change must invalidate the incremental Biwenger snapshot");
}

const fixtureNames = ["Alavaria", "Betonia", "Cadizar", "Donostia", "Elvar", "Ferrolia", "Granata", "Huescana", "Iberia", "Jerezal", "Kantabria", "Laredia", "Malagor", "Navarria", "Oviedal", "Pamplon", "Quintana", "Ribera", "Sevillan", "Tarragona"];
const fixturePlayers = fixtureNames.map((team, id) => ({ id: "fixture-" + id, name: "Jugador " + id, team }));
state.competition = "la-liga";
state.biwenger.competition = "LaLiga";
state.players = fixturePlayers;
state.teamPlayers = [];
const future = Math.floor(Date.now() / 1000) + 86400;
const match = (a, b, id, timestamp = future) => ({ id, competition: "LaLiga", timestamp, status: "notstarted", home: { name: fixtureNames[a] }, away: { name: fixtureNames[b] } });
const thin = { schemaVersion: 10, competition: "LaLiga", seasonId: 2026, events: [match(0, 1, "a")] };
const wide = { schemaVersion: 10, competition: "LaLiga", seasonId: 2026, events: Array.from({ length: 9 }, (_, i) => match(2 + i * 2, 3 + i * 2, "b-" + i)) };
if (fixturePlayerCoverage(thin).covered !== 2 || fixturePlayerCoverage(wide).covered !== 18) throw new Error("Fixture coverage must count players, not just nonempty events");
const united = mergeFixturePayloads(thin, { ...wide, events: [...wide.events, match(0, 1, "other-id", future + 600)] });
if (fixturePlayerCoverage(united).covered !== 20 || united.events.length !== 10) throw new Error("Partial fixtures must merge without duplicate aliases/events");
if (mergeFixturePayloads(thin, { ...wide, competition: "Premier League" }).events.length !== 1
  || mergeFixturePayloads(thin, { ...wide, seasonId: 2025 }).events.length !== 1) throw new Error("Fixture merge crossed competition or season");
if (fixtureCandidatesForPlayer(fixturePlayers[0], { ...thin, events: [{ ...thin.events[0], status: "postponed" }] }).length) throw new Error("Postponed fixture was treated as upcoming");
const partialCache = { ...thin, playerCoverage: { covered: 2, total: 20 }, fetchedAtTs: Math.floor(Date.now() / 1000) - 11 * 60 };
if (!fixtureDataNeedsRefresh(partialCache) || fixtureDataNeedsRefresh({ ...partialCache, playerCoverage: { covered: 20, total: 20 } })) throw new Error("Partial cache refresh policy failed");
const datedBase = [{ eventId: 10, date: "2026-09-20", opponent: "Alavaria", points: { biwenger: 0 }, goals: null }];
const datedFresh = [{ eventId: 10, date: "2026-09-20", opponent: "Alavaria", minutes: 90, goals: 2 }];
const mergedGoals = mergeRecentMatchArrays(datedBase, datedFresh);
if (mergedGoals.length !== 1 || mergedGoals[0].goals !== 2 || mergedGoals[0].points.biwenger !== 0) throw new Error("Recent goals/zero points did not merge by match identity");
if (mergeRecentMatchArrays([{ provider: "biwenger", points: { biwenger: 0 } }], datedFresh).some((row) => row.points?.biwenger === 0 && row.goals === 2)) throw new Error("Undated fitness was incorrectly paired by index");
for (const goals of [0, 1, 2, null]) {
  const detail = recentMatchDetail({ provider: "api-football", goals, minutes: 90, played: true }, 0, true);
  if (!detail.rows.includes(goals === null ? "Goles: sin dato" : "Goles: " + goals)) throw new Error("Goal detail missing: " + goals);
}
if (!recentMatchNeedsHydration({ provider: "biwenger", points: { biwenger: 0 }, goals: null }, 0)) throw new Error("Zero-point match must request missing goals once");
const noOfficial = { provider: "biwenger", points: { biwenger: null }, goals: null };
const exactZero = { provider: "biwenger", scoreScope: "match", scoreProvenance: "official-exact", points: { biwenger: 0 }, goals: 0 };
const savedBiwengerScoring = { scoreId: state.biwenger.scoreId, scoreName: state.biwenger.scoreName };
state.biwenger.scoreId = 2;
state.biwenger.scoreName = "SofaScore";
if (selectedRecentScore(noOfficial) !== null || selectedRecentScore(exactZero) !== 0
  || !recentMatchDetail(noOfficial, null, false).rows.some((row) => row.includes("sin dato"))
  || !recentMatchDetail(exactZero, 0, true).rows.some((row) => row.includes(": 0"))
  || !recentMatchDetail(exactZero, 0, true).rows.includes("Goles: 0")) throw new Error("Official zero and missing scores must differ");
state.biwenger.scoreId = savedBiwengerScoring.scoreId;
state.biwenger.scoreName = savedBiwengerScoring.scoreName;
const recentToday = new Date().toISOString().slice(0, 10);
const orderedRecent = recentMatchesNewestFirst([
  { id: "old", timestamp: 1700000000 },
  { id: "new", timestamp: 1700002000000 },
  { id: "postponed", timestamp: 1700003000, status: "postponed" }
]);
if (orderedRecent.map((match) => match.id).join(",") !== "new,old") throw new Error("Seconds and milliseconds must sort newest first, omitting postponed");
const officialMatch = (id, seconds, score, goals = 0, assists = 0) => ({
  provider: "biwenger", matchKey: "biwenger:la-liga:2027:" + id, scoreScope: "match",
  scoreProvenance: score === null ? "official-pending" : "official-exact", seasonId: "2027",
  timestamp: seconds, date: recentToday, opponent: "Equipo " + id, played: true,
  points: { biwenger: score }, goals, assists, minutes: 90, starter: true
});
const twoPlayed = [officialMatch(1, 1700000000, 0), officialMatch(2, 1700002000000, -2)];
const streakHtml = renderRecentFormDots({ id: "streak", name: "Jugador", sourceSummary: {
  biwengerHistorySeasonId: "2027", biwengerHistoryLoaded: true, recentMatches: twoPlayed
} });
if (streakHtml.indexOf('biwenger:la-liga:2027:2') > streakHtml.indexOf('biwenger:la-liga:2027:1')
  || (streakHtml.match(/recent-dot missing/g) || []).length !== 3
  || streakHtml.indexOf('recent-dot missing') < streakHtml.indexOf('biwenger:la-liga:2027:1')) throw new Error("Newest played match must be leftmost; holes only at the right");
const legacyFitness = { provider: "biwenger", scoreProvenance: "biwenger-fitness", scoreScope: "ordinal-unbound", streakPoints: 8 };
const mergedLegacy = mergeSourceSummaries({ recentMatches: [legacyFitness] }, { recentMatches: [officialMatch(3, 1700003000, 7)] });
if (mergedLegacy.recentMatches.length !== 1 || mergedLegacy.recentMatches[0].matchKey !== 'biwenger:la-liga:2027:3') throw new Error("Legacy fitness must not reappear after merge");
const emptyLegacyHtml = renderRecentFormDots({ id: "legacy", biwengerPlayerId: 123, name: "Legacy", sourceSummary: { recentMatches: [legacyFitness] } });
if (emptyLegacyHtml.includes('data-recent-match-key') || (emptyLegacyHtml.match(/recent-dot unknown/g) || []).length !== 5) throw new Error("Unloaded official reports must stay neutral");
const fivePlayed = [officialMatch(1, 1700000000, 0), officialMatch(2, 1700001000, -1), officialMatch(3, 1700002000, null), officialMatch(4, 1700003000, 7), officialMatch(5, 1700004000, 8)];
const fiveHtml = renderRecentFormDots({ id: "five", name: "Five", sourceSummary: { biwengerHistorySeasonId: "2027", biwengerHistoryLoaded: true, recentMatches: fivePlayed } });
if ((fiveHtml.match(/data-recent-match-key/g) || []).length !== 5 || fiveHtml.includes('recent-dot missing')
  || fiveHtml.indexOf('biwenger:la-liga:2027:5') > fiveHtml.indexOf('biwenger:la-liga:2027:4')) throw new Error("Five exact matches must render in descending timestamp order");
const dnp = { ...officialMatch(8, 1700001000, null, null, null), played: false, minutes: null, starter: null };
const withDnp = renderRecentFormDots({ id: "dnp", name: "DNP", sourceSummary: {
  biwengerHistorySeasonId: "2027", biwengerHistoryLoaded: true,
  recentMatches: [officialMatch(1, 1700000000, 5), dnp, officialMatch(9, 1700002000, 8)]
} });
if (!(withDnp.indexOf('biwenger:la-liga:2027:9') < withDnp.indexOf('biwenger:la-liga:2027:8')
  && withDnp.indexOf('biwenger:la-liga:2027:8') < withDnp.indexOf('biwenger:la-liga:2027:1')
  && withDnp.indexOf('biwenger:la-liga:2027:1') < withDnp.indexOf('recent-dot missing'))
  || (withDnp.match(/recent-dot missing/g) || []).length !== 2
  || !withDnp.includes('recent-dot dnp') || !withDnp.includes('No jugó')) throw new Error("Identified DNP must remain gray in its chronological slot");
const scoredPlayer = { id: "scored", name: "Scored", sourceSummary: {
  biwengerHistorySeasonId: "2027", biwengerHistoryLoaded: true,
  recentMatches: [-2, 0, 3, 7, 11].map((score, index) => officialMatch(index + 11, 1700010000 + index * 1000, score))
} };
const scoredHtml = renderRecentFormDots(scoredPlayer);
const scoredDots = [...scoredHtml.matchAll(/<span[^>]*class="recent-dot ([^"]+)"[^>]*title="([^"]*)"[^>]*>([^<]*)/g)];
const expectedTones = ["elite", "good", "low", "zero", "negative"];
const expectedScores = [11, 7, 3, 0, -2];
if (!scoredHtml.includes("recent-form-bars") || scoredDots.length !== 5 || scoredDots.some((match, index) =>
  match[1] !== expectedTones[index] || !match[2].includes(": " + expectedScores[index] + " ·") || match[3] !== ""
)) throw new Error("Compact form must keep scores in the tooltip and preserve semantic colors");
const unknownAndDnp = renderRecentFormDots({ id: "unknown-dnp", name: "Unknown", sourceSummary: {
  biwengerHistorySeasonId: "2027", biwengerHistoryLoaded: true,
  recentMatches: [officialMatch(31, 1700031000, null), { ...officialMatch(32, 1700032000, null), played: false, minutes: null, starter: null }]
} });
if (!unknownAndDnp.includes('class="recent-dot unknown"') || !unknownAndDnp.includes('class="recent-dot dnp"')
  || !unknownAndDnp.includes('): sin dato') || !unknownAndDnp.includes('No jugó')) throw new Error("Unknown and DNP cannot masquerade as zero points");
const emptyFantasy = { sourceSummary: { fantasy: { avgPoints: { mixed: null }, points: { mixed: null }, competitionMatches: 5 } } };
const zeroFantasy = { sourceSummary: { fantasy: { avgPoints: { mixed: 0 }, points: { mixed: 0 }, competitionMatches: 5 } } };
if (fantasyAveragePointsForScoring(emptyFantasy, "mixed") !== null || fantasyAveragePointsForScoring(zeroFantasy, "mixed") !== 0)
  throw new Error("Missing fantasy average must differ from a real zero");
const roleDetail = recentMatchDetail({ ...officialMatch(6, 1700005000, 5, 2, 1), minutes: 29, starter: false, minuteIn: 61, minuteInLabel: "61", minuteOut: null }, 5, true);
if (!roleDetail.rows.some((row) => row.includes("Entró en el 61")) || !roleDetail.rows.includes("Goles: 2") || !roleDetail.rows.includes("Asistencias: 1")) throw new Error("Popover must retain entry and exact contributions");
const dismissalDetail = recentMatchDetail({ ...officialMatch(7, 1700006000, 0), minutes: 49, dismissalMinute: 49, dismissalLabel: "45+4", minuteOut: null }, 0, true);
if (!dismissalDetail.rows.some((row) => row.includes("Expulsado en el 45+4")) || dismissalDetail.rows.some((row) => row.includes("Sustituido"))) throw new Error("Dismissal must not appear as a substitution");
const identified = { provider: "api-football", date: recentToday, opponent: "Betis", minutes: 90, starter: true, goals: 2, assists: 1 };
for (const count of [0, 1, 2]) {
  const row = renderRecentPopoverRow("Betis · Goles: " + count + " · Asistencias: " + count);
  if (!row.includes(count + " goles") || !row.includes(count + " asistencias")
    || (count > 0 && (row.match(/⚽/g) || []).length !== count) || (count === 0 && row.includes("⚽"))
    || !row.includes("👟 " + count)) throw new Error("Goal and assist icons must preserve real zero and counts");
  if (!renderRecentPopoverRow("Asistencias: " + count).includes(count + " asistencias")) throw new Error("Standalone assists must have an accessible count");
}
if (!renderRecentPopoverRow("Goles: sin dato · Asistencias: sin dato").includes("asistencias: sin dato")) throw new Error("Unknown contributions must remain explicit");
const mergedAssists = mergeRecentMatchArrays([{ ...identified, assists: 0 }], [{ ...identified, provider: "feeberse", assists: null }]);
if (mergedAssists[0].assists !== 0) throw new Error("A reliable zero assist must survive a null refresh");
const liquiditySavedNow = Date.now;
const liquiditySavedTeam = state.teamPlayers;
const liquiditySavedFixtures = state.leagueFixtures;
const liquiditySavedFinance = state.finance;
const liquiditySavedOperations = state.biwengerOperations;
Date.now = () => Date.parse("2026-10-05T08:00:00Z");
state.leagueFixtures = { events: [{ timestamp: Date.parse("2026-10-09T19:00:00Z") / 1000, round: "Jornada 9/10" }] };
state.finance = { ...state.finance, balance: 500000, maximumBid: 4000000, nextMarketExecution: Date.parse("2026-10-06T05:00:00Z") / 1000 };
state.biwengerOperations = { offers: [], sales: [], finance: { ...state.finance } };
state.teamPlayers = ["POR", "POR", "DF", "DF", "DF", "DF", "DF", "MC", "MC", "MC", "MC", "DL", "DL", "DL"]
  .map((position, index) => ({ id: "liquidity-" + index, biwengerPlayerId: 6000 + index, name: "Jugador " + index, position, biwengerValue: 2000000, recommendation: index === 4 ? 28 : 55, starter: 65, health: { status: "ok" } }));
const bidTarget = { id: "liquidity-target", biwengerPlayerId: 8000, price: 1800000 };
const viableLiquidity = matchdaySolvencyGuard(bidTarget, 1800000);
if (viableLiquidity.blocksBid || viableLiquidity.hours < 48 || viableLiquidity.cycles < 2 || viableLiquidity.sales.length < 1
  || viableLiquidity.projectedAfterBid >= 0 || viableLiquidity.projectedAtDeadline < 0) throw new Error("A safe sale with two market cycles must recover the kickoff balance: " + JSON.stringify(viableLiquidity));
state.finance.balance = -100000;
state.biwengerOperations.finance.balance = -100000;
const assistantTarget = { ...bidTarget, price: 700000, biwengerValue: 700000, recommendation: 90, starter: 90, squadFitScore: 80,
  health: { status: "ok" }, marketIntelligence: { role: "Titular inmediato", contextualRisk: 0 },
  recentForm: { score: 75, label: "racha fuerte" }, marketDecision: { type: "buy", recommendedBid: 750000, reasonableLimit: 900000 } };
if (assistantBidBudget() <= 0 || assistantBidCandidates([assistantTarget]).length !== 1) throw new Error("A negative balance with safe sales must leave a viable assistant candidate");
state.finance.balance = 500000;
state.biwengerOperations.finance.balance = 500000;
state.finance.maximumBid = 1000000;
state.biwengerOperations.finance.maximumBid = 1000000;
if (!matchdaySolvencyGuard(bidTarget, 1800000).blocksBid) throw new Error("Biwenger legal maximum must always block an excessive bid");
state.finance.maximumBid = 4000000;
state.biwengerOperations.finance.maximumBid = 4000000;
state.leagueFixtures.events[0].timestamp = Date.parse("2026-10-06T19:00:00Z") / 1000;
const shortLiquidity = matchdaySolvencyGuard(bidTarget, 1800000);
if (!shortLiquidity.blocksBid || shortLiquidity.sales.length) throw new Error("Under 48 hours, speculative sales cannot fund a bid");
state.biwengerOperations.offers = [{ offerId: 9001, playerId: 6004, fromId: 300, toId: 1, isIncoming: true, status: "waiting", amount: 1600000 }];
const firmLiquidity = matchdaySolvencyGuard(bidTarget, 1800000);
if (firmLiquidity.blocksBid || firmLiquidity.offers.length !== 1 || firmLiquidity.sales.length) throw new Error("A firm offer can fund a short-deadline bid");
state.leagueFixtures.events[0].timestamp = Date.parse("2026-10-05T07:00:00Z") / 1000;
if (!matchdaySolvencyGuard(bidTarget, 1800000).blocksBid) throw new Error("An active matchday must block new bids");
state.leagueFixtures.events[0].timestamp = Date.parse("2026-10-09T19:00:00Z") / 1000;
state.biwengerOperations.offers = [];
state.biwengerOperations.finance.balance = 300000;
state.finance.balance = 300000;
state.finance.bidTotal = 200000;
const withCommitment = matchdaySolvencyGuard(bidTarget, 1800000);
if (withCommitment.otherCommitments !== 0) throw new Error("An authoritative empty offer list must not double-count stale bid totals");
state.teamPlayers = state.teamPlayers.slice(0, 11);
if (!matchdaySolvencyGuard(bidTarget, 1800000).blocksBid) throw new Error("An exact eleven must not fund a bid with speculative sales");
state.teamPlayers = liquiditySavedTeam;
state.finance = liquiditySavedFinance;
state.biwengerOperations = liquiditySavedOperations;
state.leagueFixtures = liquiditySavedFixtures;
Date.now = liquiditySavedNow;
const totals = teamAccumulatedPoints([{ id: 1, points: 0 }, { id: 1, points: 0 }, { id: 2, points: -2 }, { id: 3, points: 12 }, { id: 4, points: null }]);
if (totals.total !== 10 || totals.known !== 3 || totals.count !== 4) throw new Error("Season squad points must dedupe and retain unknowns");

console.log(JSON.stringify({
  players: analyzed.length,
  ocrPlayers: ocrPlayers.length,
  biwengerCards: biwengerCardSamples.length,
  worldcupBest: worldcupPlayers[0].name,
  best: analyzed[0].name,
  score: analyzed[0].recommendation
}));
`
);

vm.runInContext(appCode, context);
