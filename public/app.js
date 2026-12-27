const $ = id => document.getElementById(id);
let editId = null, audio;
for (const k of Music.KEYS) { $('key').add(new Option(k)); $('fKey').add(new Option(k)); }
$('key').value = 'C major';
const say = t => $('msg').textContent = t;
function readChords() {
  const tokens = $('chords').value.trim().split(/[\s,–|-]+/).filter(Boolean);
  const list = tokens.map(t => $('mode').value === 'roman'
    ? Music.fromRoman(t, $('key').value) : (Music.parseChord(t) ? t : null));
  return list.length && list.length <= 16 && list.every(Boolean) ? list : null;
}
function chips(box, chords) {
  box.replaceChildren(...chords.map(c => Object.assign(document.createElement('span'), { textContent: c })));
}
function preview() { chips($('preview'), readChords() || []); }
['chords', 'key', 'mode'].forEach(id => $(id).oninput = preview);
function play(chords, box) {
  audio ||= new AudioContext();
  audio.resume();
  chords.forEach((c, i) => {
    const at = audio.currentTime + 0.05 + i;
    for (const n of Music.midiNotes(c)) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'triangle';
      o.frequency.value = 440 * 2 ** ((n - 69) / 12);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.15, at + 0.02);
      g.gain.linearRampToValueAtTime(0, at + 0.95);
      o.connect(g).connect(audio.destination);
      o.start(at); o.stop(at + 1);
    }
    const chip = box.children[i];
    setTimeout(() => chip?.classList.add('on'), i * 1000);
    setTimeout(() => chip?.classList.remove('on'), i * 1000 + 950);
  });
}
function download(p) {
  const midi = new Midi();
  midi.header.setTempo(120);
  const track = midi.addTrack();
  p.chords.forEach((c, i) => Music.midiNotes(c).forEach(n => track.addNote({ midi: n, time: i * 2, duration: 2 })));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([midi.toArray()], { type: 'audio/midi' }));
  a.download = `progression-${p.id}.mid`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
// Satu file = satu progression; note yang mulai bersamaan = satu chord
$('file').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    if (file.size > 1e6) throw Error('Ukuran file maksimal 1 MB');
    const midi = new Midi(await file.arrayBuffer());
    const track = midi.tracks.find(t => t.channel !== 9 && t.notes.length);
    if (!track) throw Error('File tidak berisi note');
    const groups = [];
    for (const n of [...track.notes].sort((a, b) => a.ticks - b.ticks)) {
      const last = groups.at(-1);
      if (last && n.ticks - last.tick <= midi.header.ppq / 8) last.notes.push(n.midi);
      else groups.push({ tick: n.ticks, notes: [n.midi] });
    }
    if (groups.length > 16) throw Error('Maksimal 16 chord per file');
    let chords = groups.map(g => Music.detectChord(g.notes));
    if (!chords.every(Boolean)) throw Error('Ada chord yang bukan block triad mayor/minor/dim');
    const key = Music.detectKey(chords);
    chords = groups.map(g => Music.detectChord(g.notes, key));
    reset();
    $('key').value = key;
    $('chords').value = chords.join(' ');
    $('note').value = `Dari file ${file.name}`;
    preview();
    say('Berhasil dibaca. Cek key, isi genre, lalu simpan.');
  } catch (err) { say(err.message || 'File MIDI tidak bisa dibaca'); }
};
function reset() {
  editId = null;
  ['chords', 'genre', 'note'].forEach(id => $(id).value = '');
  $('mode').value = 'name';
  $('formTitle').textContent = 'Catat progression';
  say(''); preview();
}
async function api(url, method = 'GET', body) {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw Error(data.error);
  return data;
}
const button = (text, fn) => Object.assign(document.createElement('button'), { textContent: text, onclick: fn });
async function load() {
  try {
    const q = new URLSearchParams({ genre: $('fGenre').value, key: $('fKey').value });
    const rows = await api('/api/progressions?' + q);
    $('list').replaceChildren(...rows.map(p => {
      const li = document.createElement('li'), box = document.createElement('div');
      const info = document.createElement('p'), row = document.createElement('div');
      box.className = 'chords'; row.className = 'row';
      chips(box, p.chords);
      info.textContent = `${p.key_name}, ${p.genre}. ${p.note || ''}`;
      row.append(
        button('Putar', () => play(p.chords, box)),
        button('Unduh .mid', () => download(p)),
        button('Ubah', () => {
          reset(); editId = p.id;
          $('formTitle').textContent = 'Ubah progression';
          $('key').value = p.key_name; $('chords').value = p.chords.join(' ');
          $('genre').value = p.genre; $('note').value = p.note || '';
          preview(); scrollTo(0, 0);
        }),
        button('Hapus', async () => {
          if (!confirm('Hapus progression ini?')) return;
          try { await api('/api/progressions/' + p.id, 'DELETE'); if (editId === p.id) reset(); load(); }
          catch (err) { say(err.message); }
        }));
      li.append(box, info, row);
      return li;
    }));
    if (!rows.length) $('list').textContent = 'Belum ada progression yang cocok.';
  } catch (err) { $('list').textContent = err.message; }
}
$('play').onclick = () => { const c = readChords(); c ? play(c, $('preview')) : say('Chord belum valid'); };
$('reset').onclick = reset;
$('save').onclick = async () => {
  const chords = readChords();
  if (!chords || !$('genre').value.trim()) return say('Isi chord yang valid dan genre');
  try {
    await api('/api/progressions' + (editId ? '/' + editId : ''), editId ? 'PUT' : 'POST',
      { chords, key: $('key').value, genre: $('genre').value, note: $('note').value });
    reset(); say('Tersimpan'); load();
  } catch (err) { say(err.message); }
};
$('fGenre').oninput = $('fKey').onchange = load;
load();
