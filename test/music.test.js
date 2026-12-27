const test = require('node:test');
const assert = require('node:assert');
const M = require('../public/music.js');
test('7 derajat di 3 key', () => {
  for (const [key, expected] of [['C major','C Dm Em F G Am Bdim'],
    ['G major','G Am Bm C D Em F#dim'], ['F major','F Gm Am Bb C Dm Edim']])
    assert.deepStrictEqual(['I','ii','iii','IV','V','vi','vii°'].map(r => M.fromRoman(r, key)), expected.split(' '));
});
test('deteksi chord dan key', () => {
  assert.strictEqual(M.detectChord([57, 60, 64]), 'Am');
  assert.strictEqual(M.detectKey(['C','Am','F','G']), 'C major');
});
