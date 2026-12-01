import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFanSplit,
  computePredictionReturn,
  DISCIPLINE_ORDER,
  DISCIPLINE_THEMES,
  filterMatchesByDisciplineAndMode,
  formatCountdown,
  rankHeroMajors,
  summarizeUserActivity,
  validateQuickChallenge,
  wrapCarouselIndex,
} from './competitionsLogic';
import type {
  CompetitionMatch,
  MajorTournament,
  PredictionSlip,
} from '../types/competitions';

const sampleMatchA: CompetitionMatch = {
  id: 'm1',
  title: 'Mirage Premier Clash',
  gameTitle: 'Counter-Strike 2',
  discipline: 'cs2',
  mode: 'squad',
  status: 'LIVE',
  scheduledAt: '2026-12-01T12:00:00Z',
  sideA: { id: 'a', name: 'Natus Five', tag: 'NTV', mmrOrRank: '29100 ELO', winRatePct: 74 },
  sideB: { id: 'b', name: 'Vortex Aim', tag: 'VTX', mmrOrRank: '28600 ELO', winRatePct: 68 },
  likesCount: 120,
  userLiked: false,
  userJoined: true,
  fanSupport: { sideAFans: 64, sideBFans: 36, userSupportedSide: 'A' },
  predictionOdds: { sideAOdds: 1.65, sideBOdds: 2.35, totalPoolVolume: 5000, currencyUnit: 'PTS' },
  formatLabel: '5v5 Premier · Bo3',
};

const sampleMatchB: CompetitionMatch = {
  ...sampleMatchA,
  id: 'm2',
  title: 'Iron Fist Main Event',
  gameTitle: 'Tekken 8',
  discipline: 'fighting',
  mode: 'solo',
  userJoined: false,
  fanSupport: { sideAFans: 180, sideBFans: 120, userSupportedSide: null },
  predictionOdds: { sideAOdds: 1.45, sideBOdds: 2.8, totalPoolVolume: 12000, currencyUnit: 'PTS' },
  formatLabel: 'FT3',
};

test('computeFanSplit computes 50/50 on zero fans and exact percentages otherwise', () => {
  assert.deepEqual(computeFanSplit(0, 0), { sideAPct: 50, sideBPct: 50, totalFans: 0 });
  assert.deepEqual(computeFanSplit(64, 36), { sideAPct: 64, sideBPct: 36, totalFans: 100 });
  assert.deepEqual(computeFanSplit(-5, 10), { sideAPct: 0, sideBPct: 100, totalFans: 10 });
});

test('filterMatchesByDisciplineAndMode filters strictly by discipline and mode', () => {
  const list = [sampleMatchA, sampleMatchB];
  assert.equal(filterMatchesByDisciplineAndMode(list, 'all', 'squad').length, 1);
  assert.equal(filterMatchesByDisciplineAndMode(list, 'fighting', 'solo').length, 1);
  assert.equal(filterMatchesByDisciplineAndMode(list, 'fighting', 'squad').length, 0);
});

test('DISCIPLINE_THEMES assigns unique card variants to all 5 disciplines', () => {
  const variants = new Set(DISCIPLINE_ORDER.map((id) => DISCIPLINE_THEMES[id].cardVariant));
  assert.equal(variants.size, 5);
  assert.equal(DISCIPLINE_THEMES.fc27.cardVariant, 'fc-scorebug');
  assert.equal(DISCIPLINE_THEMES.cs2.cardVariant, 'cs2-major-hud');
  assert.equal(DISCIPLINE_THEMES.cod.cardVariant, 'cod-lobby');
  assert.equal(DISCIPLINE_THEMES.moba.cardVariant, 'moba-draft');
  assert.equal(DISCIPLINE_THEMES.fighting.cardVariant, 'fighting-versus');
});

test('validateQuickChallenge enforces match title and realistic prediction pool stake', () => {
  assert.equal(
    validateQuickChallenge({
      title: 'ab',
      discipline: 'fc27',
      mode: 'solo',
      initialPoolStake: 1000,
    }).valid,
    false
  );
  assert.equal(
    validateQuickChallenge({
      title: 'Champions Cup Clash',
      discipline: 'fc27',
      mode: 'solo',
      initialPoolStake: 50,
    }).valid,
    false
  );
  assert.equal(
    validateQuickChallenge({
      title: 'Champions Cup Clash',
      discipline: 'fc27',
      mode: 'solo',
      initialPoolStake: 2500,
    }).valid,
    true
  );
});

test('wrapCarouselIndex wraps cleanly in both directions', () => {
  assert.equal(wrapCarouselIndex(-1, 5), 4);
  assert.equal(wrapCarouselIndex(5, 5), 0);
  assert.equal(wrapCarouselIndex(2, 5), 2);
  assert.equal(wrapCarouselIndex(3, 0), 0);
});

test('rankHeroMajors orders majors by fan count and prediction pool volume', () => {
  const majors: MajorTournament[] = [
    {
      id: '1',
      name: 'Low',
      gameTitle: 'FC',
      discipline: 'fc27',
      tier: 'Major',
      status: 'UPCOMING',
      startsAt: '2026-12-02T10:00:00Z',
      prizePool: '$100k',
      region: 'EU',
      registeredCount: 16,
      fanCount: 1000,
      poolVolume: 5000,
      currencyUnit: 'PTS',
    },
    {
      id: '2',
      name: 'High',
      gameTitle: 'CS2',
      discipline: 'cs2',
      tier: 'Major',
      status: 'LIVE',
      startsAt: '2026-12-01T10:00:00Z',
      prizePool: '$1M',
      region: 'Stockholm',
      registeredCount: 24,
      fanCount: 25000,
      poolVolume: 300000,
      currencyUnit: 'PTS',
    },
  ];
  assert.equal(rankHeroMajors(majors)[0].id, '2');
});

test('computePredictionReturn and summarizeUserActivity aggregate activity accurately', () => {
  assert.equal(computePredictionReturn(1000, 1.85), 1850);
  const slips: PredictionSlip[] = [
    {
      id: 'slip-1',
      matchId: 'm1',
      matchTitle: 'Mirage Premier Clash',
      discipline: 'cs2',
      side: 'A',
      sideName: 'Natus Five',
      sideTag: 'NTV',
      odds: 1.65,
      stake: 1000,
      potentialReturn: 1650,
      placedAt: '2026-12-01T12:00:00Z',
    },
  ];
  const summary = summarizeUserActivity([sampleMatchA, sampleMatchB], slips);
  assert.equal(summary.joinedMatches.length, 1);
  assert.equal(summary.ralliedCount, 1);
  assert.equal(summary.totalStaked, 1000);
  assert.equal(summary.totalPotentialReturn, 1650);
});

test('formatCountdown formats future timestamps and LIVE for past timestamps', () => {
  const base = Date.parse('2026-12-01T10:00:00Z');
  assert.equal(formatCountdown('2026-12-01T09:00:00Z', base), 'LIVE');
  assert.equal(formatCountdown('2026-12-01T12:30:00Z', base), '02h 30m');
  assert.equal(formatCountdown('2026-12-03T14:00:00Z', base), '02d 04h');
});
