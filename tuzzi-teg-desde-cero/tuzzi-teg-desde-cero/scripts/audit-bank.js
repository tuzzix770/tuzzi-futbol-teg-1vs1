const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', 'data');
const questions = JSON.parse(fs.readFileSync(path.join(root, 'questions.json'), 'utf8'));
const proximity = JSON.parse(fs.readFileSync(path.join(root, 'proximity.json'), 'utf8'));
const ids = Object.keys(questions);
const errors = [];
const assets = path.join(__dirname, '..', 'public', 'assets');
if (ids.length !== 23) errors.push(`Se esperaban 23 clubes y hay ${ids.length}`);
for (const id of ids) {
  for (const kind of ['crest', 'fans']) if (!fs.existsSync(path.join(assets, `${id}-${kind}.png`))) errors.push(`${id}: falta ${kind}.png`);
  const deck = questions[id] || [];
  const prox = proximity[id] || [];
  if (deck.length !== 100) errors.push(`${id}: ${deck.length}/100 preguntas`);
  if (new Set(deck.map(q => q.text)).size !== deck.length) errors.push(`${id}: preguntas duplicadas`);
  if (deck.some(q => !q.text || !q.answer || !Array.isArray(q.acceptedAnswers) || !q.acceptedAnswers.length || !Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options).size !== 4 || !q.options.includes(q.answer))) errors.push(`${id}: tarjeta inválida u opciones incompletas`);
  if (prox.length !== 50) errors.push(`${id}: ${prox.length}/50 aproximaciones`);
  if (new Set(prox.map(q => q.text)).size !== prox.length) errors.push(`${id}: aproximaciones duplicadas`);
  if (prox.some(q => !q.text || !Number.isFinite(Number(q.answer)) || !q.unit)) errors.push(`${id}: aproximación inválida`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${ids.length} clubes · ${ids.length*100} tarjetas generales asignadas · ${ids.length*50} aproximaciones asignadas.`);
console.log('Aviso: hay tarjetas compartidas entre clubes; el servidor usa un historial global por partida para evitar repetir preguntas durante la misma partida.');
