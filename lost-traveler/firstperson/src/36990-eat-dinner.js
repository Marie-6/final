// ---------------------------------------------------------------- Day 1 mission: 晩ごはんを 食べる (eat dinner)
// After 佐藤さん's おやすみなさい (3689) the goal card asks you to eat dinner before the diary. Any meal counts: the last
// bite at ラーメン 一番's counter (36985) or the last bite of a konbini hot snack (36987) calls dinnerEaten().
// The signpost (329) points at whichever door is nearer: the ramen shop's or みなとマート's.
function dinnerSpot() {
  const spots = [];
  if (RAMEN.door) spots.push({ x: RAMEN.door.x, z: RAMEN.door.home, y: .15 });
  if (KONBINI.fx) spots.push({ x: KONBINI.fx, z: KONBINI.dz, y: .15 });
  if (!spots.length) return null;
  const d = s => Math.hypot(s.x - player.pos.x, s.z - player.pos.z);
  return spots.reduce((a, b) => d(b) < d(a) ? b : a);
}
function dinnerEaten() {
  if (goalStep !== goalAt('dinner')) return;
  setTimeout(() => {
    goalReach(goalAt('diary'));
    toast(lang === 'en' ? 'おなか いっぱい！ · onaka ippai · I\'m full! Now home to room 201.' : 'おなか いっぱい！ · 吃饱了！回201号房间吧。', 3200);
  }, 2400);   // after ごちそうさまでした
}
