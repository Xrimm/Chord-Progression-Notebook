(function (root) {
  const SHARP = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const FLAT = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
  const KEYS = ['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'].flatMap(k => [k + ' major', k + ' minor']);
  const SHAPE = { '': [0,4,7], m: [0,3,7], dim: [0,3,6] };
  const SCALE = { major: [0,2,4,5,7,9,11], minor: [0,2,3,5,7,8,10] };
  const QUAL = { major: ['','m','m','','','m','dim'], minor: ['m','dim','','m','m','',''] };
  const ROMAN = ['i','ii','iii','iv','v','vi','vii'];
  const LETTERS = 'CDEFGAB', NATURAL = [0,2,4,5,7,9,11];
  function pitch(name) {
    let p = NATURAL[LETTERS.indexOf(name[0])];
    for (const a of name.slice(1)) p += a === '#' ? 1 : -1;
    return (p + 12) % 12;
  }
  function parseChord(s) {
    const m = /^([A-G](?:##|bb|#|b)?)(m|dim)?$/.exec(s);
    return m ? { root: pitch(m[1]), type: m[2] || '' } : null;
  }
  // Ejaan not mengikuti huruf tangga nada (F# major: vii = E#dim)
  function diatonic(key) {
    const [tonic, mode] = key.split(' ');
    return SCALE[mode].map((step, i) => {
      const letter = LETTERS[(LETTERS.indexOf(tonic[0]) + i) % 7];
      const d = (pitch(tonic) + step - pitch(letter) + 18) % 12 - 6;
      return letter + (d > 0 ? '#'.repeat(d) : 'b'.repeat(-d)) + QUAL[mode][i];
    });
  }
  function fromRoman(token, key) {
    const deg = ROMAN.indexOf(token.replace(/(°|o|dim)$/i, '').toLowerCase());
    return deg < 0 ? null : diatonic(key)[deg];
  }
  const midiNotes = chord => {
    const c = parseChord(chord);
    return SHAPE[c.type].map(i => 48 + c.root + i);
  };
  function detectChord(notes, key = 'C major') {
    const set = [...new Set(notes.map(n => n % 12))];
    if (set.length !== 3) return null;
    for (const r of set) for (const [type, shape] of Object.entries(SHAPE))
      if (shape.every(i => set.includes((r + i) % 12))) {
        const same = diatonic(key).find(c => { const p = parseChord(c); return p.root === r && p.type === type; });
        return same || (diatonic(key).join('').includes('b') ? FLAT : SHARP)[r] + type;
      }
    return null;
  }
  function detectKey(chords) {
    const id = c => { const p = parseChord(c); return p.root + p.type; };
    let best = 'C major', top = -1;
    for (const key of KEYS) {
      const set = diatonic(key).map(id);
      const score = chords.reduce((n, c) => n + (set.includes(id(c)) ? 2 : 0), 0) + (id(chords[0]) === set[0] ? 1 : 0);
      if (score > top) { top = score; best = key; }
    }
    return best;
  }
  const api = { KEYS, parseChord, diatonic, fromRoman, midiNotes, detectChord, detectKey };
  if (typeof module !== 'undefined') module.exports = api; else root.Music = api;
})(this);
