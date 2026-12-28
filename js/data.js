/* 小岛日常 · 数据定义（纯数据，无 DOM 依赖；浏览器与 Node 通用） */
(function (root, factory) {
  const DATA = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  root.DATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const CATS = ['hair', 'outfit', 'acc'];
  const CAT_LABELS = { hair: '发型', outfit: '服饰', acc: '配饰' };
  const CAT_HINTS = {
    hair: '换个发型，换种心情',
    outfit: '今天想穿哪一件？',
    acc: '小小的配饰，大大的不同',
  };

  /* 每日任务：activity 五项各 20，合计 100 点亮宝箱 */
  const TASKS = [
    { id: 'sign_in', title: '每日签到', desc: '在门口的小木牌上签个到，新的一天正式开始', reward: { coins: 20, exp: 10 }, activity: 20, cta: '签到', scene: null, icon: 'sign' },
    { id: 'explore', title: '小岛巡游', desc: '去地图上的任意一处走走，带回一件小物', reward: { coins: 15, exp: 8 }, activity: 20, cta: '去地图', scene: 'map', icon: 'explore' },
    { id: 'dress', title: '换上新心情', desc: '在衣橱里换一件今天想穿的', reward: { coins: 15, exp: 8 }, activity: 20, cta: '去衣橱', scene: 'wardrobe', icon: 'dress' },
    { id: 'decorate', title: '布置小窝', desc: '在小屋里摆放或收起一件家具', reward: { coins: 15, exp: 8 }, activity: 20, cta: '去小屋', scene: 'room', icon: 'decorate' },
    { id: 'journal', title: '今日小记', desc: '在手账里写下今天的一句话', reward: { coins: 10, exp: 10 }, activity: 20, cta: '去手账', scene: 'tasks', icon: 'journal' },
  ];

  const CHEST = { activity: 100, reward: { coins: 60, exp: 30 } };

  const ITEMS = {
    hair: [
      { id: 'bob', name: '利落短发', price: 0, default: true, colors: { main: '#5B4234', dark: '#45302A', light: '#8A6650' } },
      { id: 'twin', name: '青木双辫', price: 45, colors: { main: '#7E9F91', dark: '#5F8173', light: '#A9C5B8' } },
      { id: 'wavy', name: '蜜糖卷发', price: 60, colors: { main: '#C49A5E', dark: '#A37B43', light: '#E2BE8B' } },
      { id: 'long', name: '靛蓝长直发', price: 80, colors: { main: '#5A647C', dark: '#434B60', light: '#8C97AF' } },
    ],
    outfit: [
      { id: 'hoodie', name: '燕麦卫衣', price: 0, default: true, colors: { main: '#E9DFCC', shade: '#CFC0A6', accent: '#B9A88D', shoe: '#8A6A52' } },
      { id: 'sailor', name: '海盐衬衫', price: 60, colors: { main: '#F4F1E8', shade: '#DCD6C7', navy: '#33465E', accent: '#B15B4D', shoe: '#33465E' } },
      { id: 'overall', name: '松林背带裤', price: 70, colors: { main: '#7E9A86', shade: '#63806C', tee: '#EDE7D8', accent: '#B48B5A', shoe: '#7A624C' } },
      { id: 'cape', name: '星夜风衣', price: 90, colors: { main: '#3C4A62', shade: '#2C3749', gold: '#C9A45E', shoe: '#2B3140' } },
    ],
    acc: [
      { id: 'none', name: '不戴配饰', price: 0, default: true },
      { id: 'strawhat', name: '麦秆草帽', price: 35 },
      { id: 'bow', name: '绛红蝴蝶结', price: 30 },
      { id: 'glasses', name: '金丝圆眼镜', price: 40 },
    ],
  };

  /* 家具：bbox 是它在小屋画布（1320×600）里的占位框，也用于家具铺缩略图 */
  const FURNITURE = [
    { id: 'rug', name: '羊毛圆毯', price: 0, default: true, bbox: [400, 486, 420, 114], hint: '素色羊毛，踩上去很软' },
    { id: 'sofa', name: '亚麻沙发', price: 80, bbox: [940, 320, 300, 220], hint: '亚麻布艺，陷进去就不想起来' },
    { id: 'plant', name: '龟背竹', price: 50, bbox: [800, 262, 160, 280], hint: '给屋子添一点绿' },
    { id: 'lamp', name: '落地阅读灯', price: 60, bbox: [368, 226, 150, 310], hint: '傍晚亮起暖光' },
    { id: 'painting', name: '月相挂画', price: 45, bbox: [878, 84, 200, 190], hint: '把月亮挂在墙上' },
    { id: 'cat', name: '橘猫团子', price: 55, bbox: [596, 494, 150, 106], hint: '大部分时间都在睡觉' },
  ];

  const LOCATIONS = [
    { id: 'plaza', name: '晨光广场', tag: 'PLAZA', keepsake: '彩色气球', keepsakeIcon: 'balloon', desc: '钟楼下的喷泉叮咚作响，广场上飘着刚出炉的面包香。', flavor: '你在喷泉边许了个小小的愿望，水花折射出一小段彩虹。' },
    { id: 'beach', name: '风铃海滩', tag: 'BEACH', keepsake: '螺旋贝壳', keepsakeIcon: 'shell', desc: '海风把风铃吹得叮当响，沙子被太阳晒得暖洋洋的。', flavor: '浪花退下去的时候，留下了一枚圆滚滚的螺旋贝壳。' },
    { id: 'forest', name: '萤火森林', tag: 'FOREST', keepsake: '萤火虫瓶', keepsakeIcon: 'firefly', desc: '树影深处藏着点点萤火，像一小片落下来的星空。', flavor: '一只萤火虫停在你指尖，你轻轻把它装进了透明的小瓶子。' },
    { id: 'market', name: '云顶集市', tag: 'MARKET', keepsake: '云朵糖果', keepsakeIcon: 'candy', desc: '彩色的摊子挤在云朵上，什么稀奇小玩意儿都有。', flavor: '卖糖果的阿姨塞给你一颗云朵糖，含在嘴里像咬了一口甜甜的雾。' },
    { id: 'farm', name: '星屑农场', tag: 'FARM', keepsake: '星星草莓', keepsakeIcon: 'strawberry', desc: '田垄里长着会发光的小星星，风一吹就沙沙响。', flavor: '你摘下一颗闪着微光的草莓，它在你手心里轻轻跳了一下。' },
  ];

  const KEEPSAKE_ORDER = LOCATIONS.map((l) => l.keepsakeIcon);

  const JOURNAL_LIMIT = 240;

  return { CATS, CAT_LABELS, CAT_HINTS, TASKS, CHEST, ITEMS, FURNITURE, LOCATIONS, KEEPSAKE_ORDER, JOURNAL_LIMIT };
});
