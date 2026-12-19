const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('app.js', 'utf8');
const state = { scoring: 'as', biwenger: { scoreId: 1, contextGeneration: 1 }, auth: { user: { id: 'a' } } };
const context = vm.createContext({ state, activeLeague: () => ({ biwengerScoreId: state.biwenger.scoreId }), escapeHtml: String });
vm.runInContext(source.slice(source.indexOf('const fantasyPointsForScoring ='), source.indexOf('const fantasyAveragePointsForScoring =')), context);
vm.runInContext(source.slice(source.indexOf('const playerAccumulatedPoints ='), source.indexOf('const selectedRecentScore =')), context);
context.player = { competitionPoints: 999, sourceSummary: { fantasy: { points: { as: -3, sofascore: 80 } } } };
assert.equal(vm.runInContext('playerAccumulatedPoints(player)', context), -3);
state.scoring = 'stats';
assert.equal(vm.runInContext('playerAccumulatedPoints(player, {allowMissing:true})', context), null);
assert.match(vm.runInContext('renderScoringBadge(player)', context), /S\/D/);
state.scoring = 'as';
context.player.pointsScoreId = 1;
context.player.competitionPoints = 0;
assert.equal(vm.runInContext('playerAccumulatedPoints(player)', context), 0);
context.player.pointsScoreId = 2;
delete context.player.sourceSummary;
assert.equal(vm.runInContext('playerAccumulatedPoints(player, {allowMissing:true})', context), null);
delete context.player.pointsScoreId;
context.player.biwengerPlayerId = 24;
assert.equal(vm.runInContext('playerAccumulatedPoints(player, {allowMissing:true})', context), null);

const leagues = [ { id: 'old', biwengerLeagueId: 9, teamPlayers: [{ id: 'saved' }] }, { id: 'manual', name: 'Manual' } ];
Object.assign(context, {
  isNativeRuntime: () => true, safeRemoteImageUrl: value => value, biwengerCompetitionToLocal: () => 'club',
  mergeLeaguePreferences: () => ({}), buildLocalLeaguePayload: () => ({ leagues, activeLeagueId: 'old' }),
  ensureLocalLeagueDb: () => ({}), leagueFantasyProvider: l => l.biwengerLeagueId ? 'biwenger' : 'local', normalize: String,
  mergeLeaguePayloads: (local, remote) => ({ leagues: [...local.leagues, ...remote.leagues] }),
  applyLeaguePayload: payload => { context.result = payload; state.activeLeagueId = payload.activeLeagueId; },
  writeLocalLeagueDb: db => { context.saved = db; }
});
vm.runInContext(source.slice(source.indexOf('const syncBiwengerLeagueCatalog ='), source.indexOf('const refreshBiwengerStatus =')), context);
(async () => {
  context.session = { connected: true, leagueId: 2, availableLeagues: [{ id: 2, name: 'Current', scoring: 'stats', scoreId: 3 }] };
  await vm.runInContext('syncBiwengerLeagueCatalog(session)', context);
  assert.equal(context.result.leagues.find(l => l.id === 'old').biwengerUnavailable, undefined, 'Partial catalog preserves previous membership');
  context.session.availableLeaguesComplete = true;
  await vm.runInContext('syncBiwengerLeagueCatalog(session)', context);
  assert.equal(context.result.leagues.find(l => l.id === 'old').biwengerUnavailable, true);
  assert.equal(context.saved.leagues.old.teamPlayers[0].id, 'saved', 'Former league data remains saved');
  assert.equal(context.result.leagues.find(l => l.id === 'manual').biwengerUnavailable, undefined);
  assert.equal(context.result.leagues.find(l => l.biwengerLeagueId === 2).scoring, 'stats');
  context.session.availableLeagues.push({ id: 9, name: 'Returned', scoring: 'as', scoreId: 1 });
  await vm.runInContext('syncBiwengerLeagueCatalog(session)', context);
  assert.equal(context.result.leagues.find(l => l.id === 'old').biwengerUnavailable, false, 'Membership returning restores saved league');
  console.log('Selected scoring and authoritative/partial league catalogs passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
