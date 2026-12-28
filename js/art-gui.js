/* 小岛日常 · 游戏化图形层：厚涂感小图标 + 家具小图（48×48 画布） */
(function (root) {
  'use strict';
  const OUT = '#3a2a20';
  const P = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';

  function svg(inner, size) {
    const s = size || 32;
    return '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:block">' + inner + '</svg>';
  }

  const ICO = {
    home: '<path d="M6 24 L24 7 L42 24" fill="#C9614A" ' + P + '/>' +
      '<path d="M11 22 L37 22 L37 41 L11 41 Z" fill="#F6E7C8" ' + P + '/>' +
      '<path d="M20 41 L20 29 Q24 24.5 28 29 L28 41 Z" fill="#8A5A3C" ' + P + '/>' +
      '<circle cx="33" cy="29" r="3.4" fill="#F4C64E" ' + P + '/>' +
      '<path d="M13 25.5 L18 25.5" stroke="#D9B98A" stroke-width="2.2" stroke-linecap="round"/>',

    quest: '<rect x="7" y="8" width="34" height="34" rx="5" fill="#B9814B" ' + P + '/>' +
      '<rect x="13" y="13" width="22" height="24" rx="2" fill="#FFF1D2" stroke="#8E6A3E" stroke-width="1.8"/>' +
      '<path d="M17 20 H31 M17 25 H28 M17 30 H24" stroke="#9A7A52" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="35" cy="35" r="7.5" fill="#D14B3A" ' + P + '/>' +
      '<path d="M31.8 35 L34 37.2 L38.4 32.2" stroke="#FFF4DC" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="24" cy="8" r="3" fill="#E0B25A" ' + P + '/>',

    map: '<path d="M7 15 L17 10 L31 15 L41 10 L41 35 L31 39 L17 34 L7 39 Z" fill="#F6E3B8" ' + P + '/>' +
      '<path d="M17 10 V34 M31 15 V39" stroke="#C4A26A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M11 27 C17 20 21 31 29 23" fill="none" stroke="#B0753C" stroke-width="2.2" stroke-dasharray="2.5 3.5" stroke-linecap="round"/>' +
      '<path d="M32 13 C28.4 13 25.6 15.8 25.6 19.2 C25.6 23 32 28 32 28 C32 28 38.4 23 38.4 19.2 C38.4 15.8 35.6 13 32 13 Z" fill="#D9533F" ' + P + '/>' +
      '<circle cx="32" cy="19.2" r="2.4" fill="#FFE9C4"/>',

    wardrobe: '<rect x="11" y="8" width="26" height="35" rx="3" fill="#C98E58" ' + P + '/>' +
      '<path d="M24 8 V43" stroke="' + OUT + '" stroke-width="2.4"/>' +
      '<rect x="7" y="5" width="34" height="5.5" rx="2.5" fill="#E0B06A" ' + P + '/>' +
      '<circle cx="20" cy="23" r="2.1" fill="#FBE2A0" stroke="' + OUT + '" stroke-width="1.8"/>' +
      '<circle cx="28" cy="23" r="2.1" fill="#FBE2A0" stroke="' + OUT + '" stroke-width="1.8"/>' +
      '<path d="M14 14 Q17.5 11.5 20.5 13.5 M27.5 13.5 Q30.5 11.5 34 14" stroke="#A06E3E" stroke-width="2" fill="none" stroke-linecap="round"/>',

    room: '<rect x="9" y="15" width="30" height="19" rx="7" fill="#C97F63" ' + P + '/>' +
      '<rect x="6" y="24" width="9" height="13" rx="4" fill="#D9906F" ' + P + '/>' +
      '<rect x="33" y="24" width="9" height="13" rx="4" fill="#D9906F" ' + P + '/>' +
      '<rect x="13" y="27" width="22" height="10" rx="4" fill="#E5A07F" ' + P + '/>' +
      '<path d="M13 39 V43 M35 39 V43" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>',

    coin: '<circle cx="24" cy="24" r="16" fill="#F7C948" stroke="#7A4E1D" stroke-width="2.8"/>' +
      '<circle cx="24" cy="24" r="11.5" fill="none" stroke="#D99A2B" stroke-width="2.2"/>' +
      '<path d="M24 16.2 L26.7 21.6 L32.6 22.5 L28.3 26.6 L29.4 32.4 L24 29.5 L18.6 32.4 L19.7 26.6 L15.4 22.5 L21.3 21.6 Z" fill="#B8741B"/>' +
      '<path d="M14 19 A12 12 0 0 1 20 13" stroke="#FFF2B8" stroke-width="2.2" fill="none" stroke-linecap="round"/>',

    star: '<polygon points="24,6 29.2,17.6 42,19.2 32.6,28.4 35,41 24,35 13,41 15.4,28.4 6,19.2 18.8,17.6" fill="#78B7E8" stroke="#2E4F70" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M24 11 L21.5 17.5 L24 21.5 L27 17.5 Z" fill="#D6ECFF" opacity=".8"/>',

    flame: '<path d="M24 6 C29 13 36 17 36 26 C36 34 30.6 41 24 41 C17.4 41 12 34.4 12 27 C12 22 15 18.6 17.5 15 C18.5 18 20 19.6 21.5 20.6 C22 14 22.8 9.5 24 6 Z" fill="#F28B45" ' + P + '/>' +
      '<path d="M24 22 C27 26 30 28 30 32 C30 36 27.3 39 24 39 C20.7 39 18 36 18 32.4 C18 29.6 20.4 27 22 24.6 C22.4 26 23.2 27 24 27.8 Z" fill="#FFD35C"/>',

    chest: '<path d="M8 24 C8 11 40 11 40 24 Z" fill="#B57645" ' + P + '/>' +
      '<rect x="8" y="22" width="32" height="19" rx="4" fill="#9A6339" ' + P + '/>' +
      '<rect x="12.5" y="15" width="3.6" height="26" fill="#F1BE52"/>' +
      '<rect x="31.9" y="15" width="3.6" height="26" fill="#F1BE52"/>' +
      '<rect x="20" y="21" width="8" height="11" rx="2.5" fill="#F2C24F" ' + P + '/>' +
      '<path d="M24 25 V29" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M13 13 C16 10.5 20 9.5 24 9.5" stroke="#E7B57E" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>',

    pin: '<path d="M24 5 C14.5 5 8 12.6 8 21.2 C8 31.6 24 43 24 43 C24 43 40 31.6 40 21.2 C40 12.6 33.5 5 24 5 Z" fill="#D9533F" ' + P + '/>' +
      '<circle cx="24" cy="20.5" r="6.4" fill="#FFF1D2" stroke="' + OUT + '" stroke-width="2.2"/>' +
      '<circle cx="24" cy="20.5" r="2.4" fill="#D9533F"/>',

    pindone: '<path d="M24 5 C14.5 5 8 12.6 8 21.2 C8 31.6 24 43 24 43 C24 43 40 31.6 40 21.2 C40 12.6 33.5 5 24 5 Z" fill="#5FA777" ' + P + '/>' +
      '<path d="M16.5 21 L22 26.5 L31.5 16" fill="none" stroke="#FFF6E2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',

    check: '<circle cx="24" cy="24" r="16" fill="#5FA777" ' + P + '/>' +
      '<path d="M15.5 24.5 L21.5 30.5 L32.5 17.5" fill="none" stroke="#FFF6E2" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>',

    lock: '<path d="M16 22 V16 C16 8.5 32 8.5 32 16 V22" stroke="' + OUT + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="10" y="21" width="28" height="20" rx="5" fill="#E0B25A" ' + P + '/>' +
      '<circle cx="24" cy="30" r="3.6" fill="#7A4E1D"/><path d="M24 32 V36" stroke="#7A4E1D" stroke-width="3" stroke-linecap="round"/>',

    gear: '<g fill="#E0B25A" stroke="' + OUT + '" stroke-width="2.4">' +
      '<rect x="21" y="4" width="6" height="10" rx="2"/><rect x="21" y="34" width="6" height="10" rx="2"/>' +
      '<rect x="4" y="21" width="10" height="6" rx="2"/><rect x="34" y="21" width="10" height="6" rx="2"/>' +
      '<rect x="21" y="4" width="6" height="10" rx="2" transform="rotate(45 24 24)"/><rect x="21" y="34" width="6" height="10" rx="2" transform="rotate(45 24 24)"/>' +
      '<rect x="4" y="21" width="10" height="6" rx="2" transform="rotate(45 24 24)"/><rect x="34" y="21" width="10" height="6" rx="2" transform="rotate(45 24 24)"/></g>' +
      '<circle cx="24" cy="24" r="11" fill="#F6CC6A" stroke="' + OUT + '" stroke-width="2.6"/>' +
      '<circle cx="24" cy="24" r="4.2" fill="#7A4E1D"/>',

    fullscreen: '<path d="M18 8 H8 V18 M30 8 H40 V18 M18 40 H8 V30 M30 40 H40 V30" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>',

    sound: '<path d="M7 19 H14 L23 11 V37 L14 29 H7 Z" fill="#F6E7C8" ' + P + '/>' +
      '<path d="M28.5 18 C31.5 21 31.5 27 28.5 30 M33 13.5 C39 18.5 39 29.5 33 34.5" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>',

    mute: '<path d="M7 19 H14 L23 11 V37 L14 29 H7 Z" fill="#F6E7C8" ' + P + '/>' +
      '<path d="M30 18 L40 30 M40 18 L30 30" fill="none" stroke="#D14B3A" stroke-width="3.8" stroke-linecap="round"/>',

    sun: '<circle cx="24" cy="24" r="9" fill="#F6C749" ' + P + '/>' +
      '<g stroke="#D99A2B" stroke-width="3.2" stroke-linecap="round"><path d="M24 5 V9 M24 39 V43 M5 24 H9 M39 24 H43 M10.5 10.5 L13.4 13.4 M34.6 34.6 L37.5 37.5 M37.5 10.5 L34.6 13.4 M13.4 34.6 L10.5 37.5"/></g>' +
      '<circle cx="20.5" cy="20.5" r="2" fill="#FFF0B0" opacity=".9"/>',

    close: '<path d="M13 13 L35 35 M35 13 L13 35" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',

    pushpin: '<path d="M24 27 L24 43" stroke="#8E6A3E" stroke-width="2.6" stroke-linecap="round"/>' +
      '<ellipse cx="24" cy="16" rx="11" ry="8" fill="#D9483B" ' + P + '/>' +
      '<path d="M18 14.5 C20 12.5 24 12 26.5 12.5" stroke="#FFD0C0" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<rect x="17" y="22.5" width="14" height="4.5" rx="2" fill="#B5382D" stroke="' + OUT + '" stroke-width="2"/>',

    arrow: '<path d="M9 24 H37 M26 13 L38 24 L26 35" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>',

    back: '<path d="M39 24 H11 M22 13 L10 24 L22 35" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>',

    book: '<path d="M8 10 C14 7 20 8 24 11 C28 8 34 7 40 10 V37 C34 34.5 28 35.5 24 38.5 C20 35.5 14 34.5 8 37 Z" fill="#F6E7C8" ' + P + '/>' +
      '<path d="M24 11 V38" stroke="' + OUT + '" stroke-width="2.4"/>' +
      '<path d="M12 16 H20 M12 21 H20 M12 26 H19 M28 16 H36 M28 21 H36" stroke="#B99A6E" stroke-width="2" stroke-linecap="round"/>'
  };

  const FURN = {
    rug: '<ellipse cx="24" cy="30" rx="19" ry="9" fill="#D9C2A0" ' + P + '/>' +
      '<ellipse cx="24" cy="30" rx="12" ry="5.4" fill="#C4A57C"/><ellipse cx="24" cy="30" rx="5" ry="2.2" fill="#EADBC2"/>',
    sofa: '<rect x="8" y="14" width="32" height="20" rx="8" fill="#C97F63" ' + P + '/>' +
      '<rect x="5" y="24" width="9" height="13" rx="4" fill="#D9906F" ' + P + '/>' +
      '<rect x="34" y="24" width="9" height="13" rx="4" fill="#D9906F" ' + P + '/>' +
      '<rect x="13" y="27" width="22" height="10" rx="4" fill="#E5A07F" ' + P + '/>' +
      '<path d="M13 39 V43 M35 39 V43" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="17" y="17" width="6" height="6" rx="2" fill="#F7D9A8" opacity=".7"/>',
    plant: '<path d="M15 26 H33 L30 42 C29.6 44 18.4 44 18 42 Z" fill="#C98A5A" ' + P + '/>' +
      '<rect x="13" y="23" width="22" height="5.5" rx="2.5" fill="#E0AE78" ' + P + '/>' +
      '<path d="M24 23 C24 16 22 10 17 7 M24 23 C26 16 30 11 34 10" fill="none" stroke="#4F7A5A" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M24 20 C17 20 12 15 12 10 C18 9 23 13 24 20 Z" fill="#6FA283" ' + P + ' stroke-width="2.2"/>' +
      '<path d="M24 18 C30 17 36 12 36 7 C30 6 25 10 24 18 Z" fill="#7FB392" ' + P + ' stroke-width="2.2"/>',
    lamp: '<path d="M24 22 V41" stroke="#8A6A48" stroke-width="3.2" stroke-linecap="round"/>' +
      '<ellipse cx="24" cy="42" rx="9" ry="3" fill="#7A5A3C" stroke="' + OUT + '" stroke-width="2.2"/>' +
      '<path d="M14 8 H34 L39 22 H9 Z" fill="#F2C24F" ' + P + '/>' +
      '<path d="M15 22 C17 30 31 30 33 22 Z" fill="#FFE08A" ' + P + '/>' +
      '<path d="M20 6 H28" stroke="#8A6A48" stroke-width="2.6" stroke-linecap="round"/>',
    painting: '<rect x="10" y="7" width="28" height="34" rx="2.5" fill="#C98E58" ' + P + '/>' +
      '<rect x="14.5" y="11.5" width="19" height="25" fill="#2F3B4C" stroke="' + OUT + '" stroke-width="2"/>' +
      '<path d="M28.5 15 A6.5 6.5 0 1 0 28.5 28 A5 5 0 1 1 28.5 15 Z" fill="#F2D48A"/>' +
      '<circle cx="19" cy="17" r="1" fill="#F2D48A"/><circle cx="23" cy="31" r="1" fill="#F2D48A"/><circle cx="19" cy="26" r=".8" fill="#F2D48A"/>',
    cat: '<ellipse cx="24" cy="32" rx="15" ry="9" fill="#E3A25E" ' + P + '/>' +
      '<circle cx="15" cy="27" r="8" fill="#EDB26F" ' + P + '/>' +
      '<path d="M9 23 L10 14 L16 19 Z M19 19 L25 14 L25 23 Z" fill="#EDB26F" ' + P + '/>' +
      '<path d="M11.5 28 Q13 30 14.5 28 M17.5 28 Q19 30 20.5 28" fill="none" stroke="' + OUT + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M15 31 Q17 33 19 31" fill="none" stroke="#8A5A3C" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M36 26 C43 24 44 33 38 35" fill="none" stroke="#D58F4C" stroke-width="4" stroke-linecap="round"/>'
  };

  root.GameArt = {
    ico: function (name, size) { return svg(ICO[name] || ICO.star, size); },
    furn: function (id, size) { return svg(FURN[id] || FURN.rug, size); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
