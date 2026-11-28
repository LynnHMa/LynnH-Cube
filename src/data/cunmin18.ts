export interface McTradeLink {
  label: string;
  url: string;
}

export interface McTradeItem {
  id: string;
  cost: string;
  title: string;
  status: string;
  meta?: string;
  lore: string[];
  links?: McTradeLink[];
}

export interface McHotbarSlot {
  key: number;
  name: string;
  detail: string;
  color: string;
  href?: string;
}

export const VILLAGER_LINES = [
  '今天的早餐是小麦面包！',
  '131% 重启进度加载中……开玩笑的。',
];

export const MC_TRADES: McTradeItem[] = [
  {
    id: 'raidofvillager',
    cost: '12 绿宝石',
    title: 'RaidOfVillager',
    status: '视频 1-3',
    meta: 'Fabric 1.20.4 | Java | GitHub / Modrinth',
    lore: [
      '村民学会用木剑反击并感化治愈僵尸；僵尸在白天也不再自燃。',
      '铁傀儡会按护甲评分搭土柱“保护”你；可在掠夺者前哨站触发可叠加的 VillagerRaid（生成 Vindicator Villager），并加入绿宝石工具、盔甲与绿宝石苹果。',
    ],
    links: [
      { label: 'GitHub 源码', url: 'https://github.com/CunMin18/RaidOfVillager' },
      { label: 'Modrinth 下载', url: 'https://modrinth.com/project/raidofvillager' },
    ],
  },
  {
    id: 'vindicatorbeauty',
    cost: '6 绿宝石',
    title: 'VindicatorBeauty',
    status: '视频 4',
    meta: 'Fabric 1.20.4 | Java | GitHub / Modrinth',
    lore: [
      '生成于林地府邸或通过 /summon vindicator_beauty 召唤的整活实体模组。',
      '会与大多数灾厄村民繁殖生成更多 VindicatorBeauty，同时感染配对目标并使其很快死亡。',
    ],
    links: [
      { label: 'GitHub 源码', url: 'https://github.com/CunMin18/VindicatorBeauty' },
      { label: 'Modrinth 下载', url: 'https://modrinth.com/project/vindicatorbeauty' },
    ],
  },
  {
    id: 'cunmin18-faq1',
    cost: '10 绿宝石',
    title: 'CunMin18_FAQ1',
    status: '视频 5',
    meta: 'Fabric 1.20.4 | Java | GitHub / Modrinth',
    lore: [
      '评论区整活合集：直接拿附魔书右键给实体附加效果，支持 EFFICIENCY、FORTUNE、UNBREAKING、LOYALTY、FIRE_ASPECT 与命令限定的 ABSORBENT。',
      '内置 /cmfaq1 enchant 与 /cmfaq1 rule 指令开关；牧师还会主动向村民和铁傀儡投掷药水。',
    ],
    links: [
      { label: 'GitHub 源码', url: 'https://github.com/CunMin18/CunMin18_FAQ1' },
      { label: 'Modrinth 下载', url: 'https://modrinth.com/project/cunmin18_faq1' },
    ],
  },
  {
    id: 'villagermind',
    cost: '18 绿宝石',
    title: 'VillagerMind',
    status: 'Agent v2',
    meta: 'Fabric 26.1.2 | Java 25 | Loader 0.19.3',
    lore: [
      '把大语言模型接入村民行动框架：手持 villager_mind:llm_handle（LlmHandleItem）即可交互唤醒村民 AgentRuntime v2。',
      '由 OpenAiPlanner + PerceptionService + ActionExecutor 构成闭环，支持 WorldPatch v2 热重载与 LlmSettingsScreen（API Key 仅保留在运行时内存，不写入 NBT）。',
    ],
    links: [
      { label: 'GitHub 源码', url: 'https://github.com/CunMin18/VillagerMind' },
    ],
  },
  {
    id: 'breadzero',
    cost: '8 绿宝石',
    title: 'BreadZero',
    status: 'QQ Bot',
    meta: 'Java 21 | Spring Boot 3.5 | Shiro OneBot',
    lore: [
      '包名 org.cunmin18.breadzero：为村民拾八频道服务的多功能 QQ 机器人。',
      '集成 BilibiliDynamicsPusher（Java AWT Graphics2D 渲染动态卡片与自动刷新 Cookie）、PowerBillChecker（宿舍电费检查）、RecallerTerminator 与 CommandManager。',
    ],
    links: [
      { label: 'GitHub 源码', url: 'https://github.com/LynnHMa/BreadZero' },
    ],
  },
  {
    id: 'channel',
    cost: '1 书与笔',
    title: '村民拾八（B站 / Modrinth）',
    status: '2w 粉频道',
    meta: 'Minecraft 模组整活 & 视频频道',
    lore: [
      '一个披着绿袍村民皮肤的 Minecraft 内容频道，负责把奇葩设想做成 Fabric 模组并拍成系列视频。',
      '所有开源仓库与打包发布的整合/模组都能在 B 站主页和 Modrinth 作者页找到。',
    ],
    links: [
      { label: 'B站主页', url: 'https://space.bilibili.com/3546955261152215' },
      { label: 'Modrinth 主页', url: 'https://modrinth.com/user/CunMin18' },
    ],
  },
];

export const MC_HOTBAR: McHotbarSlot[] = [
  { key: 1, name: '绿宝石', detail: '村庄硬通货。', color: '#45C157' },
  { key: 2, name: '命令方块', detail: '不会模组制作的时候，解决问题全靠它。', color: '#D18762' },
  { key: 3, name: '红石粉', detail: '数字电路课之前，全靠红石中继器理解高低电平。', color: '#E03C3C' },
  { key: 4, name: '铁镐', detail: '矿工 1–6 级熟练度，下矿挖黑曜石专用。', color: '#9BA5B0' },
  { key: 5, name: '小麦面包', detail: '拾八的早餐。', color: '#D8A24A' },
  { key: 6, name: '书与笔', detail: '记录拾八的所见所闻。', color: '#A57249' },
  { key: 7, name: '时钟', detail: '记住下线休息，别在矿洞里熬夜。', color: '#E8C547' },
  { key: 8, name: '指南针', detail: '指向出生点，或者找回主线。', color: '#6FB6F5' },
  { key: 9, name: '传送门 (/me)', detail: '点按返回 LynnHMa 的主站笔记本。', color: '#9C5BE0', href: '/me' },
];
