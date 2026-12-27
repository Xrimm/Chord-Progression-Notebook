const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const M = require('./public/music.js');

const app = express();
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'chord_notebook'
});
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/vendor', express.static(path.join(__dirname, 'node_modules/@tonejs/midi/build')));

const wrap = fn => (req, res, next) => fn(req, res).catch(next);
function clean(body = {}) {
  const chords = Array.isArray(body.chords) ? body.chords.map(String) : [];
  const key = String(body.key || ''), genre = String(body.genre || '').trim();
  if (!chords.length || chords.length > 16 || !chords.every(c => M.parseChord(c))) return null;
  if (!M.KEYS.includes(key) || !genre || genre.length > 50) return null;
  return [chords.join(' '), key, genre, String(body.note || '').slice(0, 500)];
}

app.get('/api/progressions', wrap(async (req, res) => {
  const where = [], args = [];
  if (req.query.genre) { where.push('genre LIKE ?'); args.push(`%${req.query.genre}%`); }
  if (req.query.key) { where.push('key_name = ?'); args.push(req.query.key); }
  const [rows] = await db.query(
    `SELECT * FROM progressions ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC`, args);
  res.json(rows.map(r => ({ ...r, chords: r.chords.split(' ') })));
}));
app.post('/api/progressions', wrap(async (req, res) => {
  const v = clean(req.body);
  if (!v) return res.status(400).json({ error: 'Data tidak valid' });
  const [r] = await db.query('INSERT INTO progressions (chords,key_name,genre,note) VALUES (?,?,?,?)', v);
  res.status(201).json({ id: r.insertId });
}));
app.put('/api/progressions/:id', wrap(async (req, res) => {
  const v = clean(req.body);
  if (!v) return res.status(400).json({ error: 'Data tidak valid' });
  await db.query('UPDATE progressions SET chords=?,key_name=?,genre=?,note=? WHERE id=?', [...v, req.params.id]);
  res.json({ ok: true });
}));
app.delete('/api/progressions/:id', wrap(async (req, res) => {
  await db.query('DELETE FROM progressions WHERE id=?', [req.params.id]);
  res.json({ ok: true });
}));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Server/database bermasalah, cek terminal' });
});
app.listen(3000, () => console.log('http://localhost:3000'));
