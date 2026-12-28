/* 小岛日常 · 纯逻辑层（无 DOM 依赖；浏览器与 Node 通用，可单测）
 *
 * 设计要点：
 * 1. 所有函数直接修改传入的 state，返回值只描述本次操作结果；
 * 2. 日期一律用「本地日期」YYYY-MM-DD（避免 UTC 跨天漂移）；
 * 3. state.timeOffset 是演示用的「时光机」：effectiveNow = 真实时间 + offset 天；
 * 4. 跨天重置只在 effectiveToday > lastActiveDate 时发生；日期倒退则保护进度。
 */
(function (root, factory) {
  const DATA = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.DATA;
  const Island = factory(DATA);
  if (typeof module !== 'undefined' && module.exports) module.exports = Island;
  root.Island = Island;
})(typeof window !== 'undefined' ? window : globalThis, function (DATA) {
  'use strict';

  const DAY_MS = 24 * 60 * 60 * 1000;
  const STORAGE_KEY = 'island-daily.save.v2';
  const VERSION = 2;

  /* ---------- 日期工具 ---------- */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseKey(key) {
    const p = String(key).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2], 12, 0, 0);
  }
  function addDays(key, delta) {
    const d = parseKey(key);
    d.setDate(d.getDate() + delta);
    return dateKey(d);
  }
  function weekdayCN(key) { return '日一二三四五六'[parseKey(key).getDay()]; }
  function fmtCN(key) {
    const d = parseKey(key);
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }
  function effectiveNow(state, now) { return now + (state.timeOffset || 0) * DAY_MS; }
  function effectiveToday(state, now) { return dateKey(new Date(effectiveNow(state, now))); }

  /* ---------- 定义查询 ---------- */
  function taskDef(id) { return DATA.TASKS.find((t) => t.id === id) || null; }
  function itemDef(cat, id) { return (DATA.ITEMS[cat] || []).find((i) => i.id === id) || null; }
  function furnitureDef(id) { return DATA.FURNITURE.find((f) => f.id === id) || null; }
  function locationDef(id) { return DATA.LOCATIONS.find((l) => l.id === id) || null; }

  /* ---------- 等级 ---------- */
  function needExp(level) { return 60 + (level - 1) * 30; }
  function levelProgress(state) {
    const level = state.player.level;
    const need = needExp(level);
    return { level, exp: state.player.exp, need, ratio: Math.max(0, Math.min(1, state.player.exp / need)) };
  }

  /* ---------- 初始与归一化 ---------- */
  function freshTasks() {
    const t = {};
    for (const task of DATA.TASKS) t[task.id] = { done: false, claimed: false };
    return t;
  }

  function defaultState(now) {
    const today = dateKey(new Date(now));
    const owned = { hair: [], outfit: [], acc: [] };
    for (const cat of DATA.CATS) {
      for (const it of DATA.ITEMS[cat]) if (it.default) owned[cat].push(it.id);
    }
    const homeOwned = DATA.FURNITURE.filter((f) => f.default).map((f) => f.id);
    return {
      version: VERSION,
      createdAt: now,
      lastActiveDate: today,
      today: { date: today, tasks: freshTasks(), chestClaimed: false },
      player: { name: '小岛主', coins: 150, exp: 0, level: 1 },
      streak: { count: 0, lastSignDate: '' },
      equipped: { hair: 'bob', outfit: 'hoodie', acc: 'none' },
      owned: owned,
      home: { owned: homeOwned.slice(), placed: homeOwned.slice() },
      keepsakes: {},
      visitDates: {},
      journal: [],
      timeOffset: 0,
    };
  }

  function normalize(raw, now) {
    const base = defaultState(now);
    if (!raw || typeof raw !== 'object') return base;
    const s = Object.assign({}, base, raw);
    s.version = VERSION;
    s.player = Object.assign({}, base.player, raw.player || {});
    s.player.coins = Math.max(0, Math.floor(Number(s.player.coins) || 0));
    s.player.exp = Math.max(0, Math.floor(Number(s.player.exp) || 0));
    s.player.level = Math.max(1, Math.floor(Number(s.player.level) || 1));
    if (typeof s.player.name !== 'string' || !s.player.name.trim()) s.player.name = base.player.name;
    s.streak = Object.assign({}, base.streak, raw.streak || {});
    s.streak.count = Math.max(0, Math.floor(Number(s.streak.count) || 0));
    if (typeof s.streak.lastSignDate !== 'string') s.streak.lastSignDate = '';
    s.timeOffset = Number.isFinite(Number(s.timeOffset)) ? Math.trunc(Number(s.timeOffset)) : 0;

    s.equipped = { hair: base.equipped.hair, outfit: base.equipped.outfit, acc: base.equipped.acc };
    s.owned = { hair: [], outfit: [], acc: [] };
    for (const cat of DATA.CATS) {
      const src = raw.owned && Array.isArray(raw.owned[cat]) ? raw.owned[cat] : [];
      const valid = DATA.ITEMS[cat].filter((it) => it.default || src.includes(it.id)).map((it) => it.id);
      s.owned[cat] = valid;
      const want = raw.equipped && raw.equipped[cat];
      s.equipped[cat] = valid.includes(want) ? want : base.equipped[cat];
    }

    s.home = { owned: [], placed: [] };
    const rawHome = raw.home || {};
    const rawOwned = Array.isArray(rawHome.owned) ? rawHome.owned : [];
    s.home.owned = DATA.FURNITURE.filter((f) => f.default || rawOwned.includes(f.id)).map((f) => f.id);
    const rawPlaced = Array.isArray(rawHome.placed) ? rawHome.placed : base.home.placed;
    s.home.placed = s.home.owned.filter((id) => rawPlaced.includes(id));

    s.keepsakes = {};
    if (raw.keepsakes && typeof raw.keepsakes === 'object') {
      for (const loc of DATA.LOCATIONS) {
        const n = Math.max(0, Math.floor(Number(raw.keepsakes[loc.id]) || 0));
        if (n > 0) s.keepsakes[loc.id] = n;
      }
    }
    s.visitDates = {};
    if (raw.visitDates && typeof raw.visitDates === 'object') {
      for (const loc of DATA.LOCATIONS) {
        if (typeof raw.visitDates[loc.id] === 'string') s.visitDates[loc.id] = raw.visitDates[loc.id];
      }
    }
    s.journal = Array.isArray(raw.journal)
      ? raw.journal.filter((e) => e && typeof e.date === 'string' && typeof e.text === 'string').slice(-400)
      : [];

    if (typeof s.lastActiveDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.lastActiveDate)) s.lastActiveDate = base.lastActiveDate;
    const rawToday = raw.today && typeof raw.today === 'object' ? raw.today : {};
    s.today = {
      date: typeof rawToday.date === 'string' ? rawToday.date : s.lastActiveDate,
      tasks: freshTasks(),
      chestClaimed: !!rawToday.chestClaimed,
    };
    if (rawToday.tasks && typeof rawToday.tasks === 'object') {
      for (const task of DATA.TASKS) {
        const rt = rawToday.tasks[task.id];
        if (rt && typeof rt === 'object') {
          s.today.tasks[task.id] = { done: !!rt.done, claimed: !!(rt.claimed && rt.done) };
        }
      }
    }
    return s;
  }

  /* ---------- 跨天检查 ---------- */
  function syncDay(state, now) {
    const today = effectiveToday(state, now);
    if (today === state.lastActiveDate) {
      if (state.today.date !== today) {
        state.today.date = today;
        return { changed: false, fixed: true, rollback: false };
      }
      return { changed: false, rollback: false };
    }
    if (today > state.lastActiveDate) {
      state.lastActiveDate = today;
      state.today = { date: today, tasks: freshTasks(), chestClaimed: false };
      return { changed: true, rollback: false, today };
    }
    // 系统日期被往回调：不重置、不刷新，保护当前进度
    return { changed: false, rollback: true, today };
  }

  /* ---------- 奖励与等级 ---------- */
  function grant(state, reward) {
    state.player.coins += reward.coins || 0;
    state.player.exp += reward.exp || 0;
    let leveled = 0;
    while (state.player.exp >= needExp(state.player.level)) {
      state.player.exp -= needExp(state.player.level);
      state.player.level += 1;
      leveled += 1;
    }
    return { leveled };
  }

  /* ---------- 每日任务 ---------- */
  function completeTask(state, id, now) {
    if (typeof now === 'number') syncDay(state, now);
    const t = state.today.tasks[id];
    if (!t || t.done) return false;
    t.done = true;
    return true;
  }

  function isClaimable(state, id) {
    const t = state.today.tasks[id];
    return !!(t && t.done && !t.claimed);
  }

  function claimTask(state, id, now) {
    if (typeof now === 'number') syncDay(state, now);
    const def = taskDef(id);
    const t = state.today.tasks[id];
    if (!def || !t) return { ok: false, reason: 'missing' };
    if (!t.done) return { ok: false, reason: 'not_done' };
    if (t.claimed) return { ok: false, reason: 'claimed' };
    t.claimed = true;
    const res = grant(state, def.reward);
    return { ok: true, reward: Object.assign({}, def.reward), leveled: res.leveled };
  }

  function activityOf(state) {
    let sum = 0;
    for (const task of DATA.TASKS) {
      const t = state.today.tasks[task.id];
      if (t && t.claimed) sum += task.activity;
    }
    return Math.min(DATA.CHEST.activity, sum);
  }

  function chestReady(state) {
    return activityOf(state) >= DATA.CHEST.activity && !state.today.chestClaimed;
  }

  function claimChest(state, now) {
    if (typeof now === 'number') syncDay(state, now);
    if (activityOf(state) < DATA.CHEST.activity) return { ok: false, reason: 'not_ready' };
    if (state.today.chestClaimed) return { ok: false, reason: 'claimed' };
    state.today.chestClaimed = true;
    const res = grant(state, DATA.CHEST.reward);
    return { ok: true, reward: Object.assign({}, DATA.CHEST.reward), leveled: res.leveled };
  }

  function pendingClaims(state) {
    let n = 0;
    for (const task of DATA.TASKS) if (isClaimable(state, task.id)) n += 1;
    if (chestReady(state)) n += 1;
    return n;
  }

  function signIn(state, now) {
    syncDay(state, now);
    const today = effectiveToday(state, now);
    const t = state.today.tasks.sign_in;
    if (!t) return { ok: false, reason: 'missing' };
    if (t.done) return { ok: false, reason: 'done' };
    t.done = true;
    const st = state.streak;
    if (st.lastSignDate !== today) {
      st.count = st.lastSignDate === addDays(today, -1) ? st.count + 1 : 1;
      st.lastSignDate = today;
    }
    return { ok: true, count: st.count, today };
  }

  function journalForToday(state, now) {
    const today = effectiveToday(state, now);
    return state.journal.find((e) => e.date === today) || null;
  }

  function saveJournal(state, text, now) {
    syncDay(state, now);
    const today = effectiveToday(state, now);
    const clean = String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, DATA.JOURNAL_LIMIT);
    if (!clean) return { ok: false, reason: 'empty' };
    const entry = { date: today, text: clean };
    const idx = state.journal.findIndex((e) => e.date === today);
    if (idx >= 0) state.journal[idx] = entry;
    else state.journal.push(entry);
    if (state.journal.length > 400) state.journal = state.journal.slice(-400);
    completeTask(state, 'journal', now);
    return { ok: true };
  }

  /* ---------- 衣橱 ---------- */
  function equipping(state) {
    return {
      hair: state.equipped.hair,
      outfit: state.equipped.outfit,
      acc: state.equipped.acc,
    };
  }

  function equipItem(state, cat, id) {
    const item = itemDef(cat, id);
    if (!item) return { ok: false, reason: 'missing' };
    if (!state.owned[cat].includes(id)) return { ok: false, reason: 'not_owned' };
    const prev = state.equipped[cat];
    state.equipped[cat] = id;
    return { ok: true, changed: prev !== id, prev: prev };
  }

  function buyItem(state, cat, id) {
    const item = itemDef(cat, id);
    if (!item) return { ok: false, reason: 'missing' };
    if (state.owned[cat].includes(id)) return { ok: false, reason: 'owned' };
    if (state.player.coins < item.price) return { ok: false, reason: 'poor' };
    state.player.coins -= item.price;
    state.owned[cat].push(id);
    return { ok: true };
  }

  /* ---------- 小屋 ---------- */
  function isPlaced(state, id) { return state.home.placed.includes(id); }

  function toggleFurniture(state, id) {
    const f = furnitureDef(id);
    if (!f) return { ok: false, reason: 'missing' };
    if (!state.home.owned.includes(id)) return { ok: false, reason: 'not_owned' };
    const idx = state.home.placed.indexOf(id);
    if (idx >= 0) state.home.placed.splice(idx, 1);
    else state.home.placed.push(id);
    return { ok: true, placed: idx < 0 };
  }

  function buyFurniture(state, id) {
    const f = furnitureDef(id);
    if (!f) return { ok: false, reason: 'missing' };
    if (state.home.owned.includes(id)) return { ok: false, reason: 'owned' };
    if (state.player.coins < f.price) return { ok: false, reason: 'poor' };
    state.player.coins -= f.price;
    state.home.owned.push(id);
    state.home.placed.push(id);
    return { ok: true };
  }

  /* ---------- 地图与收藏 ---------- */
  function visitedToday(state, locId, now) {
    return state.visitDates[locId] === effectiveToday(state, now);
  }

  function visitLocation(state, locId, now) {
    syncDay(state, now);
    const loc = locationDef(locId);
    if (!loc) return { ok: false, reason: 'missing' };
    const today = effectiveToday(state, now);
    const first = state.visitDates[locId] !== today;
    if (first) {
      state.visitDates[locId] = today;
      state.keepsakes[locId] = (state.keepsakes[locId] || 0) + 1;
      completeTask(state, 'explore', now);
    }
    return { ok: true, first: first, keepsake: loc.keepsake, count: state.keepsakes[locId] || 0 };
  }

  function keepsakeTotal(state) {
    return DATA.LOCATIONS.reduce((sum, loc) => sum + (state.keepsakes[loc.id] || 0), 0);
  }

  /* ---------- 时光机（演示 / 测试用） ---------- */
  function setTimeOffset(state, offset) { state.timeOffset = Math.trunc(offset); }

  /* ---------- 存档 ---------- */
  function save(storage, state) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      return false;
    }
  }

  function load(storage, now) {
    try {
      const raw = storage ? storage.getItem(STORAGE_KEY) : null;
      if (raw) return normalize(JSON.parse(raw), now);
    } catch (err) { /* 存档损坏：从头开始，避免卡死 */ }
    return defaultState(now);
  }

  function clear(storage) {
    try { storage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
  }

  function exportText(state) { return JSON.stringify(state, null, 2); }

  function importText(text, now) {
    const raw = JSON.parse(String(text));
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('不是有效的存档');
    const state = normalize(raw, now);
    syncDay(state, now);
    return state;
  }

  return {
    DAY_MS, STORAGE_KEY, VERSION,
    pad2, dateKey, parseKey, addDays, weekdayCN, fmtCN,
    effectiveNow, effectiveToday,
    taskDef, itemDef, furnitureDef, locationDef,
    needExp, levelProgress,
    freshTasks, defaultState, normalize,
    syncDay, grant,
    completeTask, isClaimable, claimTask, activityOf, chestReady, claimChest, pendingClaims,
    signIn, journalForToday, saveJournal,
    equipping, equipItem, buyItem,
    isPlaced, toggleFurniture, buyFurniture,
    visitedToday, visitLocation, keepsakeTotal,
    setTimeOffset,
    save, load, clear, exportText, importText,
  };
});
