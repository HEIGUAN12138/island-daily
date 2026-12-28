/* 小岛日常 · 逻辑层测试：node tests/logic.test.js
 * 不依赖任何测试框架，直接断言；全部通过时退出码 0。
 */
'use strict';
const assert = require('node:assert/strict');
const DATA = require('../js/data.js');
const I = require('../js/logic.js');

const DAY = 24 * 60 * 60 * 1000;
const T0 = new Date(2026, 11, 28, 10, 0, 0).getTime(); // 本地时间 2026-12-28 10:00
const T1 = T0 + DAY; // 12-29
const T2 = T0 + 2 * DAY; // 12-30

function fakeStorage(initial) {
  const map = new Map(initial ? [['island-daily.save.v2', initial]] : []);
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    dump: () => map,
  };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('  ✓ ' + name);
}

console.log('小岛日常 · 逻辑层测试');

test('初始存档：日期、任务、默认装扮与家具', () => {
  const s = I.defaultState(T0);
  assert.equal(s.lastActiveDate, '2026-12-28');
  assert.equal(s.player.coins, 150);
  assert.equal(s.player.level, 1);
  assert.deepEqual(s.equipped, { hair: 'bob', outfit: 'hoodie', acc: 'none' });
  assert.deepEqual(s.owned.hair, ['bob']);
  assert.deepEqual(s.owned.outfit, ['hoodie']);
  assert.deepEqual(s.owned.acc, ['none']);
  assert.deepEqual(s.home.owned, ['rug']);
  assert.deepEqual(s.home.placed, ['rug']);
  for (const t of DATA.TASKS) assert.deepEqual(s.today.tasks[t.id], { done: false, claimed: false });
  assert.equal(I.activityOf(s), 0);
  assert.equal(I.pendingClaims(s), 0);
});

test('签到：只能签一次，连续天数按「昨天是否签过」计算', () => {
  const s = I.defaultState(T0);
  let r = I.signIn(s, T0);
  assert.equal(r.ok, true);
  assert.equal(r.count, 1);
  assert.equal(I.signIn(s, T0).ok, false);
  assert.equal(I.isClaimable(s, 'sign_in'), true);

  const c = I.claimTask(s, 'sign_in', T0);
  assert.equal(c.ok, true);
  assert.equal(s.player.coins, 170);
  assert.equal(s.player.exp, 10);
  assert.equal(I.claimTask(s, 'sign_in', T0).ok, false);

  // 第二天：重置 → 连续 +1
  I.syncDay(s, T1);
  assert.equal(s.today.tasks.sign_in.done, false);
  assert.equal(s.today.tasks.sign_in.claimed, false);
  r = I.signIn(s, T1);
  assert.equal(r.count, 2);

  // 中间断一天：从 1 重新算
  I.syncDay(s, T2 + DAY); // 跳过 12-30，到 12-31
  r = I.signIn(s, T2 + DAY);
  assert.equal(r.count, 1);
  assert.equal(s.lastActiveDate, '2026-12-31');
});

test('未完成 / 已领取 都不能领奖；领取是幂等的', () => {
  const s = I.defaultState(T0);
  assert.equal(I.claimTask(s, 'explore', T0).reason, 'not_done');
  I.completeTask(s, 'explore', T0);
  assert.equal(I.isClaimable(s, 'explore'), true);
  assert.equal(I.claimTask(s, 'explore', T0).ok, true);
  assert.equal(I.claimTask(s, 'explore', T0).reason, 'claimed');
  assert.equal(s.player.coins, 165);
  assert.equal(s.player.exp, 8);
});

test('活跃度：五项共 100，集满才能开宝箱', () => {
  const s = I.defaultState(T0);
  assert.equal(I.chestReady(s), false);
  assert.equal(I.claimChest(s, T0).reason, 'not_ready');
  for (const t of DATA.TASKS) { I.completeTask(s, t.id, T0); I.claimTask(s, t.id, T0); }
  assert.equal(I.activityOf(s), 100);
  assert.equal(I.chestReady(s), true);
  assert.equal(I.pendingClaims(s), 1);
  const before = s.player.coins;
  const r = I.claimChest(s, T0);
  assert.equal(r.ok, true);
  assert.equal(s.player.coins, before + 60);
  assert.equal(I.claimChest(s, T0).reason, 'claimed');
  assert.equal(I.pendingClaims(s), 0);
});

