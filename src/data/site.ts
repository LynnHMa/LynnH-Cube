import type { IdentityId } from '../motion/identity';

export type IdentityFolderId = 'LynnH' | 'NurlMe' | 'CunMin18';

export interface TechItem {
  name: string;
  tone: 'blue' | 'neutral' | 'red';
  note: string;
}

export interface QaItem {
  q: string;
  a: string;
}

export interface PersonaProfile {
  id: IdentityId;
  tagline: string;
  badges: Array<{ text: string; tone: 'blue' | 'red' | 'neutral' }>;
  codeTitle: string;
  codeLines: string[];
  bio: string[];
  qaTitle: string;
  qa: QaItem[];
  techTitle: string;
  techItems: TechItem[];
  portalHref?: string;
  portalLabel?: string;
}

export const SITE = {
  domain: 'lynnhma.xyz',
  name: 'LynnH-Cube',
  tagline: '写点代码、做点小东西，顺便记记日常与踩坑。',
  copyright: '© 2026 LynnH-Cube',
};

export const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/LynnHMa' },
  { label: 'Bilibili', href: 'https://space.bilibili.com/405288318' },
];

export const TECH_ITEMS: TechItem[] = [
  { name: 'C#', tone: 'blue', note: '写 Unity 脚本和桌面端小工具用得最多。' },
  { name: 'Unity', tone: 'blue', note: '做过对话编辑工具和半成品 2.5D 小游戏。' },
  { name: 'Java', tone: 'blue', note: '以前折腾 Minecraft 服务端插件和模组时常用。' },
  { name: 'TypeScript', tone: 'blue', note: '写网页、脚本和轻量服务端接口时用。' },
  { name: 'Node.js', tone: 'blue', note: '搭本地小服务和跑自动化脚本图个省事。' },
  { name: 'Python', tone: 'neutral', note: '写数据整理脚本或一次性小工具。' },
  { name: 'MySQL / Redis', tone: 'neutral', note: '联机服状态同步和简单缓存用过不少。' },
  { name: 'Docker', tone: 'neutral', note: '把小服务塞进容器里省得环境互相打架。' },
  { name: 'Linux / Nginx', tone: 'neutral', note: '配置轻量云服务器和反向代理常用。' },
  { name: 'FFmpeg', tone: 'neutral', note: '批量处理音视频抽帧和裁切离不开它。' },
  { name: 'ESP32', tone: 'red', note: '最近刚开始看教程和仿真器，还在入门阶段。' },
  { name: '电路基础', tone: 'red', note: '边查资料边在模拟器里瞎搭元件玩。' },
];

