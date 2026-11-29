// ---------------------------------------------------------------- which day of your stay it is
// Only Day 1 exists so far, so this is always 1. ?day=N sets it for testing (e.g. ?debug&day=11).
// Things that unlock later read it: the 駅員さん's train questions only show from day 11 (3686-talk-ekiin.js).
const gameDay = Math.max(1, Math.floor(+params.get('day') || 1));
