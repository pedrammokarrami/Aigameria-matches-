import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildScenePayload,
  buildStep2Suggestions,
  computeHistogramDelta,
  computeLaplacianVariance,
  selectBackdropForQuery,
} from './visionLogic';

test('selectBackdropForQuery maps gaming genres deterministically', () => {
  assert.equal(selectBackdropForQuery(''), 0);
  assert.equal(selectBackdropForQuery('Valorant clutch guide'), 1);
  assert.equal(selectBackdropForQuery('FC 27 corner kick'), 2);
  assert.equal(selectBackdropForQuery('Elden Ring boss fight'), 3);
  assert.equal(selectBackdropForQuery('Tekken 8 combo frame data'), 4);
});

test('computeLaplacianVariance distinguishes flat blurry buffers from sharp edges', () => {
  // 4x4 completely flat buffer
  const flat = new Uint8Array(16).fill(100);
  assert.equal(computeLaplacianVariance(flat, 4, 4), 0);

  // 4x4 sharp checkerboard edge buffer
  const sharp = new Uint8Array([
    0, 255, 0, 255,
    255, 0, 255, 0,
    0, 255, 0, 255,
    255, 0, 255, 0,
  ]);
  assert.ok(computeLaplacianVariance(sharp, 4, 4) > 10000);
});

test('computeHistogramDelta returns 0 for identical histograms and > 0 for different ones', () => {
  assert.equal(computeHistogramDelta([10, 20, 30], [10, 20, 30]), 0);
  assert.equal(computeHistogramDelta([100, 0, 0], [0, 0, 100]), 2);
});

test('buildScenePayload deduplicates OCR lines and formats video timeline summary', () => {
  const payload = buildScenePayload({
    sourceType: 'video',
    engineMode: 'florence2-ocr',
    timeline: [
      {
        timestampSec: 1.5,
        caption: 'Boss arena phase one',
        ocrLines: ['MALENIA', 'HP 100%'],
        detections: [{ label: 'boss_bar', bbox: [10, 20, 100, 30] }],
      },
      {
        timestampSec: 4.0,
        caption: 'Phase two transition',
        ocrLines: ['MALENIA', 'WATERFOWL'],
        detections: [],
      },
    ],
  });
  assert.equal(payload.keyframeCount, 2);
  assert.deepEqual(payload.ocrText, ['MALENIA', 'HP 100%', 'WATERFOWL']);
  assert.ok(payload.summary.includes('[1.5s] Boss arena phase one'));
  assert.ok(payload.summary.includes('[4.0s] Phase two transition'));
});

test('buildStep2Suggestions includes all 3 external repo modules plus CompetitionsArena', () => {
  const cards = buildStep2Suggestions('Valorant', true);
  assert.equal(cards.length, 4);
  assert.deepEqual(
    cards.map((c) => c.id),
    ['Ai-petros-game-analyz', 'Aipetros--porojectot', 'Petros-gamepad', 'CompetitionsArena']
  );
  assert.equal(cards[0].subtitle, 'Vision Scene Ready');
});
