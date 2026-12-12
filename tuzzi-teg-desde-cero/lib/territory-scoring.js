'use strict';

// Descuenta los puntos ganados por el territorio al jugador que lo pierde.
// No depende del color ni de la posición del jugador en la sala.
function removeTerritoryPoints(players, territory) {
  if (!territory || !territory.owner) {
    return { removed: 0, previousOwnerId: null, previousScore: null };
  }
  const previousOwnerId = territory.owner;
  const previous = (players || []).find(p => p.id === previousOwnerId);
  const earned = Math.max(0, Number(territory.pointsEarned) || 0)
    + Math.max(0, Number(territory.specialBonusEarned) || 0);
  if (previous) previous.score = Math.max(0, (Number(previous.score) || 0) - earned);
  territory.pointsEarned = 0;
  territory.specialBonusEarned = 0;
  return { removed: earned, previousOwnerId, previousScore: previous ? previous.score : null };
}

module.exports = { removeTerritoryPoints };
