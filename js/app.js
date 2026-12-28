/* 小岛日常 · v4 游戏界面（无依赖，file:// 可直接打开）
 * 舞台 1600×900 自适应缩放；全部界面由本文件渲染；业务逻辑全部在 logic.js。
 */
(function () {
  'use strict';

  const I = window.Island, D = window.DATA, A = window.ArtV2, GA = window.GameArt;
  const STAGE_W = 1600, STAGE_H = 900;
  const SFX_KEY = 'island-daily.sfx';

  const stage = document.getElementById('stage');
  const worldEl = document.getElementById('world');
  const hudEl = document.getElementById('hud');
  const pageEl = document.getElementById('page');
  const tipEl = document.getElementById('tip');
  const dockEl = document.getElementById('dock');
  const celebEl = document.getElementById('celebrate');
  const modalEl = document.getElementById('modal');
  const wipeEl = document.getElementById('wipe');

  /* ---------- 运行状态 ---------- */
  let state = I.load(localStorage, Date.now());
  let screen = 'home';
  let selectedLoc = 'plaza';
  let clothCat = 'hair';
  let journalDraft = null;
  let modalOpen = false;
  let clearArmed = false;
  let wipeLock = false;
  let tipTimer = null;
  let sfxOn = true;
  try { sfxOn = localStorage.getItem(SFX_KEY) !== '0'; } catch (err) { /* ignore */ }

  const now = function () { return Date.now(); };
  const todayKey = function () { return I.effectiveToday(state, Date.now()); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;';
    });
  }

  /* ---------- 音效（WebAudio 合成，无外部音频文件） ---------- */
  const Sfx = (function () {
    let ctx = null;
    function ac() {
      if (!sfxOn) return null;
      try {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        if (!ctx) ctx = new C();
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
      } catch (err) { return null; }
    }
    function tone(freq, t0, dur, type, vol, freqEnd) {
      const c = ac();
      if (!c) return;
      const o = c.createOscillator(), g = c.createGain();
      const t = c.currentTime + t0;
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t + Math.min(0.02, dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.03);
    }
    return {
      click: function () { tone(560, 0, 0.05, 'triangle', 0.04); },
      pop: function () { tone(420, 0, 0.12, 'sine', 0.06, 800); },
      step: function () { tone(660, 0, 0.04, 'triangle', 0.03); },
      coin: function () { tone(988, 0, 0.08, 'triangle', 0.05); tone(1319, 0.07, 0.16, 'triangle', 0.05); },
      equip: function () { tone(494, 0, 0.09, 'sine', 0.05, 700); tone(740, 0.08, 0.12, 'sine', 0.04); },
      open: function () { tone(300, 0, 0.22, 'triangle', 0.05, 760); },
      success: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.085, 0.2, 'triangle', 0.055); }); },
      travel: function () { tone(320, 0, 0.35, 'sine', 0.05, 900); tone(900, 0.3, 0.3, 'sine', 0.04, 480); },
      error: function () { tone(210, 0, 0.16, 'square', 0.035, 150); },
      magic: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, i * 0.07, 0.22, 'sine', 0.045); }); },
    };
  })();

  /* ---------- 舞台缩放 / 昼夜 / 点击星光 ---------- */
  function fitStage() {
    const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }
  function updatePhase() {
    const h = new Date(I.effectiveNow(state, Date.now())).getHours();
    const phase = h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
    if (stage.dataset.phase !== phase) stage.dataset.phase = phase;
  }
  stage.addEventListener('pointerdown', function (e) {
    const r = stage.getBoundingClientRect();
    const s = r.width / STAGE_W;
    if (!s) return;
    const x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s;
    for (let i = 0; i < 5; i++) {
      const sp = document.createElement('span');
      sp.className = 'spark';
      const a = Math.random() * Math.PI * 2, dist = 18 + Math.random() * 26;
      sp.style.left = x + 'px';
      sp.style.top = y + 'px';
      sp.style.setProperty('--dx', (Math.cos(a) * dist).toFixed(1) + 'px');
      sp.style.setProperty('--dy', (Math.sin(a) * dist).toFixed(1) + 'px');
      stage.appendChild(sp);
      (function (node) { setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 620); })(sp);
    }
  });

  /* ---------- 提示卷轴 ---------- */
  function notify(text, kind, ms) {
    clearTimeout(tipTimer);
    const icon = kind === 'gold' ? 'star' : kind === 'warn' ? 'flame' : 'check';
    tipEl.className = 'show' + (kind ? ' ' + kind : '');
    tipEl.innerHTML = '<span class="tip-ico">' + GA.ico(icon, 30) + '</span><span class="tip-text">' + esc(text) + '</span>';
    tipTimer = setTimeout(function () { tipEl.classList.remove('show'); }, ms || 2400);
  }

  /* ---------- 坐标换算：A.map 切片填充 800×520 → 容器 ---------- */
  function pinPos(p, w, h) {
    const k = Math.max(w / 800, h / 520);
    const ox = (w - 800 * k) / 2, oy = (h - 520 * k) / 2;
    return { left: (ox + p.x * k) / w * 100, top: (oy + p.y * k) / h * 100 };
  }

  /* ---------- 首页小人说的话 ---------- */
  function heroLine() {
    const t = state.today.tasks;
    const pend = I.pendingClaims(state);
    if (I.chestReady(state)) return '宝箱在发光！快去木牌那边打开它～';
    if (pend > 0) return '有 ' + pend + ' 份奖励还没领，就在木牌那边！';
    if (!t.sign_in.done) return '新的一天！先去木牌上签个到吧。';
    const allClaimed = D.TASKS.every(function (x) { return t[x.id].claimed; });
    if (allClaimed) return '今天的小岛被你点亮啦，谢谢你。';
    const left = D.TASKS.filter(function (x) { return !t[x.id].done; }).length;
    if (left > 0) return '还有 ' + left + ' 件小事没做，慢慢来就好。';
    return '奖励在等你，去木牌那边看看吧！';
  }
  const POKE_LINES = [
    '今天的云软软的，像刚晒过的被子。',
    '木牌上的委托，慢慢做就好，不着急。',
    '听说宝箱里今天藏着好东西哦。',
    '去湖边走走的话，替我看看芦苇。',
    '换身喜欢的衣服，一整天都会轻快一点。',
    '小窝里多摆一盆花，回来的时候心情会变好。',
    '风从海那边吹过来，带着一点咸味。',
  ];
  let pokeIdx = Math.floor(Math.random() * POKE_LINES.length);

  /* ---------- 世界层（地图 + 首页热点） ---------- */
  function renderWorld() {
    const today = todayKey();
    let html = '<div class="worldmap' + (screen !== 'home' ? ' dim' : '') + '">' + A.map(state, today) + '</div>';
    if (screen === 'home') {
      html += D.LOCATIONS.map(function (loc) {
        const p = pinPos(A.MAP_PINS[loc.id] || { x: 400, y: 260 }, STAGE_W, STAGE_H);
        const done = I.visitedToday(state, loc.id, now());
        return '<button class="wpin' + (done ? ' done' : '') + '" style="left:' + p.left.toFixed(2) + '%;top:' + p.top.toFixed(2) + '%;" data-action="pin" data-loc="' + loc.id + '" aria-label="' + esc(loc.name) + '">' +
          '<span class="wpin-ico">' + GA.ico(done ? 'pindone' : 'pin', 46) + '</span>' +
          '<span class="wpin-label">' + esc(loc.name) + '</span></button>';
      }).join('');
      const claimed = D.TASKS.filter(function (t) { return state.today.tasks[t.id].claimed; }).length;
      const pend = I.pendingClaims(state);
      html += '<button class="signpost' + (pend > 0 ? ' ready' : '') + '" data-action="nav" data-screen="tasks" aria-label="今日委托">' +
        '<span class="sp-plank">' +
        (pend > 0 ? '<span class="sign-badge">' + pend + '</span>' : '') +
        '<span class="sp-title">今日委托</span>' +
        '<span class="sp-sub">' + (claimed >= D.TASKS.length ? '全部领取啦 · 明天见' : '已领取 ' + claimed + ' / ' + D.TASKS.length) + '</span>' +
        '</span><span class="sp-post"></span></button>';
      html += '<button class="hero" data-action="poke" aria-label="和岛主打个招呼">' +
        '<span class="speech">' + esc(heroLine()) + '</span>' +
        '<span class="hero-fig">' + A.avatar(state) + '</span></button>';
    }
    worldEl.innerHTML = html;
  }

  /* ---------- HUD ---------- */
  function renderHud() {
    const today = todayKey();
    const lp = I.levelProgress(state);
    const offset = state.timeOffset || 0;
    const offBadge = offset ? '<span class="offset">时光机 ' + (offset > 0 ? '+' : '') + offset + ' 天</span>' : '';
    hudEl.innerHTML =
      '<div class="plaque">' +
        '<div class="portrait">' + A.avatar(state) + '</div>' +
        '<div class="pinfo">' +
          '<div class="pname">' + esc(state.player.name) + '</div>' +
          '<div class="plevel"><span class="lvtxt">Lv.' + lp.level + '</span>' +
          '<span class="expbar"><i style="width:' + Math.round(lp.ratio * 100) + '%"></i></span>' +
          '<span class="expnum">' + lp.exp + ' / ' + lp.need + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="statusbar">' +
        '<div class="chip date">' + GA.ico('sun', 24) + '<span>' + I.fmtCN(today) + ' · 周' + I.weekdayCN(today) + '</span>' + offBadge + '</div>' +
        '<div class="chip coins">' + GA.ico('coin', 30) + '<b>' + state.player.coins + '</b></div>' +
        '<div class="chip stars">' + GA.ico('star', 26) + '<b>' + I.keepsakeTotal(state) + '</b></div>' +
        '<button class="rbtn" data-action="settings" aria-label="小岛手册">' + GA.ico('gear', 28) + '</button>' +
        '<button class="rbtn" data-action="sound" aria-label="音效开关">' + GA.ico(sfxOn ? 'sound' : 'mute', 28) + '</button>' +
        '<button class="rbtn" data-action="fullscreen" aria-label="全屏">' + GA.ico('fullscreen', 28) + '</button>' +
      '</div>';
  }

  /* ---------- 底部徽章导航 ---------- */
  const DOCK = [
    { id: 'home', label: '小岛', ico: 'home' },
    { id: 'tasks', label: '委托', ico: 'quest' },
    { id: 'map', label: '地图', ico: 'map' },
    { id: 'wardrobe', label: '衣橱', ico: 'wardrobe' },
    { id: 'room', label: '小屋', ico: 'room' },
  ];
  function renderDock() {
    const pend = I.pendingClaims(state);
    dockEl.innerHTML = DOCK.map(function (d) {
      const badge = d.id === 'tasks' && pend > 0 ? '<span class="dbadge">' + pend + '</span>' : '';
      return '<button class="dock-btn' + (screen === d.id ? ' on' : '') + '" data-action="nav" data-screen="' + d.id + '" aria-label="' + d.label + '">' +
        '<span class="dmedal">' + GA.ico(d.ico, 40) + badge + '</span>' +
        '<span class="dlabel">' + d.label + '</span></button>';
    }).join('');
  }

  /* ---------- 委托板 ---------- */
  function noteHtml(task) {
    const st = state.today.tasks[task.id];
    const claimable = st.done && !st.claimed;
    let btn;
    if (claimable) {
      btn = '<button class="gbtn gold small" data-action="claim-task" data-id="' + task.id + '">领取奖励</button>';
    } else if (st.done && st.claimed) {
      btn = '<span class="gbtn stub done small">已领取</span>';
    } else {
      btn = '<button class="gbtn small" data-action="task-go" data-task="' + task.id + '">' + esc(task.cta) + '</button>';
    }
    return '<div class="note' + (claimable ? ' ready' : '') + (st.claimed ? ' claimed' : '') + '">' +
      '<span class="pin">' + GA.ico('pushpin', 34) + '</span>' +
      (st.claimed ? '<span class="stamp">已领取</span>' : '') +
      '<div class="note-head"><span class="note-title">' + esc(task.title) + '</span></div>' +
      '<p class="note-desc">' + esc(task.desc) + '</p>' +
      '<div class="note-foot">' +
        '<div class="rewards"><span class="rew">' + GA.ico('coin', 18) + task.reward.coins + '</span><span class="rew">' + GA.ico('star', 18) + task.reward.exp + '</span></div>' +
        btn +
      '</div></div>';
  }
  function renderTasks() {
    const today = todayKey();
    const claimed = D.TASKS.filter(function (t) { return state.today.tasks[t.id].claimed; }).length;
    const act = I.activityOf(state);
    const ready = I.chestReady(state);
    const chestClaimed = state.today.chestClaimed;
    const entry = I.journalForToday(state, now());
    const jtext = journalDraft != null ? journalDraft : (entry ? entry.text : '');
    let chestBtn;
    if (ready) chestBtn = '<button class="gbtn gold big" data-action="claim-chest">开启宝箱</button>';
    else if (chestClaimed) chestBtn = '<span class="gbtn stub done big">今日已开启</span>';
    else chestBtn = '<span class="gbtn stub big">点亮进度 ' + act + ' / ' + D.CHEST.activity + '</span>';
    const chestHint = ready ? '五枚印章都亮了，快打开看看！' : chestClaimed ? '明天再来，里面又会装满好东西。' : '领取 5 项委托后，宝箱就会亮起来。';
    return '<div class="board">' +
        '<div class="board-head"><span class="b-title">今日委托</span><span class="b-sub">' + I.fmtCN(today) + ' · 周' + I.weekdayCN(today) + ' · 已领取 ' + claimed + ' / ' + D.TASKS.length + '</span></div>' +
        '<div class="notes">' + D.TASKS.map(noteHtml).join('') + '</div>' +
      '</div>' +
      '<div class="side-col">' +
        '<div class="chest-card">' +
          '<div class="cc-head"><span class="cc-title">今日宝箱</span><span class="cc-count">' + GA.ico('flame', 18) + act + ' / ' + D.CHEST.activity + '</span></div>' +
          '<div class="chest-art' + (ready ? ' glow' : '') + '">' + GA.ico('chest', 160) + '</div>' +
          '<div class="cc-bar"><i style="width:' + Math.round(act / D.CHEST.activity * 100) + '%"></i></div>' +
          chestBtn +
          '<div class="chest-hint">' + chestHint + '</div>' +
        '</div>' +
        '<div class="journal-card">' +
          '<span class="jc-title">今日小记</span>' +
          '<textarea class="journal-input" id="journalInput" maxlength="' + D.JOURNAL_LIMIT + '" placeholder="写一句今天的心情吧……" data-input="journal">' + esc(jtext) + '</textarea>' +
          '<div class="jc-foot"><span id="journalCount">' + jtext.length + ' / ' + D.JOURNAL_LIMIT + '</span>' +
          '<button class="gbtn gold small" data-action="save-journal">记下来</button></div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 地图桌 ---------- */
  function renderMap() {
    const today = todayKey();
    const loc = I.locationDef(selectedLoc) || D.LOCATIONS[0];
    selectedLoc = loc.id;
    const idx = D.LOCATIONS.findIndex(function (l) { return l.id === loc.id; });
    const visited = I.visitedToday(state, loc.id, now());
    const count = state.keepsakes[loc.id] || 0;
    const pins = D.LOCATIONS.map(function (l) {
      const p = pinPos(A.MAP_PINS[l.id] || { x: 400, y: 260 }, 960, 619);
      const v = I.visitedToday(state, l.id, now());
      return '<button class="mpin' + (l.id === loc.id ? ' sel' : '') + (v ? ' done' : '') + '" style="left:' + p.left.toFixed(2) + '%;top:' + p.top.toFixed(2) + '%;" data-action="pick-loc" data-id="' + l.id + '" aria-label="' + esc(l.name) + '">' +
        '<span class="mpin-ico">' + GA.ico(v ? 'pindone' : 'pin', 52) + '</span>' +
        '<span class="mpin-label">' + esc(l.name) + '</span></button>';
    }).join('');
    return '<div class="desk-title"><span class="dt-main">小岛地图</span><span class="dt-sub">点一个地点，看看今天会带回什么小物</span></div>' +
      '<div class="mapframe"><div class="mapstage">' + A.map(state, today) + pins + '</div></div>' +
      '<div class="ticket-holder"><div class="ticket">' +
        '<div class="ticket-top"><span class="t-tag">TRAVEL TICKET</span><span class="t-no">No. 0' + (idx + 1) + ' / 0' + D.LOCATIONS.length + '</span></div>' +
        '<div class="t-name">' + esc(loc.name) + '</div>' +
        '<div class="t-sub">' + esc(loc.tag) + ' · ' + (visited ? '今日已抵达' : '今日尚未抵达') + '</div>' +
        (visited ? '<div class="ticket-stamp">已抵达</div>' : '') +
        '<p class="t-desc">' + esc(loc.desc) + '</p>' +
        '<p class="t-quote">' + esc(loc.flavor) + '</p>' +
        '<div class="t-keepsake">' +
          '<div class="t-kico">' + A.keepsake(loc.keepsakeIcon) + '</div>' +
          '<div class="t-kmain"><span class="t-klabel">今天的小物</span><span class="t-kname">' + esc(loc.keepsake) + '</span>' +
          '<span class="t-kcount">已收藏 × ' + count + (visited ? ' · 今日小物已到手' : ' · 今日首次到访 +1') + '</span></div>' +
        '</div>' +
        '<button class="gbtn gold big" data-action="visit" data-id="' + loc.id + '">' + (visited ? '再去散散步' : '出发去看看') + '</button>' +
      '</div></div>';
  }

  /* ---------- 试衣间 ---------- */
  function renderWardrobe() {
    const cats = D.CATS;
    if (cats.indexOf(clothCat) < 0) clothCat = cats[0];
    const items = D.ITEMS[clothCat] || [];
    const hair = I.itemDef('hair', state.equipped.hair) || {};
    const outfit = I.itemDef('outfit', state.equipped.outfit) || {};
    const tags = items.map(function (it) {
      const owned = state.owned[clothCat].indexOf(it.id) >= 0;
      const equipped = state.equipped[clothCat] === it.id;
      let action;
      if (!owned) {
        action = state.player.coins >= it.price
          ? '<button class="gbtn wood small" data-action="buy-item" data-cat="' + clothCat + '" data-id="' + it.id + '">买下</button>'
          : '<span class="gbtn stub small">金币不足</span>';
      } else {
        action = '<button class="gbtn' + (equipped ? ' stub done' : ' gold') + ' small" data-action="equip" data-cat="' + clothCat + '" data-id="' + it.id + '">' + (equipped ? '已穿戴' : '穿上') + '</button>';
      }
      return '<div class="item-tag' + (equipped ? ' equipped' : '') + (owned ? '' : ' locked') + '">' +
        '<div class="it-thumb">' + A.itemThumb(clothCat, it.id) + '</div>' +
        '<div class="it-info">' +
          '<div class="it-name">' + esc(it.name) + '</div>' +
          (owned ? '<span class="price owned">' + (equipped ? '正在穿' : '已拥有') + '</span>' : '<span class="price">' + GA.ico('coin', 20) + it.price + '</span>') +
          action +
        '</div></div>';
    }).join('');
    return '<div class="wd-mirror">' +
        '<div class="mirror-glow"></div>' +
        '<div class="mirror-frame"><div class="mirror-glass"><div class="wd-figure" id="wardrobeAvatar">' + A.avatar(state) + '</div></div></div>' +
        '<div class="wd-ribbon">今天的心情：' + esc(outfit.name || '') + ' ＋ ' + esc(hair.name || '') + '</div>' +
      '</div>' +
      '<div class="wd-rack">' +
        '<div class="rack-head"><span class="rack-title">衣橱</span><span class="rack-coins">' + GA.ico('coin', 24) + '<b>' + state.player.coins + '</b></span></div>' +
        '<div class="cloth-tabs">' + cats.map(function (c) {
          return '<button class="cloth-tab' + (c === clothCat ? ' on' : '') + '" data-action="cloth-cat" data-cat="' + c + '">' + esc(D.CAT_LABELS[c]) + '</button>';
        }).join('') + '</div>' +
        '<div class="item-shelf">' + tags + '</div>' +
        '<div class="rack-foot">' + esc(D.CAT_HINTS[clothCat]) + ' · 点一下，镜子里的你就换好了</div>' +
      '</div>';
  }

  /* ---------- 小屋 ---------- */
  function renderRoom() {
    const placedN = state.home.placed.length;
    const totalN = D.FURNITURE.length;
    const tokens = D.FURNITURE.map(function (f) {
      const owned = state.home.owned.indexOf(f.id) >= 0;
      const placed = state.home.placed.indexOf(f.id) >= 0;
      let sub, action;
      if (!owned) {
        sub = '<span class="f-price">' + GA.ico('coin', 16) + f.price + '</span>';
        action = state.player.coins >= f.price
          ? '<button class="gbtn gold small" data-action="buy-furn" data-id="' + f.id + '">买下</button>'
          : '<span class="gbtn stub small">金币不足</span>';
      } else {
        sub = placed ? '在屋里' : '收在仓库里';
        action = '<button class="gbtn ' + (placed ? 'wood' : 'gold') + ' small" data-action="toggle-furn" data-id="' + f.id + '">' + (placed ? '收起来' : '摆出来') + '</button>';
      }
      return '<div class="ftoken' + (placed ? ' on' : '') + '" title="' + esc(f.hint || '') + '">' +
        (placed ? '<span class="ft-badge">在屋里</span>' : '') +
        '<div class="ft-ico">' + GA.furn(f.id, 74) + '</div>' +
        '<div class="ft-info"><span class="ft-name">' + esc(f.name) + '</span><span class="ft-sub">' + sub + '</span></div>' +
        action + '</div>';
    }).join('');
    return '<div class="room-title"><span class="rt-main">我的小屋</span><span class="rt-sub">' + placedN + ' / ' + totalN + ' 件摆设摆好啦 · 点右边的家具，摆上或收起</span></div>' +
      '<div class="room-bg">' + A.room(state) + '</div>' +
      '<div class="tray">' +
        '<div class="tray-head"><span class="tray-title">家具铺</span><span class="tray-coins">' + GA.ico('coin', 24) + '<b>' + state.player.coins + '</b></span></div>' +
        '<div class="tray-sub">拥有 ' + state.home.owned.length + ' / ' + totalN + ' 件 · 已经摆进屋里 ' + placedN + ' 件</div>' +
        '<div class="tray-items">' + tokens + '</div>' +
      '</div>';
  }

  /* ---------- 页面派发 ---------- */
  function renderScreen() {
    const fns = { tasks: renderTasks, map: renderMap, wardrobe: renderWardrobe, room: renderRoom };
    const fn = fns[screen];
    if (!fn) {
      pageEl.className = 'page none';
      pageEl.innerHTML = '';
      return;
    }
    pageEl.className = 'page';
    void pageEl.offsetWidth;
    pageEl.className = 'page enter page-' + screen;
    pageEl.innerHTML = fn();
  }
  function renderAll() {
    renderWorld();
    renderHud();
    renderDock();
    renderScreen();
    updatePhase();
  }
  function enter(next) {
    screen = next;
    if (next === 'map' && !selectedLoc) selectedLoc = 'plaza';
    renderAll();
  }

  /* ---------- 庆祝卡 ---------- */
  function showCelebrate(o) {
    celebEl.innerHTML = '<div class="celeb-card">' +
      '<div class="celeb-rays"></div>' +
      '<div class="celeb-kico">' + o.ico + '</div>' +
      '<div class="celeb-from">' + esc(o.from) + '</div>' +
      '<div class="celeb-name">' + esc(o.name) + '</div>' +
      '<div class="celeb-sub">' + esc(o.sub) + '</div>' +
      '<button class="gbtn gold big" data-action="close-celebrate">' + esc(o.btn || '收下啦') + '</button>' +
      '</div>';
    celebEl.classList.add('show');
    Sfx.magic();
  }

  /* ---------- 出发云幕 ---------- */
  function travel(locId) {
    if (wipeLock) return;
    const loc = I.locationDef(locId);
    if (!loc) return;
    wipeLock = true;
    wipeEl.innerHTML = '<div class="wipe-label">出发去「' + esc(loc.name) + '」——</div>' +
      '<div class="wipe-cloud c1"></div><div class="wipe-cloud c2"></div><div class="wipe-cloud c3"></div>';
    wipeEl.classList.add('show');
    Sfx.travel();
    setTimeout(function () {
      const res = I.visitLocation(state, locId, now());
      if (res && res.ok) {
        selectedLoc = locId;
        I.save(localStorage, state);
        renderAll();
        if (res.first) {
          showCelebrate({
            ico: A.keepsake(loc.keepsakeIcon),
            from: '在「' + loc.name + '」拾到今日小物',
            name: loc.keepsake,
            sub: '已收进纪念册 · 一共 ' + I.keepsakeTotal(state) + ' 件了',
            btn: '收下啦',
          });
        }
      }
      setTimeout(function () {
        wipeEl.classList.remove('show');
        setTimeout(function () { wipeLock = false; }, 420);
        if (res && res.ok && !res.first) {
          notify('又逛到「' + loc.name + '」了，今天的风还是很好闻。');
        }
      }, 40);
    }, 560);
  }

  /* ---------- 手册 / 设置 ---------- */
  function openSettings() {
    modalOpen = true;
    clearArmed = false;
    renderSettings();
    modalEl.classList.add('show');
  }
  function closeSettings() {
    modalOpen = false;
    clearArmed = false;
    modalEl.classList.remove('show');
    modalEl.innerHTML = '';
  }
  function renderSettings() {
    if (!modalOpen) return;
    const today = todayKey();
    const offset = state.timeOffset || 0;
    const signCount = state.streak.count || 0;
    modalEl.innerHTML = '<div class="book-wrap"><div class="book">' +
      '<button class="book-x" data-action="close-modal" aria-label="合上手册">' + GA.ico('close', 26) + '</button>' +
      '<div class="page-left">' +
        '<div class="bk-title">小岛手册</div>' +
        '<div class="bk-sec"><span class="bk-h">岛主名字</span>' +
          '<div class="bk-inline"><input class="bk-input" id="nameInput" maxlength="8" value="' + esc(state.player.name) + '"><button class="gbtn gold small" data-action="save-name">改名</button></div>' +
        '</div>' +
        '<div class="bk-sec"><span class="bk-h">时光机 <span class="bk-tag">演示</span></span>' +
          '<p class="bk-p">把日子往后拨一天，能提前看到第二天的委托和签到；往回调只改日期，不会清掉进度。</p>' +
          '<div class="bk-state">' + I.fmtCN(today) + ' · 周' + I.weekdayCN(today) + ' · 连续签到 ' + signCount + ' 天' + (offset ? ' · 偏移 ' + (offset > 0 ? '+' : '') + offset + ' 天' : ' · 正常时间') + '</div>' +
          '<div class="bk-btns"><button class="gbtn wood small" data-action="time" data-delta="1">过一天 →</button><button class="gbtn wood small" data-action="time" data-delta="-1">← 回到昨天</button><button class="gbtn stub small" data-action="time-reset">回到今天</button></div>' +
        '</div>' +
        '<div class="bk-sec"><span class="bk-h">每日怎么循环</span>' +
          '<p class="bk-p">每天零点结算：五项委托、今日宝箱和签到重新开始；金币、等级、衣服、家具、纪念品和手账都会留着，手账按日期记着每一天。</p>' +
        '</div>' +
        '<div class="bk-sec"><span class="bk-h">小提示</span>' +
          '<p class="bk-p">小木牌＝今日委托；地图上每去一个新地方，会带回当天的小物；衣橱里换一件、小屋里摆一件，都算完成一件小事。</p>' +
        '</div>' +
      '</div>' +
      '<div class="book-spine"></div>' +
      '<div class="page-right">' +
        '<div class="bk-title" style="font-size:32px">存档</div>' +
        '<div class="bk-sec">' +
          '<p class="bk-p">进度自动保存在这个浏览器里。可以把下面的文本复制出来备份，或者粘贴一份存档再点「导入」。</p>' +
          '<textarea class="bk-text" id="saveText" spellcheck="false">' + esc(I.exportText(state)) + '</textarea>' +
          '<div class="bk-btns"><button class="gbtn wood small" data-action="copy-save">复制存档</button><button class="gbtn gold small" data-action="import-save">导入存档</button><button class="gbtn ' + (clearArmed ? 'red' : 'wood') + ' small" data-action="clear-save">' + (clearArmed ? '再点一次确认清空' : '重新开始') + '</button></div>' +
          '<p class="bk-p" style="margin-top:14px;font-size:13px">版本 v' + I.VERSION + ' · 小岛日常 · 所有进度只在这台电脑上，不上传任何地方。</p>' +
        '</div>' +
      '</div>' +
    '</div></div>';
  }

  /* ---------- 全屏 ---------- */
  function toggleFullscreen() {
    Sfx.click();
    if (!document.fullscreenElement) {
      const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
      if (req) {
        const p = req.call(document.documentElement);
        if (p && p.catch) p.catch(function () { notify('现在没法全屏，可以按 F11 试试。', 'warn'); });
      } else {
        notify('这个浏览器不支持全屏按钮，按 F11 试试。', 'warn');
      }
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document);
    }
  }

  /* ---------- 事件：点击分发 ---------- */
  stage.addEventListener('click', function (e) {
    const el = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    const action = el.dataset.action;
    const id = el.dataset.id;
    const time = now();
    switch (action) {
      case 'nav':
        Sfx.click();
        enter(el.dataset.screen);
        break;

      case 'pin':
        Sfx.click();
        selectedLoc = el.dataset.loc;
        enter('map');
        break;

      case 'poke': {
        Sfx.pop();
        const sp = worldEl.querySelector('.speech');
        if (sp) sp.textContent = POKE_LINES[(pokeIdx++) % POKE_LINES.length];
        break;
      }

      case 'claim-task': {
        const res = I.claimTask(state, id, time);
        if (!res.ok) { Sfx.error(); break; }
        const def = I.taskDef(id);
        I.save(localStorage, state);
        renderAll();
        Sfx.coin();
        let msg = '「' + def.title + '」奖励到手：金币 +' + res.reward.coins + '，经验 +' + res.reward.exp;
        if (res.leveled) { Sfx.success(); msg += '，升级到 Lv.' + state.player.level + '！'; }
        if (I.chestReady(state)) msg += ' 宝箱亮起来了！';
        notify(msg, 'gold', 3000);
        break;
      }

      case 'claim-chest': {
        const res = I.claimChest(state, time);
        if (!res.ok) { Sfx.error(); break; }
        I.save(localStorage, state);
        renderAll();
        showCelebrate({
          ico: GA.ico('chest', 160),
          from: '点亮了五枚印章',
          name: '今日宝箱',
          sub: '金币 +' + res.reward.coins + ' · 经验 +' + res.reward.exp + (res.leveled ? ' · 升到 Lv.' + state.player.level : ''),
          btn: '太棒了',
        });
        break;
      }

      case 'task-go': {
        const taskId = el.dataset.task;
        Sfx.click();
        if (taskId === 'sign_in') {
          const res = I.signIn(state, time);
          if (res.ok) {
            I.save(localStorage, state);
            renderAll();
            Sfx.success();
            notify('签到成功！已经连续签到 ' + res.count + ' 天 · 看一眼今日委托', 'gold', 3000);
          } else {
            notify('今天已经签过到啦');
          }
        } else if (taskId === 'journal') {
          const ta = document.getElementById('journalInput');
          if (ta) { ta.focus(); ta.scrollIntoView({ block: 'center' }); }
        } else {
          const task = I.taskDef(taskId);
          if (task && task.scene) enter(task.scene);
        }
        break;
      }

      case 'save-journal': {
        const ta = document.getElementById('journalInput');
        const text = ta ? ta.value : (journalDraft || '');
        if (!text.trim()) { Sfx.error(); notify('先写一句今天的心情吧', 'warn'); break; }
        const wasDone = state.today.tasks.journal.done;
        const res = I.saveJournal(state, text, time);
        if (res.ok) {
          journalDraft = null;
          I.save(localStorage, state);
          renderAll();
          Sfx.pop();
          notify(wasDone ? '小记更新好了。' : '记下来了，今日「今日小记」也完成了！', 'gold');
        }
        break;
      }

      case 'pick-loc':
        selectedLoc = id;
        Sfx.step();
        renderScreen();
        break;

      case 'visit':
        travel(id);
        break;

      case 'cloth-cat':
        clothCat = el.dataset.cat;
        Sfx.click();
        renderScreen();
        break;

      case 'equip': {
        const cat = el.dataset.cat;
        const res = I.equipItem(state, cat, id);
        if (!res.ok) { Sfx.error(); break; }
        if (!res.changed) { Sfx.click(); notify('已经穿着这一件啦'); break; }
        const doneNew = I.completeTask(state, 'dress', time);
        I.save(localStorage, state);
        renderAll();
        Sfx.equip();
        const av = document.getElementById('wardrobeAvatar');
        if (av) av.classList.add('bounce');
        const it = I.itemDef(cat, id);
        notify('换上了「' + it.name + '」' + (doneNew ? ' · 今日「换上新心情」完成！' : ''), 'gold');
        break;
      }

      case 'buy-item': {
        const cat = el.dataset.cat;
        const it = I.itemDef(cat, id);
        const res = I.buyItem(state, cat, id);
        if (res.ok) {
          I.save(localStorage, state);
          renderAll();
          Sfx.coin();
          notify('买下了「' + it.name + '」，点“穿上”就能换上。', 'gold', 2800);
        } else if (res.reason === 'poor') {
          Sfx.error();
          notify('金币不够，还差 ' + (it.price - state.player.coins) + ' 枚。去做做委托吧！', 'warn');
        } else { Sfx.error(); }
        break;
      }

      case 'toggle-furn': {
        const res = I.toggleFurniture(state, id);
        if (!res.ok) { Sfx.error(); break; }
        const doneNew = I.completeTask(state, 'decorate', time);
        I.save(localStorage, state);
        renderAll();
        Sfx[res.placed ? 'pop' : 'click']();
        const f = I.furnitureDef(id);
        notify((res.placed ? '摆上了「' : '收起了「') + f.name + '」' + (doneNew ? ' · 今日「布置小窝」完成！' : ''), 'gold');
        break;
      }

      case 'buy-furn': {
        const f = I.furnitureDef(id);
        const res = I.buyFurniture(state, id);
        if (res.ok) {
          const doneNew = I.completeTask(state, 'decorate', time);
          I.save(localStorage, state);
          renderAll();
          Sfx.coin();
          notify('添置了「' + f.name + '」，已经摆进小屋。' + (doneNew ? ' · 今日「布置小窝」完成！' : ''), 'gold', 3000);
        } else if (res.reason === 'poor') {
          Sfx.error();
          notify('金币不够，还差 ' + (f.price - state.player.coins) + ' 枚。', 'warn');
        } else { Sfx.error(); }
        break;
      }

      case 'sound':
        sfxOn = !sfxOn;
        try { localStorage.setItem(SFX_KEY, sfxOn ? '1' : '0'); } catch (err) { /* ignore */ }
        renderHud();
        Sfx.click();
        notify(sfxOn ? '音效已打开' : '音效已静音');
        break;

      case 'settings':
        Sfx.open();
        openSettings();
        break;

      case 'close-modal':
        Sfx.click();
        closeSettings();
        break;

      case 'save-name': {
        const inp = document.getElementById('nameInput');
        const v = ((inp && inp.value) || '').trim().slice(0, 8);
        if (!v) { Sfx.error(); notify('名字不能是空的', 'warn'); break; }
        state.player.name = v;
        I.save(localStorage, state);
        renderAll();
        Sfx.coin();
        notify('岛主改名为「' + v + '」', 'gold');
        break;
      }

      case 'time': {
        const delta = parseInt(el.dataset.delta, 10) || 0;
        if (!delta) break;
        I.setTimeOffset(state, (state.timeOffset || 0) + delta);
        I.syncDay(state, time);
        journalDraft = null;
        I.save(localStorage, state);
        renderAll();
        renderSettings();
        Sfx.open();
        notify('时光机启动：现在是 ' + I.fmtCN(todayKey()) + ' 周' + I.weekdayCN(todayKey()) + '。', 'gold', 2800);
        break;
      }

      case 'time-reset': {
        I.setTimeOffset(state, 0);
        I.syncDay(state, time);
        journalDraft = null;
        I.save(localStorage, state);
        renderAll();
        renderSettings();
        Sfx.open();
        notify('回到今天：' + I.fmtCN(todayKey()), 'gold');
        break;
      }

      case 'copy-save': {
        const ta = document.getElementById('saveText');
        if (!ta) break;
        ta.focus();
        ta.select();
        Sfx.click();
        notify('已选中存档，按 Ctrl+C 也能复制');
        let p = null;
        try { if (navigator.clipboard && navigator.clipboard.writeText) p = navigator.clipboard.writeText(ta.value); } catch (err) { p = null; }
        if (p && p.then) p.then(function () { notify('存档已复制到剪贴板', 'gold'); }).catch(function () { notify('已经帮你选中，按 Ctrl+C 复制即可'); });
        else notify('已经帮你选中，按 Ctrl+C 复制即可');
        break;
      }

      case 'import-save': {
        const ta = document.getElementById('saveText');
        try {
          const ns = I.importText(ta ? ta.value : '', time);
          state = ns;
          journalDraft = null;
          selectedLoc = 'plaza';
          I.save(localStorage, state);
          renderAll();
          renderSettings();
          Sfx.success();
          notify('存档导入成功，小岛已经回来了。', 'gold');
        } catch (err) {
          Sfx.error();
          notify('这段文本不是小岛的存档，检查一下有没有复制完整。', 'warn', 3000);
        }
        break;
      }

      case 'clear-save': {
        if (!clearArmed) {
          clearArmed = true;
          renderSettings();
          Sfx.error();
          notify('再点一次「确认清空」才会从头开始', 'warn', 3000);
          break;
        }
        clearArmed = false;
        I.clear(localStorage);
        state = I.defaultState(time);
        journalDraft = null;
        clothCat = 'hair';
        selectedLoc = 'plaza';
        screen = 'home';
        I.save(localStorage, state);
        closeSettings();
        renderAll();
        Sfx.open();
        notify('小岛重新开始了，又是新的一天。', 'gold');
        break;
      }

      case 'close-celebrate':
        celebEl.classList.remove('show');
        Sfx.click();
        break;

      case 'fullscreen':
        toggleFullscreen();
        break;

      default:
        break;
    }
  });

  modalEl.addEventListener('click', function (e) {
    if (e.target === modalEl) { Sfx.click(); closeSettings(); }
  });

  stage.addEventListener('input', function (e) {
    const t = e.target;
    if (!t || !t.dataset) return;
    if (t.dataset.input === 'journal') {
      journalDraft = t.value;
      const c = document.getElementById('journalCount');
      if (c) c.textContent = t.value.length + ' / ' + D.JOURNAL_LIMIT;
    }
  });

  /* ---------- 键盘快捷键（Esc 关弹层） ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (celebEl.classList.contains('show')) { celebEl.classList.remove('show'); Sfx.click(); return; }
    if (modalOpen) { closeSettings(); return; }
    if (wipeLock) return;
    if (screen !== 'home') { Sfx.click(); enter('home'); }
  });

  /* ---------- 启动 ---------- */
  I.syncDay(state, Date.now());
  I.save(localStorage, state);
  fitStage();
  window.addEventListener('resize', fitStage);
  document.addEventListener('fullscreenchange', fitStage);
  document.addEventListener('webkitfullscreenchange', fitStage);
  renderAll();

  let lastToday = todayKey();
  let lastHour = new Date(I.effectiveNow(state, Date.now())).getHours();
  setInterval(function () {
    const t = todayKey();
    const h = new Date(I.effectiveNow(state, Date.now())).getHours();
    if (t !== lastToday) {
      lastToday = t;
      I.syncDay(state, Date.now());
      journalDraft = null;
      I.save(localStorage, state);
      renderAll();
      notify('新的一天开始啦！今天的委托已经刷新。', 'gold', 3000);
    } else if (h !== lastHour) {
      updatePhase();
    }
    lastHour = h;
  }, 30000);
})();
