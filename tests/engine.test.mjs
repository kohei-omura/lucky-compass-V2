// 実行: node --test tests/*.test.mjs   （追加インストール不要）
// index.html の計算部分をそのまま読み込み、独立した実装や実際の暦と照合する
process.env.TZ = 'Asia/Tokyo';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
function load(values = {}, now) {
  const v = { bdate: '1990-10-05', btime: '15:30', zodiac: '天秤座', blood: 'O型', eto: '午', kyusei: '一白水星', sei: '山田', mei: '太郎', ...values };
  const el = id => ({ value: v[id] ?? '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, querySelectorAll: () => [], appendChild() {}, addEventListener() {}, setAttribute() {}, getContext: () => null });
  const els = {};
  const document = { getElementById: id => els[id] ??= el(id), createElement: el, querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, body: el('body') };
  const D = now ? class extends Date { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return +new Date(now); } } : Date;
  const c = { document, console, Math, Date: D, setInterval() {}, setTimeout() {}, navigator: {}, screen: {}, devicePixelRatio: 1, btoa, atob, localStorage: { length: 0, key: () => null, getItem: () => null, setItem() {} }, sessionStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: true }), addEventListener() {}, innerWidth: 375, innerHeight: 800 };
  vm.createContext(c); vm.runInContext(script, c); return c;
}
const app = load();
const day = (y, m, d) => new Date(y, m - 1, d, 12);

test('六曜・日干支・開運日（2026年の実データ）', () => {
  assert.equal(app.getRokuyo(day(2026, 7, 16)), '友引');
  assert.equal(app.getDayKan(day(2026, 12, 25)), '癸酉');
  assert.equal(app.getDayKyusei(day(2026, 7, 16)), '九紫火星');
  const days = k => Array.from({ length: 31 }, (_, i) => i + 1).filter(d => app.getKaiunBadges(day(2026, 7, d)).some(b => b.k === k));
  assert.deepEqual(days('ichiryu'), [6, 7, 10, 19, 22, 31]);
  assert.deepEqual(days('tensha'), [19]);
  assert.deepEqual(days('fujoju'), [5, 13, 19, 27]);
});

test('旧暦: 朔と中気が同じ日になる年も閏月を正しく置く', () => {
  const l = (y, m, d) => { const x = app._lunarMD(day(y, m, d)); return [x.year, x.month, x.day, x.leap].join('/'); };
  assert.equal(l(2025, 7, 25), '2025/6/1/true');
  assert.equal(l(2025, 8, 23), '2025/7/1/false');
  assert.equal(l(2017, 6, 24), '2017/5/1/true');    // 日本は閏5月（中国は閏6月）
  assert.equal(l(2023, 3, 22), '2023/2/1/true');
});

test('紫微斗数: 独立した実装(iztro)の命盤と一致する', () => {
  const T = '子丑寅卯辰巳午未申酉戌亥';
  const fixtures = [{"d":"1990-10-05","h":15,"ming":"丑","kyoku":"火","紫微星":"卯","天府星":"丑","右弼":"卯","文昌":"寅","文曲":"子","火星":"酉","鈴星":"亥","天魁":"丑"},
  {"d":"1975-01-20","h":22,"ming":"寅","kyoku":"火","紫微星":"子","天府星":"辰","右弼":"亥","文昌":"亥","文曲":"卯","火星":"子","鈴星":"寅","天魁":"丑"},
  {"d":"1988-09-03","h":1,"ming":"未","kyoku":"火","紫微星":"辰","天府星":"子","右弼":"辰","文昌":"酉","文曲":"巳","火星":"卯","鈴星":"亥","天魁":"丑"},
  {"d":"2004-12-31","h":12,"ming":"午","kyoku":"土","紫微星":"巳","天府星":"亥","右弼":"子","文昌":"辰","文曲":"戌","火星":"申","鈴星":"辰","天魁":"丑"},
  {"d":"1962-06-15","h":17,"ming":"酉","kyoku":"土","紫微星":"卯","天府星":"丑","右弼":"午","文昌":"丑","文曲":"丑","火星":"戌","鈴星":"子","天魁":"卯"},
  {"d":"2020-07-08","h":9,"ming":"丑","kyoku":"火","紫微星":"辰","天府星":"子","右弼":"午","文昌":"巳","文曲":"酉","火星":"未","鈴星":"卯","天魁":"丑"}];
  for (const { d, h, ming, kyoku, ...stars } of fixtures) {
    const r = app.calcZiweiChart(d, String(h).padStart(2, '0') + ':30');
    assert.equal(r.mingGongBranch, ming, d); assert.equal(r.bureauName[0], kyoku, d);
    for (const s in stars) assert.equal(T[{ ...r.stars, ...r.subStars }[s]], stars[s], d + s);
  }
});

test('生年月日からの自動判定（立春前生まれは前年の九星）', () => {
  const p = d => Object.values(app.calcProfile(d)).join();
  assert.equal(p('1990-10-05'), '一白水星,午,天秤座');
  assert.equal(p('1991-02-03'), '一白水星,未,水瓶座');
  assert.equal(p('1991-02-04'), '九紫火星,未,水瓶座');
  assert.equal(app.calcProfile(''), null);
});

test('月相: 満月・新月の時刻で黄経差が180°・0°になる', () => {
  assert.ok(Math.abs(app.getMoon(new Date('2026-12-24T01:28:00Z')).phase - 180) < 0.5);
  const nm = app.getMoon(new Date('2026-08-12T17:37:00Z')).phase; assert.ok(Math.min(nm, 360 - nm) < 0.5);
});

