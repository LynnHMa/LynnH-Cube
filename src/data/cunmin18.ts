export interface McTradeItem {
  id: string;
  cost: string;
  title: string;
  status: string;
  lore: string[];
  link?: string;
}

export interface McHotbarSlot {
  key: number;
  name: string;
  detail: string;
  color: string;
  href?: string;
}

export const VILLAGER_LINES = [
  'Hmm... 今天写哪段红石逻辑？',
  '绿宝石不够的话，源码也能凑合换。',
  '131% 重启进度加载中……开玩笑的。',
  '服务器关门歇业，先回单机种会儿小麦。',
];

export const MC_TRADES: McTradeItem[] = [
  {
    id: 'villagermind',
    cost: '18 绿宝石',
    title: 'VillagerMind',
    status: '已归档模组',
    lore: [
      '把大模型接进 Minecraft 村民里的整活模组。',
      '靠它拍过几期村民学习生存和盖房的视频，留作纪念。',
    ],
  },
  {
    id: 'freecore',
    cost: '26 绿宝石',
    title: 'FreeCore',
    status: '停服修整',
    lore: [
      'Paper + Geyser/Floodgate 的 Java/基岩双端互通服。',
      '虽然现在关服修整了，但折腾插件、Redis 和数据库的那段时间学到很多。',
    ],
  },
  {
    id: 'breadzero',
    cost: '8 绿宝石',
    title: 'BreadZero',
    status: '小实验',
    lore: [
      '和服务端、AI 玩法一起冒出来的面包主题小项目。',
      '放在 GitHub 上吃灰，偶尔翻出来看看以前的写法。',
    ],
    link: 'https://github.com/LynnHMa/BreadZero',
  },
  {
    id: 'channel',
    cost: '1 书与笔',
    title: '村民拾八 (B站)',
    status: '2w 粉小号',
    lore: [
      '一个披着绿袍村民皮肤的 Minecraft 频道。',
      '拍过红石整活、AI 村民实验，还有一些带一点点解密感的视频。',
    ],
    link: 'https://www.bilibili.com/',
  },
];

export const MC_HOTBAR: McHotbarSlot[] = [
  { key: 1, name: '绿宝石', detail: '村庄硬通货，也是拾八最常拿来画饼的道具。', color: '#45C157' },
  { key: 2, name: '命令方块', detail: '以前靠它硬凑出很多地图演出效果。', color: '#D18762' },
  { key: 3, name: '红石粉', detail: '数字电路课之前，全靠红石中继器理解高低电平。', color: '#E03C3C' },
  { key: 4, name: '铁镐', detail: '矿工 1–6 级熟练度，下矿挖黑曜石专用。', color: '#9BA5B0' },
  { key: 5, name: '面包', detail: '面包教徒每日补给（BreadZero 致敬）。', color: '#D8A24A' },
  { key: 6, name: '书与笔', detail: '记录 ARG 线索和服务器更新流水账。', color: '#A57249' },
  { key: 7, name: '时钟', detail: '记住下线休息，别在矿洞里熬夜。', color: '#E8C547' },
  { key: 8, name: '指南针', detail: '指向出生点，或者找回主线。', color: '#6FB6F5' },
  { key: 9, name: '传送门 (/me)', detail: '点按返回 LynnHMa 的主站笔记本。', color: '#9C5BE0', href: '/me' },
];
