/* 小岛日常 · 插画层 v2（奥比熊 + 吉卜力风，全部内联 SVG） */
(function (root) {
  'use strict';

  var INK = '#2a3833';
  var SERIF = "'Noto Serif SC','Source Han Serif SC',serif";
  var BEAR = '#e8985e', BEAR_D = '#d4784a', BEAR_L = '#f5d5b8';

  function itemOf(cat, id) {
    var list = (root.DATA && root.DATA.ITEMS[cat]) || [];
    return list.find(function (i) { return i.id === id; }) || list[0] || {};
  }
  function esc(s) { return String(s == null ? '' : s); }

  /* ===== 奥比熊 avatar ===== */
  function hairBack(id, c) { return ''; }
  function hairFront(id, c) { return ''; }

  function outfitDraw(id, c) {
    var m = c.main, s = c.shade, out = '';
    out += '<ellipse cx="120" cy="210" rx="54" ry="68" fill="' + BEAR + '"/>' +
      '<ellipse cx="120" cy="220" rx="34" ry="42" fill="' + BEAR_L + '"/>' +
      '<ellipse cx="70" cy="182" rx="16" ry="30" fill="' + BEAR + '" transform="rotate(20 70 182)"/>' +
      '<ellipse cx="170" cy="182" rx="16" ry="30" fill="' + BEAR + '" transform="rotate(-20 170 182)"/>' +
      '<ellipse cx="92" cy="280" rx="22" ry="13" fill="' + BEAR_D + '"/>' +
      '<ellipse cx="148" cy="280" rx="22" ry="13" fill="' + BEAR_D + '"/>' +
      '<ellipse cx="92" cy="284" rx="10" ry="6" fill="' + BEAR_L + '"/>' +
      '<ellipse cx="148" cy="284" rx="10" ry="6" fill="' + BEAR_L + '"/>';
    if (id === 'hoodie') {
      out += '<path d="M 70 144 C 76 128 164 128 170 144 L 176 224 C 176 238 166 244 154 244 L 86 244 C 74 244 64 238 64 224 Z" fill="' + m + '" opacity=".82"/>' +
        '<path d="M 104 190 L 136 190 L 142 220 L 98 220 Z" fill="' + s + '" opacity=".7"/>' +
        '<path d="M 112 134 L 110 158 M 128 134 L 130 158" stroke="' + s + '" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".5"/>';
    } else if (id === 'sailor') {
      out += '<path d="M 74 140 C 80 124 160 124 166 140 L 172 220 L 68 220 Z" fill="' + m + '" opacity=".82"/>' +
        '<path d="M 80 138 L 120 164 L 160 138 L 168 154 L 120 182 L 72 154 Z" fill="' + (c.navy || '#33465e') + '" opacity=".82"/>' +
        '<path d="M 120 154 L 112 176 L 120 168 L 128 176 Z" fill="' + (c.accent || '#b15b4d') + '"/>';
    } else if (id === 'overall') {
      out += '<path d="M 74 144 C 80 128 160 128 166 144 L 170 198 L 70 198 Z" fill="' + (c.tee || '#ede7d8') + '" opacity=".82"/>' +
        '<path d="M 78 156 L 162 156 L 168 246 L 72 246 Z" fill="' + m + '" opacity=".82"/>' +
        '<path d="M 120 156 L 120 218" stroke="' + s + '" stroke-width="1.5" fill="none" opacity=".5"/>' +
        '<circle cx="108" cy="156" r="2.5" fill="' + (c.accent || '#b48b5a') + '"/><circle cx="132" cy="156" r="2.5" fill="' + (c.accent || '#b48b5a') + '"/>';
    } else if (id === 'cape') {
      out += '<path d="M 74 140 C 80 124 160 124 166 140 L 180 240 L 182 290 L 58 290 L 60 240 Z" fill="' + m + '" opacity=".82"/>' +
        '<rect x="108" y="160" width="24" height="8" rx="2" fill="' + (c.gold || '#c9a45e') + '"/>' +
        '<path d="M 120 168 L 120 280" stroke="' + s + '" stroke-width="1.4" fill="none" opacity=".5"/>';
    }
    return out;
  }

  function accDraw(id) {
    if (id === 'strawhat') {
      return '<g transform="translate(120 38)"><ellipse cx="0" cy="0" rx="62" ry="12" fill="#e8cf9a"/>' +
        '<path d="M -28 0 C -28 -44 -18 -52 0 -52 C 18 -52 28 -44 28 0 Z" fill="#f0dbaa"/>' +
        '<path d="M -28 -6 C -14 0 14 0 28 -6 L 28 0 C 14 6 -14 6 -28 0 Z" fill="#c9a060"/></g>';
    }
    if (id === 'bow') {
      return '<g transform="translate(152 48) rotate(-22)"><path d="M 0 0 L -18 -10 L -18 10 Z" fill="#e07b6a"/>' +
        '<path d="M 0 0 L 18 -10 L 18 10 Z" fill="#e07b6a"/><circle r="5" fill="#c95a4a"/></g>';
    }
    if (id === 'glasses') {
      return '<g fill="none" stroke="#5a4a38" stroke-width="2">' +
        '<circle cx="108" cy="82" r="10"/><circle cx="132" cy="82" r="10"/>' +
        '<path d="M 118 82 Q 120 80 122 82"/><path d="M 98 81 L 93 80 M 142 81 L 147 80"/></g>';
    }
    return '';
  }

  function face() {
    return '<circle cx="88" cy="44" r="13" fill="' + BEAR_D + '"/><circle cx="88" cy="44" r="7" fill="' + BEAR_L + '"/>' +
      '<circle cx="152" cy="44" r="13" fill="' + BEAR_D + '"/><circle cx="152" cy="44" r="7" fill="' + BEAR_L + '"/>' +
      '<circle cx="120" cy="78" r="36" fill="' + BEAR + '"/>' +
      '<ellipse cx="120" cy="90" rx="16" ry="12" fill="' + BEAR_L + '"/>' +
      '<circle cx="109" cy="76" r="4.5" fill="#3a2a20"/><circle cx="107" cy="74" r="1.8" fill="#fff"/>' +
      '<circle cx="131" cy="76" r="4.5" fill="#3a2a20"/><circle cx="129" cy="74" r="1.8" fill="#fff"/>' +
      '<ellipse cx="120" cy="86" rx="3.5" ry="2.5" fill="#4a3020"/>' +
      '<path d="M 116 92 Q 120 96 124 92" fill="none" stroke="#4a3020" stroke-width="1.4" stroke-linecap="round"/>' +
      '<ellipse cx="98" cy="84" rx="5" ry="3" fill="#f0b0a0" opacity=".35"/>' +
      '<ellipse cx="142" cy="84" rx="5" ry="3" fill="#f0b0a0" opacity=".35"/>';
  }

  function avatar(state) {
    var eq = state.equipped || {};
    var hair = itemOf('hair', eq.hair);
    var outfit = itemOf('outfit', eq.outfit);
    var acc = itemOf('acc', eq.acc);
    return '<svg viewBox="0 0 240 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="当前造型">' +
      '<ellipse cx="120" cy="322" rx="58" ry="7" fill="#2a3833" opacity=".06"/>' +
      outfitDraw(outfit.id, outfit.colors || {}) +
      face() +
      '<g transform="translate(120 78)">' + hairFront(hair.id, hair.colors || {}) + '</g>' +
      accDraw(acc.id) +
      '</svg>';
  }

  function itemThumb(cat, id) {
    var it = itemOf(cat, id), inner = '';
    if (cat === 'hair') {
      inner = '<circle cx="60" cy="58" r="28" fill="' + BEAR + '"/>' +
        '<circle cx="46" cy="38" r="9" fill="' + BEAR_D + '"/><circle cx="46" cy="38" r="5" fill="' + BEAR_L + '"/>' +
        '<circle cx="74" cy="38" r="9" fill="' + BEAR_D + '"/><circle cx="74" cy="38" r="5" fill="' + BEAR_L + '"/>' +
        '<ellipse cx="60" cy="64" rx="12" ry="8" fill="' + BEAR_L + '"/>' +
        '<circle cx="52" cy="56" r="3" fill="#3a2a20"/><circle cx="68" cy="56" r="3" fill="#3a2a20"/>' +
        '<ellipse cx="60" cy="60" rx="2.5" ry="2" fill="#4a3020"/>' +
        '<path d="M 57 64 Q 60 67 63 64" fill="none" stroke="#4a3020" stroke-width="1.1" stroke-linecap="round"/>';
    } else if (cat === 'outfit') {
      inner = '<g transform="translate(60 66) scale(.22) translate(-120 -210)">' + outfitDraw(it.id, it.colors || {}) + '</g>';
    } else if (it.id === 'strawhat') {
      inner = '<g transform="translate(60 66)"><ellipse cx="0" cy="4" rx="40" ry="10" fill="#e8cf9a"/>' +
        '<path d="M -18 4 C -18 -18 -10 -26 0 -26 C 10 -26 18 -18 18 4 Z" fill="#f0dbaa"/>' +
        '<path d="M -18 -2 C -8 4 8 4 18 -2 L 18 4 C 8 10 -8 10 -18 4 Z" fill="#c9a060"/></g>';
    } else if (it.id === 'bow') {
      inner = '<g transform="translate(60 60)"><path d="M 0 0 L -24 -13 L -24 13 Z" fill="#e07b6a"/>' +
        '<path d="M 0 0 L 24 -13 L 24 13 Z" fill="#e07b6a"/><circle r="7" fill="#c95a4a"/></g>';
    } else if (it.id === 'glasses') {
      inner = '<g fill="none" stroke="#5a4a38" stroke-width="2.4"><circle cx="40" cy="60" r="16"/><circle cx="80" cy="60" r="16"/>' +
        '<path d="M 56 60 Q 60 56 64 60"/><path d="M 24 58 L 14 55 M 96 58 L 106 55"/></g>';
    } else {
      inner = '<circle cx="60" cy="60" r="26" fill="none" stroke="#c2b7a1" stroke-width="1.6" stroke-dasharray="3 5"/>' +
        '<path d="M 42 78 L 78 42" stroke="#c2b7a1" stroke-width="1.6" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
  }

  /* ===== 地图 ===== */
  var MAP_PINS = {
    plaza: { x: 398, y: 146 },
    market: { x: 612, y: 122 },
    forest: { x: 188, y: 236 },
    farm: { x: 246, y: 404 },
    beach: { x: 584, y: 392 },
  };

  function map(state, today) {
    var visited = (state && state.visitDates) || {};
    var isV = function (id) { return visited[id] === today; };
    var pin = function (id, inner) { return '<g>' + inner + '</g>'; };
    var plaza = pin('plaza',
      '<rect x="384" y="96" width="28" height="58" rx="2" fill="#f1e8d6" stroke="#a89a80" stroke-width="1.4"/>' +
      '<path d="M 380 96 L 398 76 L 416 96 Z" fill="#7f9484"/>' +
      '<circle cx="398" cy="110" r="8" fill="#fbf7ec" stroke="#8f836c" stroke-width="1.4"/>' +
      '<path d="M 398 105 L 398 110 L 401 112" fill="none" stroke="#6f6450" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M 392 154 L 392 143 Q 398 136 404 143 L 404 154 Z" fill="#c9b596"/>' +
      '<ellipse cx="398" cy="158" rx="24" ry="6" fill="#c2d4d0" stroke="#93aaa4" stroke-width="1.2"/>' +
      '<path d="M 398 152 L 398 141 M 391 144 Q 398 137 405 144" fill="none" stroke="#93aaa4" stroke-width="1.4" stroke-linecap="round"/>');
    var market = pin('market',
      '<rect x="588" y="108" width="40" height="20" rx="1" fill="#e9dfcc" stroke="#a89a80" stroke-width="1.2"/>' +
      '<path d="M 588 108 L 592 98 L 602 98 L 600 108 L 612 108 L 614 98 L 624 98 L 622 108 L 628 108 L 628 98 L 618 98 L 618 92 L 598 92 L 598 98 Z" fill="#b87a62"/>' +
      '<path d="M 590 108 L 590 128 M 626 108 L 626 128" stroke="#8f7a62" stroke-width="2"/>' +
      '<rect x="596" y="116" width="24" height="8" fill="#d9c9ae"/>' +
      '<circle cx="600" cy="114" r="3" fill="#c9a45e"/><circle cx="604" cy="114" r="3" fill="#8faa92"/>');
    var forest = pin('forest',
      '<path d="M 150 262 L 166 262 M 182 266 L 200 266 M 214 258 L 230 258 M 196 250 L 210 250" stroke="#7a6a52" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M 158 262 L 142 262 L 150 246 L 143 246 L 150 230 L 157 246 L 150 246 Z" fill="#6f8c76"/>' +
      '<path d="M 150 230 L 140 206 L 150 190 L 160 206 Z" fill="#5d7a65"/>' +
      '<path d="M 190 266 L 172 266 L 182 246 L 174 246 L 182 228 L 190 246 L 182 246 Z" fill="#7f9a82"/>' +
      '<path d="M 182 228 L 171 202 L 182 184 L 193 202 Z" fill="#68856f"/>' +
      '<path d="M 222 258 L 206 258 L 214 240 L 207 240 L 214 224 L 221 240 L 214 240 Z" fill="#7f9a82"/>' +
      '<path d="M 214 224 L 205 202 L 214 184 L 223 202 Z" fill="#5d7a65"/>');
    var farm = pin('farm',
      '<path d="M 206 420 C 230 428 262 428 286 418 M 200 434 C 228 444 266 444 292 432 M 210 448 C 232 456 264 456 288 448" fill="none" stroke="#a8b89a" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="228" y="384" width="36" height="28" rx="2" fill="#b87a62"/>' +
      '<path d="M 222 384 L 246 364 L 270 384 Z" fill="#8a5f4e"/>' +
      '<rect x="240" y="394" width="12" height="18" rx="1" fill="#e9dfcc"/>' +
      '<path d="M 246 394 L 246 412 M 240 403 L 252 403" stroke="#8a5f4e" stroke-width="1.2"/>' +
      '<path d="M 288 392 L 288 430" stroke="#8a7a62" stroke-width="2.4"/>' +
      '<g transform="translate(288 392)"><path d="M 0 -14 L 3 -3 L 14 0 L 3 3 L 0 14 L -3 3 L -14 0 L -3 -3 Z" fill="#d9c9ae" stroke="#a89a80" stroke-width="1"/></g>');
    var beach = pin('beach',
      '<path d="M 540 412 C 562 398 610 398 634 414 C 618 426 560 428 540 412 Z" fill="#eee1c4"/>' +
      '<path d="M 576 404 Q 590 396 604 404 Z" fill="#b87a62"/>' +
      '<path d="M 590 404 L 590 426" stroke="#8f7a62" stroke-width="2"/>' +
      '<path d="M 556 436 Q 566 430 576 436 M 602 438 Q 612 432 622 438" fill="none" stroke="#9ebbb4" stroke-width="1.8" stroke-linecap="round"/>' +
      '<g transform="translate(656 300)"><path d="M 0 0 L 0 26 M -14 22 L 14 22 L 10 30 L -10 30 Z" fill="#c9b596"/><path d="M 2 -2 L 2 20 L 16 20 Z" fill="#f4efe3" stroke="#a89a80" stroke-width="1.1"/></g>');
    var allPins = '<g>' + plaza + market + forest + farm + beach + '</g>';
    var trail = 'fill="none" stroke="#9b9c88" stroke-width="1.6" stroke-dasharray="1 7" stroke-linecap="round" opacity=".9"';
    return '<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="小岛地图">' +
      '<defs><pattern id="v2-waves" width="56" height="28" patternUnits="userSpaceOnUse">' +
      '<path d="M 4 16 q 9 -7 18 0 t 18 0" fill="none" stroke="#b8cbc6" stroke-width="1.3" stroke-linecap="round" opacity=".75"/></pattern></defs>' +
      '<rect width="800" height="520" fill="#d4e4f0"/>' +
      '<rect width="800" height="520" fill="url(#v2-waves)" opacity=".5"/>' +
      '<path d="M 118 300 C 110 210 180 120 290 96 C 380 76 500 82 596 128 C 668 162 706 250 688 330 C 672 402 610 448 520 452 C 430 456 350 440 268 448 C 190 456 132 400 118 300 Z" fill="#c4d8c0" opacity=".55" transform="translate(0 9)"/>' +
      '<path d="M 118 300 C 110 210 180 120 290 96 C 380 76 500 82 596 128 C 668 162 706 250 688 330 C 672 402 610 448 520 452 C 430 456 350 440 268 448 C 186 456 132 400 118 300 Z" fill="#e8f0d8"/>' +
      '<path d="M 176 300 C 172 228 228 160 316 140 C 400 122 510 130 580 170 C 640 204 664 268 646 326 C 630 380 580 408 512 414 C 440 420 360 404 290 408 C 232 410 190 366 176 300 Z" fill="#c8dfb8"/>' +
      '<path d="M 250 262 C 300 212 420 192 520 222 M 268 332 C 350 302 470 302 560 338 M 220 286 C 236 240 268 210 306 190" fill="none" stroke="#b2c1ab" stroke-width="1.3" stroke-dasharray="3 6" stroke-linecap="round"/>' +
      '<path d="M 96 190 Q 110 182 124 190 M 690 380 Q 706 372 722 380 M 440 466 Q 460 458 480 466 M 302 70 Q 320 62 338 70" fill="none" stroke="#a9bfba" stroke-width="1.4" stroke-linecap="round"/>' +
      '<g fill="#b5c3ae"><circle cx="350" cy="216" r="7"/><circle cx="362" cy="212" r="9"/><circle cx="374" cy="217" r="6"/>' +
      '<circle cx="470" cy="360" r="7"/><circle cx="482" cy="356" r="9"/><circle cx="493" cy="361" r="6"/>' +
      '<circle cx="318" cy="352" r="6"/><circle cx="328" cy="348" r="8"/><circle cx="338" cy="353" r="5"/></g>' +
      '<g fill="none" stroke="#8fa58f" stroke-width="1.4" stroke-linecap="round"><path d="M 420 350 l 0 -9 M 416 346 l 4 -5 l 4 5 M 316 250 l 0 -8 M 312 247 l 4 -4 l 4 4 M 520 270 l 0 -8 M 516 267 l 4 -4 l 4 4 M 452 248 l 0 -8 M 448 245 l 4 -4 l 4 4"/></g>' +
      '<path d="M 398 162 C 420 190 470 200 520 190 C 560 182 590 160 606 140" ' + trail + '/>' +
      '<path d="M 380 160 C 330 190 280 200 218 226" ' + trail + '/>' +
      '<path d="M 388 168 C 360 250 330 330 268 390" ' + trail + '/>' +
      '<path d="M 412 164 C 470 260 520 330 570 382" ' + trail + '/>' +
      allPins +
      Object.keys(MAP_PINS).filter(isV).map(function (id) {
        var p = MAP_PINS[id];
        return '<circle cx="' + p.x + '" cy="' + p.y + '" r="30" fill="none" stroke="#4c6b5b" stroke-width="1.4" stroke-dasharray="2 5"/>';
      }).join('') +
      '<g class="map-caption">' +
      '<g transform="translate(52 58)"><circle r="20" fill="#f6f1e6" stroke="#b5a88f" stroke-width="1.1"/>' +
      '<path d="M 0 -13 L 5 6 L 0 3 L -5 6 Z" fill="#7f9484"/><text y="16" text-anchor="middle" font-size="8" fill="#7a705d" font-family="' + SERIF.replace(/'/g, '') + '">N</text></g>' +
      '<text x="52" y="100" font-size="12" fill="#6f7568" letter-spacing="4" font-family="Noto Serif SC,serif">小岛游园图</text>' +
      '</g>' +
      '<path d="M 120 430 q 8 -8 16 0 q 8 -8 16 0 M 690 86 q 7 -7 14 0 q 7 -7 14 0" fill="none" stroke="#8ba19b" stroke-width="1.5" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ===== 小屋 ===== */
  function room(state) {
    var placed = (state && state.home && state.home.placed) || [];
    var has = function (id) { return placed.indexOf(id) >= 0; };
    var s = '<svg viewBox="0 0 900 560" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="我的小屋">' +
      '<rect width="900" height="560" fill="#eee8da"/>' +
      '<g stroke="#e6dfcf" stroke-width="1"><path d="M 0 40 H 900 M 0 120 H 900 M 0 200 H 900 M 0 280 H 900 M 0 352 H 900"/></g>' +
      '<rect y="380" width="900" height="180" fill="#e0d0b6"/>' +
      '<g stroke="#d2bfa0" stroke-width="1.2"><path d="M 0 416 H 900 M 0 458 H 900 M 0 504 H 900 M 0 544 H 900"/>' +
      '<path d="M 120 416 V 458 M 420 416 V 458 M 700 416 V 458 M 260 458 V 504 M 560 458 V 504 M 820 458 V 504 M 160 504 V 544 M 470 504 V 544 M 690 504 V 544"/></g>' +
      '<rect y="372" width="900" height="10" fill="#d4c3a6"/>' +
      '<path d="M 736 232 L 862 232 L 790 560 L 560 560 Z" fill="#fff8e8" opacity=".22"/>' +
      '<rect x="722" y="64" width="132" height="172" rx="3" fill="#f8f4ea" stroke="#c3b498" stroke-width="2"/>' +
      '<rect x="734" y="76" width="108" height="148" fill="#c8dbdd"/>' +
      '<circle cx="806" cy="110" r="14" fill="#ecd9ac"/>' +
      '<path d="M 734 190 C 760 168 790 172 812 186 C 828 178 842 184 842 190 L 842 224 L 734 224 Z" fill="#9fb7ae"/>' +
      '<path d="M 734 206 C 760 192 788 196 810 206 C 824 200 836 204 842 206 L 842 224 L 734 224 Z" fill="#8aa59b"/>' +
      '<path d="M 788 76 V 224 M 734 150 H 842" stroke="#f8f4ea" stroke-width="4"/>' +
      '<rect x="716" y="234" width="144" height="9" rx="2" fill="#d8c9ad"/>';
    if (has('painting')) {
      s += '<g><rect x="404" y="66" width="104" height="132" rx="2" fill="#f8f4ea" stroke="#b6a68a" stroke-width="2"/>' +
        '<rect x="414" y="76" width="84" height="112" fill="#2f3b4c"/>' +
        '<circle cx="438" cy="106" r="12" fill="#e9d3a0"/><circle cx="446" cy="100" r="11" fill="#2f3b4c"/>' +
        '<circle cx="470" cy="144" r="10" fill="#e9d3a0"/><circle cx="463" cy="140" r="9" fill="#2f3b4c"/>' +
        '<circle cx="482" cy="96" r="1.8" fill="#e9d3a0"/><circle cx="432" cy="170" r="1.6" fill="#e9d3a0"/><circle cx="456" cy="122" r="1.5" fill="#e9d3a0"/><circle cx="478" cy="168" r="1.4" fill="#e9d3a0"/>' +
        '<path d="M 404 198 L 404 84 M 508 198 L 508 84" stroke="#d8cdb4" stroke-width="1.2"/></g>';
    }
    if (has('rug')) {
      s += '<g><ellipse cx="450" cy="496" rx="250" ry="56" fill="#d6c2a3"/>' +
        '<ellipse cx="450" cy="496" rx="196" ry="42" fill="none" stroke="#c3ac88" stroke-width="2"/>' +
        '<ellipse cx="450" cy="496" rx="126" ry="26" fill="none" stroke="#c3ac88" stroke-width="1.4" stroke-dasharray="4 6"/>' +
        '<path d="M 200 496 l -10 0 M 226 486 l -9 -2 M 260 476 l -8 -4 M 636 486 l 9 -2 M 674 478 l 8 -3 M 700 496 l 10 0" stroke="#c3ac88" stroke-width="1.6" stroke-linecap="round"/></g>';
    }
    if (has('sofa')) {
      s += '<g><ellipse cx="460" cy="462" rx="150" ry="12" fill="#7a5a3c" opacity=".22"/>' +
        '<rect x="346" y="428" width="9" height="28" rx="3" fill="#7b4e36"/><rect x="566" y="428" width="9" height="28" rx="3" fill="#7b4e36"/><rect x="456" y="430" width="9" height="26" rx="3" fill="#7b4e36"/>' +
        '<rect x="344" y="292" width="232" height="126" rx="26" fill="#C97F63" stroke="#9C5A43" stroke-width="2.5"/>' +
        '<path d="M 380 304 C 400 332 400 380 386 410 M 540 304 C 520 332 520 380 534 410" fill="none" stroke="#B36B52" stroke-width="2.2" opacity=".9"/>' +
        '<rect x="334" y="370" width="252" height="64" rx="20" fill="#D98F70" stroke="#9C5A43" stroke-width="2.5"/>' +
        '<rect x="322" y="342" width="28" height="92" rx="13" fill="#D9906F" stroke="#9C5A43" stroke-width="2.5"/>' +
        '<rect x="570" y="342" width="28" height="92" rx="13" fill="#D9906F" stroke="#9C5A43" stroke-width="2.5"/>' +
        '<rect x="392" y="326" width="58" height="52" rx="11" fill="#F2D7A8" stroke="#B9905E" stroke-width="1.8"/>' +
        '<rect x="474" y="328" width="58" height="50" rx="11" fill="#9FBFA9" stroke="#6E927B" stroke-width="1.8"/>' +
        '<path d="M 404 340 h 34 M 486 342 h 34" stroke="#ffffff" stroke-width="1.8" opacity=".4" stroke-linecap="round"/>' +
        '<path d="M 362 374 H 560" stroke="#C97F63" stroke-width="1.8" opacity=".7"/></g>';
    }
    if (has('lamp')) {
      s += '<g><circle cx="222" cy="150" r="64" fill="#f2d9a2" opacity=".18"/>' +
        '<ellipse cx="222" cy="448" rx="28" ry="7" fill="#8a7a63"/>' +
        '<path d="M 222 446 V 172" stroke="#8a7a63" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M 196 130 H 250 L 264 174 H 182 Z" fill="#e2bd83"/>' +
        '<ellipse cx="223" cy="174" rx="41" ry="6" fill="#f3dcaa"/>' +
        '<path d="M 220 196 V 420" stroke="#d4c7ae" stroke-width="1.4" stroke-dasharray="2 6" opacity=".8"/></g>';
    }
    if (has('plant')) {
      s += '<g><ellipse cx="678" cy="500" rx="34" ry="7" fill="#b9a586" opacity=".5"/>' +
        '<path d="M 652 452 L 704 452 L 696 498 C 694 506 662 506 660 498 Z" fill="#c7b598"/>' +
        '<rect x="646" y="442" width="64" height="11" rx="4" fill="#d6c6ab"/>' +
        '<g fill="none" stroke="#5f7a66" stroke-width="2.2" stroke-linecap="round"><path d="M 678 444 C 678 400 674 360 664 318"/><path d="M 678 444 C 682 408 692 380 704 350"/><path d="M 678 444 C 668 414 652 396 638 386"/><path d="M 678 444 C 690 424 704 414 716 408"/></g>' +
        '<g fill="#6d8c76"><path d="M 664 318 C 646 322 626 306 622 286 C 642 278 664 290 668 312 Z"/><path d="M 706 348 C 706 328 724 310 744 308 C 746 328 732 350 712 356 Z"/></g>' +
        '<g fill="#7fa089"><path d="M 636 384 C 614 390 594 378 588 360 C 608 348 632 358 640 378 Z"/><path d="M 716 406 C 722 388 740 378 758 380 C 758 398 742 414 722 416 Z"/></g>' +
        '<g fill="#5d7b66"><path d="M 668 354 C 682 338 702 334 718 340 C 712 358 690 370 670 366 Z"/><path d="M 666 392 C 650 374 630 368 612 372 C 618 390 640 402 662 400 Z"/></g>' +
        '<g fill="none" stroke="#d6e0d2" stroke-width="1" opacity=".6"><path d="M 664 318 C 650 304 642 298 632 292 M 706 348 C 720 332 730 322 738 314"/></g></g>';
    }
    if (has('cat')) {
      s += '<g transform="translate(596 488)"><ellipse cx="0" cy="18" rx="34" ry="6" fill="#b9a586" opacity=".45"/>' +
        '<path d="M 30 4 C 46 2 48 14 40 18 C 36 20 32 16 34 10 C 28 6 26 8 22 10 Z" fill="#d6a36a"/>' +
        '<ellipse cx="2" cy="2" rx="30" ry="15" fill="#d6a36a"/>' +
        '<circle cx="-24" cy="-2" r="13" fill="#ddab72"/>' +
        '<path d="M -34 -8 L -32 -22 L -22 -12 Z M -20 -12 L -12 -22 L -13 -6 Z" fill="#ddab72"/>' +
        '<path d="M -12 0 q 6 -4 12 0 M -6 -4 q 6 4 14 2" fill="none" stroke="#b98455" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>' +
        '<path d="M -30 0 q 2.5 2.5 5 0 M -24 0 q 2.5 2.5 5 0" fill="none" stroke="#5d4b3a" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="M -22 6 q 3 2 6 0" fill="none" stroke="#8a6a52" stroke-width="1.2" stroke-linecap="round"/></g>';
    }
    s += '</svg>';
    return s;
  }

  function furnIcon(id) {
    var attrs = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
    var map = {
      rug: '<ellipse cx="18" cy="18" rx="13" ry="7"/><ellipse cx="18" cy="18" rx="6" ry="3"/>',
      sofa: '<path d="M 7 19 V 25 M 29 19 V 25"/><rect x="5" y="14" width="26" height="12" rx="4"/><path d="M 8 14 V 10 H 28 V 14"/><path d="M 18 14 V 26"/>',
      plant: '<path d="M 13 30 H 23 L 21 20 H 15 Z"/><path d="M 18 20 V 9"/><path d="M 18 14 C 12 14 9 10 10 6 C 14 6 17 9 18 14 Z"/><path d="M 18 12 C 23 12 27 8 26 4 C 22 4 19 7 18 12 Z"/><path d="M 18 18 C 22 16 26 17 28 20 C 24 22 20 21 18 18 Z"/>',
      lamp: '<path d="M 18 30 V 13"/><ellipse cx="18" cy="30" rx="7" ry="2"/><path d="M 11 5 H 25 L 28 14 H 8 Z"/><path d="M 12 18 H 24" stroke-dasharray="1 4" opacity=".6"/>',
      painting: '<rect x="7" y="5" width="22" height="26" rx="1"/><circle cx="14" cy="13" r="3"/><path d="M 11 25 C 14 19 17 22 20 18 C 22 21 23 23 26 22"/>',
      cat: '<path d="M 8 24 C 8 18 12 16 18 16 C 24 16 28 18 28 24 C 28 28 24 29 18 29 C 12 29 8 28 8 24 Z"/><path d="M 6 15 L 8 8 L 13 12 M 23 12 L 28 8 L 30 15"/><path d="M 6 20 C 2 18 2 14 5 13"/><path d="M 13 22 h 0.01 M 19 22 h 0.01"/>',
    };
    return '<svg viewBox="0 0 36 36" width="36" height="36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ' + attrs + '>' + (map[id] || '') + '</svg>';
  }

  function keepsake(icon) {
    var w = 'viewBox="0 0 40 40" width="40" height="40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"';
    var maps = {
      balloon: '<ellipse cx="20" cy="16" rx="10" ry="12" fill="#c28a6e"/><path d="M 20 28 C 22 31 16 33 20 38" fill="none" stroke="#9a8a72" stroke-width="1.6" stroke-linecap="round"/><path d="M 15 11 C 16 8 19 7 21 7" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>',
      shell: '<path d="M 20 33 C 8 32 7 18 16 12 C 25 6 34 15 29 23 C 25 29 17 27 17 21 C 17 17 22 16 24 19" fill="#ead5b2" stroke="#9c8770" stroke-width="1.6" stroke-linecap="round"/><path d="M 20 33 C 22 26 24 21 29 23" fill="none" stroke="#9c8770" stroke-width="1.4"/>',
      firefly: '<rect x="13" y="12" width="14" height="21" rx="5" fill="#eef3ef" stroke="#9fae9f" stroke-width="1.5"/><rect x="14" y="8" width="12" height="5" rx="2" fill="#b99f78"/><circle cx="20" cy="23" r="3.4" fill="#dcb964"/><circle cx="17" cy="18" r="1" fill="#dcb964"/><circle cx="23" cy="28" r="1" fill="#dcb964"/>',
      candy: '<ellipse cx="20" cy="20" rx="8" ry="7" fill="#d8b5a4"/><path d="M 12 20 L 6 13 L 7 20 L 6 27 Z M 28 20 L 34 13 L 33 20 L 34 27 Z" fill="#c98a6b"/><path d="M 16 18 C 18 15 22 15 24 18 C 22 21 18 22 16 18 Z" fill="none" stroke="#f6ede2" stroke-width="1.4"/>',
      strawberry: '<path d="M 20 34 C 12 28 8 22 9 17 C 10 12 16 12 20 15 C 24 12 30 12 31 17 C 32 22 28 28 20 34 Z" fill="#b25a4f"/><path d="M 20 15 C 18 10 14 8 11 9 C 12 12 15 14 20 15 Z M 20 15 C 22 10 26 8 29 9 C 28 12 25 14 20 15 Z" fill="#7f9a82"/><g fill="#f1e3c8"><circle cx="15" cy="19" r="1"/><circle cx="21" cy="18" r="1"/><circle cx="25" cy="21" r="1"/><circle cx="17" cy="24" r="1"/><circle cx="22" cy="26" r="1"/><circle cx="19" cy="30" r="1"/></g>',
    };
    return '<svg ' + w + '>' + (maps[icon] || '') + '</svg>';
  }

  function heroArt() {
    return '<svg viewBox="0 0 260 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="192" cy="48" r="24" fill="#f7d560"/>' +
      '<circle cx="192" cy="48" r="34" fill="none" stroke="#f7d560" stroke-width="1.2" opacity=".4"/>' +
      '<path d="M 40 44 q 7 -7 14 0 q 7 -7 14 0 M 62 30 q 6 -6 12 0 q 6 -6 12 0" fill="none" stroke="#a8c8e0" stroke-width="1.5" stroke-linecap="round"/>' +
      '<rect x="0" y="98" width="260" height="52" fill="#c8e0d0"/>' +
      '<path d="M 0 98 H 260" stroke="#b8d0b8" stroke-width="1.2"/>' +
      '<circle cx="46" cy="112" r="16" fill="#e8985e"/>' +
      '<circle cx="36" cy="104" r="6" fill="#d4784a"/><circle cx="36" cy="104" r="3.5" fill="#f5d5b8"/>' +
      '<circle cx="56" cy="104" r="6" fill="#d4784a"/><circle cx="56" cy="104" r="3.5" fill="#f5d5b8"/>' +
      '<ellipse cx="46" cy="116" rx="7" ry="5" fill="#f5d5b8"/>' +
      '<circle cx="42" cy="112" r="1.8" fill="#3a2a20"/><circle cx="50" cy="112" r="1.8" fill="#3a2a20"/>' +
      '<ellipse cx="46" cy="115" rx="1.5" ry="1.2" fill="#4a3020"/>' +
      '<path d="M 30 118 q 12 -7 24 0 t 24 0 M 150 124 q 12 -7 24 0 t 24 0 M 96 136 q 10 -6 20 0 t 20 0 M 180 110 q 8 -5 16 0 t 16 0" fill="none" stroke="#a8c8b8" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M 48 98 C 56 78 78 70 102 80 C 112 72 128 74 138 98 Z" fill="#8db580"/>' +
      '<path d="M 74 80 C 82 74 92 76 98 82" fill="none" stroke="#6ba368" stroke-width="1.4" stroke-linecap="round"/>' +
      '<rect x="104" y="66" width="7" height="16" rx="1" fill="#f2ebdc"/><path d="M 102 66 L 107.5 57 L 113 66 Z" fill="#e07b6a"/>' +
      '<rect x="106" y="72" width="3" height="4" fill="#f7d560"/>' +
      '<path d="M 152 92 C 158 82 168 80 176 86 C 182 82 190 84 196 92 Z" fill="#8db580"/>' +
      '</svg>';
  }

  root.ArtV2 = {
    MAP_PINS: MAP_PINS,
    map: map,
    room: room,
    avatar: avatar,
    itemThumb: itemThumb,
    furnIcon: furnIcon,
    keepsake: keepsake,
    heroArt: heroArt,
  };
})(typeof window !== 'undefined' ? window : globalThis);