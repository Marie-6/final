// ---------------------------------------------------------------- which day of your stay it is
// Starts at 1; sleeping moves to the next day (3694-new-day.js) and the save keeps it (3693). ?day=N sets it for testing (e.g. ?debug&day=11).
// Things that unlock later read it: the 駅員さん's train questions only show from day 11 (3686-talk-ekiin.js).
let gameDay = Math.max(1, Math.floor(+params.get('day') || 1));