export const PERSONA_PROFILES: Record<IdentityId, PersonaProfile> = {
  LynnHMa: {
    id: 'LynnHMa',
    tagline: '写点代码、做点小东西，顺便记记日常与踩坑。',
    badges: [
      { text: '普通本科生', tone: 'blue' },
      { text: 'Noob Game Designer', tone: 'red' },
      { text: '<^x-^>w', tone: 'neutral' },
    ],
    codeTitle: 'runtime.cs',
    codeLines: [
      'throw new EggAllergyException();',
      'throw new LactoseIntoleranceException();',
      '// 平时做些自己用得上的小玩意',
    ],
    bio: [
      '在上海读本科的普通学生，本专业和计算机没什么关系，平时凭兴趣折腾写代码、剪视频和做一些自己用得上的小工具。',
      '之前的 Minecraft 服务器停服修整后，这个域名空了下来，就整理成个人主页和博客，顺便把不同身份折腾过的东西分文件夹收进 EXPERIMENTS。',
    ],
    qaTitle: '关于这边',
    qa: [
      {
        q: '这个站主要放什么？',
        a: '就是一个普通个人主页加静态博客，记录平时写脚本、折腾环境和做半成品游戏时留下的笔记。',
      },
      {
        q: '本专业是计算机吗？',
        a: '不是，纯靠兴趣边查资料边学着写，所以工具链大都选上手直接、不折腾自己的方案。',
      },
      {
        q: '之前的 Minecraft 服务器呢？',
        a: 'FreeCore 已经关服修整了，旧物和村民皮肤相关的整活都挪到了专属分页里。',
      },
    ],
    techTitle: '常用工具与语言',
    techItems: TECH_ITEMS,
  },

  LynnH: {
    id: 'LynnH',
    tagline: '少写样板代码，能用十行解决就别绕远路。',
    badges: [
      { text: '[ DEV ]', tone: 'blue' },
      { text: 'KISS / SSOT', tone: 'neutral' },
      { text: 'Tooling', tone: 'red' },
    ],
    codeTitle: 'principles.ts',
    codeLines: [
      "const status = ['working', 'paused', 'archived'] as const;",
      '// 单一数据源，不搞脆弱的双向同步',
      'keepItSimple(target);',
    ],
    bio: [
      '把日常写工具、脚本和服务端配置时用的工程缩写习惯单拎出来，专门用来挂 CoreNyan、ISHIT 和 NovaLine 这类代码向小东西。',
      '写东西比较看重本地可跑、结构直接、不堆重框架——自己维护得动才最重要。',
    ],
    qaTitle: '常用原则 Q&A',
    qa: [
      {
        q: '为什么把项目全放进 EXPERIMENTS？',
        a: '大多是为解决某个具体痛点随手写的实验品，没有做成商业产品的打算，叫实验更诚实。',
      },
      {
        q: '写网页或桌面工具偏好什么？',
        a: '原生 TypeScript / Node.js / C# 居多，尽量控制依赖体积，避免几年后打开再也编译不动。',
      },
      {
        q: 'ISHIT 为什么改成本地运行？',
        a: '踩过云端 IP 风控的坑之后彻底老实了，本机跑完事，干净省心。',
      },
    ],
    techTitle: '工程向栈',
    techItems: TECH_ITEMS.slice(0, 10),
  },

  NurlMe: {
    id: 'NurlMe',
    tagline: '曾经在 B 站做皇室战争魔改与 PVZ 改版的过去式身份（2021–2025）。',
    badges: [
      { text: '2021–2025', tone: 'blue' },
      { text: '已归档 UP 主', tone: 'red' },
      { text: '实验终止', tone: 'neutral' },
    ],
    codeTitle: 'archive.json',
    codeLines: [
      '{ "id": "NurlMe", "era": "2021-2025",',
      '  "works": ["MRDM", "国王的花园 v1.05"],',
      '  "active": false }',
    ],
    bio: [
      '高中和刚进大学那段时间用得最多的网名，在 B 站发过皇室战争 CSV 魔改视频、PVZ 改版《国王的花园》以及早年用 HTML5 UP 套的旧主页。',
      '现在这个“实验”已经停更封存了——把所有旧版事迹、百宝书图表和更新日志都按当年原样收在 /nurlme 里。',
    ],
    qaTitle: '旧档说明 Q&A',
    qa: [
      {
        q: '《国王的花园》还会继续更新吗？',
        a: '不会了，最后一次补丁停在 2025-01-26 的 v1.05，网盘原档还留在 /nurlme 归档页。',
      },
      {
        q: '为什么说这是个失败的实验？',
        a: '当时基础很薄弱，不少魔改视频和服务器得靠他人资源兜底，慢慢就意识到还是得先踏实学技术。',
      },
      {
        q: '旧站源码和提交记录还在吗？',
        a: '已经原汁原味复原进 /nurlme 了，连 2024 年写的五段“黑历史事迹”和最后删除的牢骚都有记录。',
      },
    ],
    techTitle: '当时捣鼓过的东西',
    techItems: [
      { name: 'CSV 配置魔改', tone: 'blue', note: '高中搞 MRDM 皇室战争魔改视频全靠改包里的数据表。' },
      { name: 'PVZ 改版制作', tone: 'blue', note: '从 Beta 到 v1.05，一路修卡牌飞屏和僵尸掉卡问题。' },
      { name: 'HTML5 UP', tone: 'neutral', note: '2024 年套 Dimension 模板搭了 dohuynmma.github.io。' },
      { name: '视频剪辑', tone: 'red', note: '在 B 站陆续发过几十期魔改演示与整活视频。' },
    ],
    portalHref: '/nurlme',
    portalLabel: 'NurlMe 旧站',
  },

  CunMin18: {
    id: 'CunMin18',
    tagline: '披着绿袍村民皮肤在方块世界里整活和开服的 Minecraft 身份。',
    badges: [
      { text: 'LVL 18', tone: 'blue' },
      { text: '绿袍村民', tone: 'neutral' },
      { text: 'MC 玩家', tone: 'red' },
    ],
    codeTitle: 'villager.mcfunction',
    codeLines: [
      '/summon villager ~ ~ ~ {',
      '  CustomName: \'"CunMin18"\',',
      '  VillagerData: {profession:"nitwit", level:18}}',
    ],
    bio: [
      '从以前多玩盒子混服一路延续下来的 Minecraft 玩家身份，顶着一个戴眼镜的傻子绿袍村民皮肤录过 VillagerMind、红石整活和一些小剧场。',
      '后来和朋友折腾过 FreeCore Java/基岩互通服，现在服务器关服修整，相关存档和交易栏搬去了 /cunmin18。',
    ],
    qaTitle: '村民留言板 Q&A',
    qa: [
      {
        q: '为什么选绿袍傻子村民？',
        a: '一眼辨识度高，还自带“不干正事只负责整活”的气质，和拍过的 AI 村民视频挺搭。',
      },
      {
        q: 'FreeCore 互通服还能连吗？',
        a: '暂时关服修整了，但折腾 Geyser、Floodgate、Redis 状态同步那段时间攒了不少实战笔记。',
      },
      {
        q: '/cunmin18 里有什么？',
        a: '改成了和 /nurlme 一样的中心传送布局，套了原版灰盒和深紫 Tooltip，点开能看交易项目和快捷栏。',
      },
    ],
    techTitle: '方块世界装备',
    techItems: [
      { name: 'Paper / Velocity', tone: 'blue', note: 'FreeCore 服务端核心与跨服代理。' },
      { name: 'Geyser / Floodgate', tone: 'blue', note: '让 Java 与基岩版玩家进了同一个世界。' },
      { name: 'VillagerMind', tone: 'neutral', note: '把大模型对话和简单建造塞进村民行为里的小实验。' },
      { name: '命令方块 / 数据包', tone: 'red', note: '早期地图演出全靠一串链式脉冲硬凑。' },
    ],
    portalHref: '/cunmin18',
    portalLabel: 'CunMin18 官网',
  },
};
