'use strict';
const assert = require('node:assert/strict');
const { removeTerritoryPoints } = require('../lib/territory-scoring');
for (const color of ['blue', 'red']) {
  const players = [
    { id: 'blue-id', color: 'blue', score: 24 },
    { id: 'red-id', color: 'red', score: 24 }
  ];
  const loser = players.find(p => p.color === color);
  const territory = { owner: loser.id, pointsEarned: 8, specialBonusEarned: 4 };
  const result = removeTerritoryPoints(players, territory);
  assert.equal(result.removed, 12);
  assert.equal(loser.score, 12, `${color} debe perder los puntos del territorio`);
  assert.equal(territory.pointsEarned, 0);
  assert.equal(territory.specialBonusEarned, 0);
}
console.log('OK: el descuento funciona para azul y rojo, incluidos bonos especiales.');
