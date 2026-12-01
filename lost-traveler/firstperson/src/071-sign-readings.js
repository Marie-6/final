// ---------------------------------------------------------------- readings for signs made from a bare word (shop signs, banner flags, tenant towers)
// so every sign in the street can be tapped and read aloud like the ones in hint (070). Keyed by the text painted on the sign.
const sr = (k, r, ro, en, zh) => ({ ruby: [[k, r]], ro, en, zh });
const SIGN_READ = {
  '八百屋': sr('八百屋', 'やおや', 'yaoya', 'Greengrocer', '蔬菜店'),
  'クリーニング': sr('クリーニング', '', 'kurīningu', 'Dry cleaner', '洗衣店'),
  'パン屋 こむぎ': { ruby: [['パン', ''], ['屋', 'や'], [' こむぎ', '']], ro: "pan'ya komugi", en: 'Komugi Bakery', zh: '小麦面包店' },
  '喫茶': sr('喫茶', 'きっさ', 'kissa', 'Coffee shop', '咖啡馆'),
  '花屋': sr('花屋', 'はなや', 'hanaya', 'Florist', '花店'),
  '床屋': sr('床屋', 'とこや', 'tokoya', 'Barber', '理发店'),
  '酒': sr('酒', 'さけ', 'sake', 'Liquor shop', '酒铺'),
  '不動産': sr('不動産', 'ふどうさん', 'fudōsan', 'Real estate agent', '房地产中介'),
  '弁当': sr('弁当', 'べんとう', 'bentō', 'Boxed lunches', '便当'),
  '新発売': sr('新発売', 'しんはつばい', 'shin-hatsubai', 'New!', '新品上市'),
  'からあげ': sr('からあげ', '', 'karaage', 'Fried chicken', '炸鸡块'),
  'ラーメン': sr('ラーメン', '', 'rāmen', 'Ramen', '拉面'),
  '餃子': sr('餃子', 'ぎょうざ', 'gyōza', 'Dumplings', '饺子'),
  'おしながき': sr('おしながき', '', 'oshinagaki', 'Menu', '菜单'),
  // tenant tower floors (120 TENANTS)
  '英会話': sr('英会話', 'えいかいわ', 'eikaiwa', 'English conversation school', '英语会话'),
  '整骨院': sr('整骨院', 'せいこついん', 'seikotsuin', 'Bone-setting clinic', '正骨院'),
  '学習塾': sr('学習塾', 'がくしゅうじゅく', 'gakushū juku', 'Cram school', '补习班'),
  '歯科': sr('歯科', 'しか', 'shika', 'Dentist', '牙科'),
  'カラオケ': sr('カラオケ', '', 'karaoke', 'Karaoke', '卡拉OK'),
  'ネイル': sr('ネイル', '', 'neiru', 'Nail salon', '美甲店'),
  'ヨガ': sr('ヨガ', '', 'yoga', 'Yoga', '瑜伽'),
  '美容室': sr('美容室', 'びようしつ', 'biyōshitsu', 'Hair salon', '美发店'),
  '税理士': sr('税理士', 'ぜいりし', 'zeirishi', 'Tax accountant', '税务师'),
  '鍼灸院': sr('鍼灸院', 'しんきゅういん', 'shinkyūin', 'Acupuncture clinic', '针灸院'),
  'ピアノ': sr('ピアノ', '', 'piano', 'Piano lessons', '钢琴教室'),
};
// a tenant tower reads its floors top to bottom: 英会話・歯科・ヨガ
function signReadList(words) {
  const its = [...new Set(words)].map(w => SIGN_READ[w]).filter(Boolean);   // a business on two floors is read once
  if (!its.length) return null;
  return { ruby: its.flatMap((i, n) => n ? [['・', ''], ...i.ruby] : i.ruby), ro: its.map(i => i.ro).join(' · '), en: its.map(i => i.en).join(', '), zh: its.map(i => i.zh).join('、') };
}