test('等级：经验溢出自动升级并保留余数', () => {
  const s = I.defaultState(T0);
  s.player.exp = 55;
  const r = I.grant(s, { exp: 10 });
  assert.equal(r.leveled, 1);
  assert.equal(s.player.level, 2);
  assert.equal(s.player.exp, 5);
  assert.equal(I.needExp(1), 60);
  assert.equal(I.needExp(2), 90);
});

test('跨天：自动重置任务与宝箱，保留金币/装扮/家具/收藏', () => {
  const s = I.defaultState(T0);
  I.signIn(s, T0); I.claimTask(s, 'sign_in', T0);
  I.visitLocation(s, 'plaza', T0);
  I.buyItem(s, 'hair', 'twin'); I.equipItem(s, 'hair', 'twin');
  const coins = s.player.coins; // 150+20-45=125
  assert.equal(coins, 125);
  const r = I.syncDay(s, T1);
  assert.equal(r.changed, true);
  assert.equal(s.lastActiveDate, '2026-12-29');
  assert.equal(s.today.date, '2026-12-29');
  assert.equal(s.today.tasks.sign_in.claimed, false);
  assert.equal(s.today.tasks.explore.done, false);
  assert.equal(s.player.coins, 125);
  assert.equal(s.equipped.hair, 'twin');
  assert.equal(s.keepsakes.plaza, 1);
  // 同一天再次检查不会重复重置
  assert.equal(I.syncDay(s, T1).changed, false);
});

test('日期倒退：不重置、不刷新，进度受保护', () => {
  const s = I.defaultState(T0);
  I.signIn(s, T0);
  I.syncDay(s, T1); // 先到 12-29
  I.signIn(s, T1);
  const r = I.syncDay(s, T0); // 时钟回到 12-28
  assert.equal(r.rollback, true);
  assert.equal(r.changed, false);
  assert.equal(s.lastActiveDate, '2026-12-29');
  assert.equal(s.today.tasks.sign_in.done, true);
  // 回到未来日期 12-29：不重复重置，签到仍算今天已签
  assert.equal(I.syncDay(s, T1).rollback, false);
  assert.equal(I.signIn(s, T1).ok, false);
});

test('时光机：offset +1 触发跨天重置；回到今天被识别为时间倒退', () => {
  const s = I.defaultState(T0);
  I.signIn(s, T0);
  I.setTimeOffset(s, 1);
  const r = I.syncDay(s, T0);
  assert.equal(r.changed, true);
  assert.equal(s.lastActiveDate, '2026-12-29');
  assert.equal(s.today.tasks.sign_in.done, false);
  I.setTimeOffset(s, 0);
  const back = I.syncDay(s, T0);
  assert.equal(back.rollback, true);
  assert.equal(s.lastActiveDate, '2026-12-29');
});

test('衣橱：购买、余额不足、换上/换下', () => {
  const s = I.defaultState(T0);
  assert.equal(I.equipItem(s, 'hair', 'twin').reason, 'not_owned');
  assert.equal(I.buyItem(s, 'hair', 'twin').ok, true);
  assert.equal(s.player.coins, 105);
  assert.equal(I.buyItem(s, 'hair', 'twin').reason, 'owned');
  assert.equal(s.owned.hair.includes('twin'), true);
  assert.equal(I.equipItem(s, 'hair', 'twin').changed, true);
  assert.equal(I.equipItem(s, 'hair', 'twin').changed, false);
  assert.equal(s.equipped.hair, 'twin');
  s.player.coins = 10;
  assert.equal(I.buyItem(s, 'outfit', 'cape').reason, 'poor');
  assert.equal(s.player.coins, 10);
});

test('小屋：拖放/收起的开关，购买后自动摆放，余额不足不扣款', () => {
  const s = I.defaultState(T0);
  assert.equal(I.toggleFurniture(s, 'rug').placed, false);
  assert.deepEqual(s.home.placed, []);
  assert.equal(I.toggleFurniture(s, 'rug').placed, true);
  assert.equal(I.toggleFurniture(s, 'sofa').reason, 'not_owned');
  assert.equal(I.buyFurniture(s, 'sofa').ok, true);
  assert.equal(s.player.coins, 70);
  assert.equal(I.isPlaced(s, 'sofa'), true);
  assert.equal(s.home.owned.includes('sofa'), true);
  s.player.coins = 0;
  assert.equal(I.buyFurniture(s, 'lamp').reason, 'poor');
  assert.equal(s.player.coins, 0);
});