test('朝9時より前でも、その日の日柱で占う', () => {
  assert.match(load({}, '2026-12-25T08:00:00+09:00').computeAll().ssMsg, /癸酉/);
});

test('カレンダーの総合運は「今日の運勢」と同じ値', () => {
  const now = '2026-12-25T10:00:00+09:00', c = load({}, now);
  assert.equal(c.getDayInfo(2026, 11, 25).f.total, c.computeAll().total);
});

test('ガチャの点数は、他のゲームの選択に左右されない', () => {
  const s = app.combinedSeed(day(2026, 12, 25)), score = g => app.rankGacha(s, g).find(x => x.game === '原神').score;
  assert.equal(score(['原神']), score(['ウマ娘', 'NIKKE', '原神']));
  const [games, lucky] = vm.runInContext('[GAMES, GACHA_LUCKY]', app);
  assert.deepEqual([...games].filter(g => !lucky[g]), []);
});

test('外部の文字列をHTMLとして解釈させない', () => {
  assert.equal(app.esc('<img src=x onerror="a(\'b\')">'), '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;');
});

test('姓名判断: 五格・霊数・々・かな・手入力・未対応の字', () => {
  const g = (...a) => { const r = app.calcSeimei(...a); return Object.fromEntries(r.kaku.map(k => [k.n, k.v])); };
  assert.deepEqual(g('山田', '太郎'), { 総格: 21, 人格: 9, 地格: 13, 外格: 12, 天格: 8 });
  assert.deepEqual(g('林', '誠'), { 総格: 21, 人格: 21, 地格: 14, 外格: 2, 天格: 9 });           // 一字姓・一字名
  assert.deepEqual([...app.calcSeimei('佐々木', 'さくら').strokes], [7, 7, 4, 3, 1, 2]);
  assert.deepEqual([...app.calcSeimei('髙橋', 'ジュン').strokes], [11, 16, 5, 2, 2]);
  assert.equal(g('山田', '太郎', '3,5,4,10').総格, 22);
  assert.equal(g('山田', '太郎', '3,5').総格, 21);                                              // 個数が合わない指定は使わない
  assert.deepEqual([...app.calcSeimei('A田', '太郎').missing], ['A']);
  assert.equal(app.calcSeimei('', '太郎'), null);
});

test('姓名判断: 81数すべてに吉凶があり、82以上は80を引いて読む', () => {
  const n = {}; for (let i = 1; i <= 81; i++) n[app.suri(i)] = (n[app.suri(i)] || 0) + 1;
  assert.deepEqual(n, { 大吉: 25, 凶: 32, 吉: 10, 半吉: 14 });
  assert.equal(app.suri(82), app.suri(2));
});

test('姓名が鑑定できない時は、総合点から外して計算を続ける', () => {
  const r = load({ sei: '', mei: '' }).computeAll();
  assert.equal(r.seimeis, null); assert.ok(r.total > 40 && r.total < 100);
});

test('出生時刻・血液型が未入力でも、その占いを外して総合点を出す', () => {
  const r = load({ btime: '', blood: '' }).computeAll();
  assert.equal(r.zs, null); assert.equal(r.bs, null); assert.ok(r.total > 40 && r.total < 100);
});

test('公開ファイルに個人の初期値を入れない', () => {
  for (const id of ['bdate', 'btime', 'uname', 'sei', 'mei', 'strokes', 'situation', 'defloc'])
    assert.doesNotMatch(html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`))[0], /value=/, id);
  for (const id of ['zodiac', 'blood', 'eto', 'kyusei'])
    assert.match(html.match(new RegExp(`<select id="${id}">[\\s\\S]*?</select>`))[0], /<option value="" selected>/, id);
});

test('引き継ぎコード: 自分の設定だけを壊さず運ぶ', () => {
  const box = o => { const m = new Map(Object.entries(o)); return { m, get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  const make = (storage, codePrefix = 'LUCKYCOMPASS-MOVE1:') => app.createMove({ codePrefix, keyPrefixes: ['luckyCompass.'], storage });
  const data = '{"uname":"山田🔮","games":["原神"]}';
  const from = make(box({ 'luckyCompass.v1': data, other_app: 'x' })), dest = box({}), to = make(dest);
  assert.equal(to.apply('貼り付け: ' + from.code() + '\n'), 1);
  assert.deepEqual([...dest.m], [['luckyCompass.v1', data]]);
  for (const bad of ['', 'ただの文章', 'LUCKYCOMPASS-MOVE1:壊れた', make(box({ 'luckyCompass.v1': data }), 'OTHER-MOVE1:').code()]) assert.equal(to.apply(bad), 0);
});

test('アイコン: 参照先のファイルがすべてあり、版の指定がそろっている', () => {
  const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const refs = [...html.matchAll(/<link rel="[^"]*icon"[^>]*href="([^"]+)"/g)].map(m => m[1])
    .concat(JSON.parse(read('manifest.webmanifest')).icons.map(i => i.src), [...read('sw.js').matchAll(/'\.\/((?:icon|apple)[^']*)'/g)].map(m => m[1]));
  assert.ok(refs.length >= 10);
  for (const r of refs) { const [f, q] = r.split('?'); assert.ok(fs.existsSync(new URL('../' + f, import.meta.url)), f); assert.equal(q, 'v=3', r); }
});