test('地图：每个地点每天第一次逛得收藏，重复只提示', () => {
  const s = I.defaultState(T0);
  let r = I.visitLocation(s, 'beach', T0);
  assert.equal(r.ok, true);
  assert.equal(r.first, true);
  assert.equal(r.keepsake, '螺旋贝壳');
  assert.equal(s.keepsakes.beach, 1);
  assert.equal(s.today.tasks.explore.done, true);
  r = I.visitLocation(s, 'beach', T0);
  assert.equal(r.first, false);
  assert.equal(s.keepsakes.beach, 1);
  r = I.visitLocation(s, 'beach', T1);
  assert.equal(r.first, true);
  assert.equal(s.keepsakes.beach, 2);
  assert.equal(I.keepsakeTotal(s), 2);
  assert.equal(I.visitLocation(s, 'nope', T0).ok, false);
});

test('今日小记：空内容拒绝；同一天再次记事覆盖而不是追加', () => {
  const s = I.defaultState(T0);
  assert.equal(I.saveJournal(s, '   ', T0).reason, 'empty');
  assert.equal(I.saveJournal(s, '  今天海风很舒服  ', T0).ok, true);
  assert.equal(s.today.tasks.journal.done, true);
  assert.equal(I.journalForToday(s, T0).text, '今天海风很舒服');
  I.saveJournal(s, '改成这一句', T0);
  assert.equal(s.journal.length, 1);
  assert.equal(I.journalForToday(s, T0).text, '改成这一句');
  // 第二天重置后，今天的记事仍是可查的历史
  I.syncDay(s, T1);
  assert.equal(I.journalForToday(s, T0).text, '改成这一句');
  assert.equal(s.today.tasks.journal.done, false);
});

test('存档：保存→读取往返一致；损坏的 JSON 回退到全新存档', () => {
  const st = fakeStorage();
  const s = I.defaultState(T0);
  I.buyItem(s, 'acc', 'glasses');
  I.equipItem(s, 'acc', 'glasses');
  I.signIn(s, T0);
  assert.equal(I.save(st, s), true);
  const loaded = I.load(st, T0);
  assert.deepEqual(loaded, JSON.parse(JSON.stringify(s)));
  const broken = I.load(fakeStorage('{not json'), T0);
  assert.equal(broken.player.coins, 150);
  assert.equal(broken.lastActiveDate, '2026-12-28');
});

test('归一化：非法装扮/越界数值被纠正，旧结构自动补全', () => {
  const s = I.normalize({
    lastActiveDate: '2026-12-28',
    player: { name: '  ', coins: -5, exp: -1, level: 0 },
    equipped: { hair: 'hacked', outfit: 'hoodie', acc: 'nope' },
    owned: { hair: ['bob', 'hacked'], outfit: ['hoodie'], acc: ['none'] },
    home: { owned: ['rug', 'unknown'], placed: ['unknown', 'sofa'] },
    today: { date: '2026-12-28', tasks: { sign_in: { done: true, claimed: true }, nope: { done: true } } },
  }, T0);
  assert.equal(s.player.name, '小岛主');
  assert.equal(s.player.coins, 0);
  assert.equal(s.player.level, 1);
  assert.deepEqual(s.equipped, { hair: 'bob', outfit: 'hoodie', acc: 'none' });
  assert.deepEqual(s.owned.hair, ['bob']);
  assert.deepEqual(s.home.owned, ['rug']);
  assert.deepEqual(s.home.placed, []);
  assert.equal(s.today.tasks.sign_in.claimed, true);
  assert.equal(s.today.tasks.explore.done, false);
  assert.equal(s.today.tasks.nope, undefined);
});

test('导入导出：往返后状态一致；非法文本抛错', () => {
  const s = I.defaultState(T0);
  I.signIn(s, T0); I.saveJournal(s, '导出测试', T0);
  const text = I.exportText(s);
  const back = I.importText(text, T0);
  assert.equal(back.today.tasks.sign_in.done, true);
  assert.equal(I.journalForToday(back, T0).text, '导出测试');
  assert.throws(() => I.importText('[]', T0));
});

console.log('\n全部通过：' + passed + ' 项');
