import type { IdentityId } from '../motion/identity';

export type IdentityFolderId = 'LynnH' | 'NurlMe' | 'CunMin18';

export interface TechItem {
  name: string;
  tone: 'blue' | 'neutral' | 'red';
  note: string | string[];
  group?: string;
  task?: string;
}

export interface QaItem {
  q: string;
  a: string | string[];
}

export interface SocialLink {
  label: string;
  href: string;
  icon?: 'github' | 'bilibili' | 'link';
}

export interface PersonaProfile {
  id: IdentityId;
  tagline: string;
  badges: Array<{ text: string; tone: 'blue' | 'red' | 'neutral' }>;
  codeTitle: string;
  codeLines: string[];
  bio: string[];
  socialLinks: SocialLink[];
  qaTitle: string;
  qa: QaItem[];
  techTitle: string;
  techItems: TechItem[];
  inventoryTitle?: string;
  inventoryItems?: TechItem[];
  portalHref?: string;
  portalLabel?: string;
}

export const SITE = {
  domain: 'lynnhma.xyz',
  name: 'LynnH-Cube',
  tagline: '一名普通的大学生',
  copyright: '© 2026 LynnH',
};

export const TECH_ITEMS: TechItem[] = [
  {
    name: '编程',
    tone: 'red',
    note: [
      '学这玩意最初只是觉得能做出自己的小东西“很酷”，有一种成为“创世神”的快感。说到底我还是缺乏成为“创世神”的**天赋**……因为我现在还做不到随心所欲手搓一切，写个小项目一半卡壳照样得翻文档问 AI。',
      '---',
      '||- [小学] 我在文字游戏平台（3387、闪艺）拿可视化工具做出带简单 `if 判断`、数值变量的小作品，第一次摸到“判断”和“变量”的概念。@50||',
      '||- [初一] 我玩 **Scratch** 用积木逻辑做小游戏，当时甚至觉得自己老无敌了，其实才刚摸到门边。@50||',
      '- [初三] 因为想要在我玩过的MC服务器放置挂机BOT，我拿着别人的 `js` 脚本复制粘贴组装，当了阵子“脚本小子”；一到自己造轮子，手和脑子瞬间停摆。',
      '- [高三寒假] 我终于拿到属于自己的笔记本电脑，时间也比较充裕，果断跑去 B 站啃黑马程序员的 **Java** 入门教学，第一次见到程序真正的面貌。',
      '- [现在] 主用 `Java` 和 `C#`（Unity 用得最多）——没系统学过 `C#`，不过学过 Java（==中途跳车了 owo==）之后自然就通了。',
      '||你或许想问：为什么我不早一点开始？问就是家庭电脑系统太老了）||'
    ],
  },
  {
    name: '剪辑',
    tone: 'red',
    note: [
      '真说不清我为什么会一路磕磕绊绊去学剪辑……明明不是很擅长表达自己，却偏偏想运营一个属于自己的账号，二者实在矛盾。',
      '---',
      '||- [初三] 我看别人做手游视频挺好玩，顺手模仿着做，大概运气好吧，账号还真攒了点热度。@20||',
      '||- [高一] 我因为账号有点播放，被同学误以为“我很会剪视频”。学校人少，运动会老师抓不到人手，我就被推去顶包了——用着老师那台满屏弹窗的卡顿破电脑，看样子那位老师和P2P下载器上过床）、从没碰过的 `Pr`、加上老师拍的包浆素材和我 **0%** 的电脑剪辑经验，硬生生搓出一坨不敢直视的“巨史” QWQ（真想穿越回去给自己一巴掌）。@20||',
      '- [高二–高三] 我经济条件上来了、终于买了自己的游戏本，这时我才算真正学起来；结果新毛病又来了——不知道到底该剪什么，刚学的操作没几天就忘光，水平一直原地踏步。',
      '- [大一暑假] 我因为一些原因，我放弃了第一个 B 站号，重开了第二个号；想着新号搭配点“高难剪辑”，于是硬着头皮再次打开了 **AE**。',
      '---',
      '慢慢发现自己好像没剪辑天赋，每次拉出来的成品和脑子里的画面完全是两码事……回头想，我想学这玩意到底是“流量中毒”了，还是单纯想“证明自己”？如果是后者，==那这一局算我失败了==。',
    ],
  },
  {
    name: '美化',
    tone: 'blue',
    note: [
      '“美化”这事涵盖得很杂——既算现在用电脑搭的界面排版，也算上小学本子上的“乱涂、乱画、认真画”。',
      '||- [小学] 我特别喜欢画抽象“火柴人”小人书，还兴冲冲拿给周围人看。注意，真的是字面意义的“抽象”——因为我没有美术天赋，也就只能画些丑陋图案了，“抽象”一词无非替我垃圾至极的美术天赋打个掩护罢了。@80||',
      '- [现实] 我对“美”的直觉一直很匮乏，我不是很想去打磨这个技能点；可偏偏**我走的路**怎么也绕不开这项能力。',
      '---',
      '[下一步] 我还是试着啃下来吧，倒不是现在——我大三才买了个板子，往后可以闲时用它画点小玩意，就当消遣了lol。',
    ],
  },
  {
    name: '编曲',
    tone: 'blue',
    note: [
      '说不羡慕是假的——高中同学能自己写歌发冈易云，还能坦坦荡荡唱给台下的老师和同学听……',
      '||- [心结] **我现实极度讨厌别人知道我的个性与正在偷学的事**，所以，没有什么特殊需要的话，我不会把兴趣摆到明面上。我更喜欢前往没人的地方捣鼓自己的事。直到买耳机以前，我从不在家里听歌，我不希望亲人摸清我的听歌品味。@100||',
      '||- [小学] 我其实当年也曾被音乐老师选进人数寥寥的男生合唱团，还去大剧院登过台——大概当时童声音色还算凑合？@100||',
      '||- [退缩] 可最后我还是自己逃了：一来想早点放学，二是觉得我自己唱歌也就一般。现在回头看属实可惜，长期躲着不碰的结果，就是我对该方面的了解大概还低于普通人平均线。@100||',
      '---',
      '[以后] 也说不清为什么又突然想试试编曲，估计只是听了别人编出的曲子，觉得很Cool，想要跟风。先不管理由了……==等后面闲下来，拿来消遣也无坏处==。',
    ],
  },
  {
    name: '单片机',
    tone: 'blue',
    note: [
      '刷到网上的随手捣鼓新奇小机关的“发明家”，心里还是挺羡慕的。',
      '||- [现状] 再回头看自己：修东西只会拿胶带一通瞎粘，还经常粘不牢——这动手能力简直惨不忍睹。@30||',
      '- [打算] 想尝尝这玩意，决定先从 `ESP32` 入手搭个简单的 **“桌宠”**；这两天先下水试试，==大概率也是以失败告终，毕竟我没从自己身上发掘出半点特长==。',
    ],
  },
];

export const LYNNH_TECH_STACK: TechItem[] = [
  {
    name: 'VS Code',
    tone: 'red',
    group: 'PROGRAMMING',
    task: '主力编辑器',
    note: '说白了这玩意没有`Jetbrains`全家桶好用，但我有工具洁癖，懒得在电脑里塞一堆 IDE。\n 因为我喜欢`Vibe(Wish) Coding`，所以干脆直接**“微软大战代码”**了。',
  },
  {
    name: 'Unity',
    tone: 'red',
    group: 'GAME DEV',
    task: '游戏引擎',
    note: '目前做游戏的首选引擎——虽然说不上多喜欢 `Unity`，但我的第一款游戏确实就是拿它硬搓出来的。',
  },
  {
    name: 'Blender',
    tone: 'neutral',
    group: 'GAME DEV',
    task: '常规建模',
    note: '做 3D 游戏时用来自己手搓模型（当然现在很多时候也直接交给 AI 垫底了）。',
  },
  {
    name: 'Blockbench',
    tone: 'neutral',
    group: 'GAME DEV',
    task: 'MC 建模',
    note: '捏方块像素风模型的首选：上限不如 `Blender` 高，但胜在上手贼快、不折腾。',
  },
  {
    name: '剪映 / Pr',
    tone: 'red',
    group: 'MEDIA',
    task: '基础剪辑',
    note: [
      '我在 B 站发过的视频 **90% 以上**都是靠它们剪出来的。',
      '- [剪映] 吃相确实难看（VIP 门槛越堆越多），但自带素材库毫无疑问还是 **T0**；刚入坑、不硬追上限的新人直接用它最省心。',
      '- [Pr] 手头本来就屯着素材、想拉高上限的可以换 `Premiere Pro`，就是上手门槛高一截。',
      '- [避坑] 至于**必剪**——手机端还凑合，桌面端优化真有点一言难尽。',
    ],
  },
  {
    name: 'After Effects',
    tone: 'red',
    group: 'MEDIA',
    task: '进阶动效',
    note: [
      '上手难度堪比**开飞机**（虽然我也没开过），用了这么久依然停留在“现查现用”阶段。',
      '- [上限极高] `2D / 3D` 动效质感不是普通剪辑软件能比的，还能写脚本做自己的模板（现在配 AI 写表达式更省事），B 站那些丝滑动画八成出自它——==强烈建议电脑里常备一个 AE==。',
      '- [硬件痛点] 唯一硬伤就是死吃内存，我这 **16GB** 内存跑起来都已经有点喘了。',
    ],
  },
  {
    name: 'OBS Studio',
    tone: 'neutral',
    group: 'MEDIA',
    task: '录屏',
    note: '无需多言，电脑端录屏直接无脑 `OBS Studio`。',
  },
  {
    name: 'Photoshop',
    tone: 'neutral',
    group: 'MEDIA',
    task: '图片编辑',
    note: '这个更不用说了吧，初中信息课就教过的**老朋友**，作封面、抠贴图少不了它。',
  },
  {
    name: 'ComfyUI',
    tone: 'neutral',
    group: 'MEDIA',
    task: '工作流生图',
    note: '浅玩过一阵，本地搭节点工作流跑素材草稿和洗图——可惜我游戏本显卡太拉，等以后升级硬件再深入玩。',
  },
  {
    name: 'FL Studio',
    tone: 'neutral',
    group: 'MEDIA',
    task: '编曲',
    note: '水果，早期装过一次试试水，结果编出一首巨难听的曲子；既没系统学乐理又还原不出脑子里的旋律，暂时搁置了。',
  },
  {
    name: 'Audition',
    tone: 'neutral',
    group: 'MEDIA',
    task: '音频后期',
    note: '正经修音、降噪时才会请出来的专业户，平时简单裁切直接在剪映里解决了。',
  },
  {
    name: 'Termx / Termius',
    tone: 'red',
    group: 'LINUX',
    task: 'SSH 终端',
    note: [
      '我对`SSH`不熟悉，所以备了这样的软件。',
      '- `Termx`：**开源且承诺永久免费**，日常连接首选推荐；',
      '- `Termius`：界面顺手但付费限制多，免费版不够用的话建议直接换前者。',
    ],
  },
  {
    name: 'WinSCP',
    tone: 'neutral',
    group: 'LINUX',
    task: '文件管理',
    note: '管理 Linux 服务器文件巨顺手——急着改远程配置文件时直接拖拉打开，比现敲命令快得多。',
  },
  {
    name: 'CodeX',
    tone: 'red',
    group: 'HARNESS',
    task: 'GPT',
    note: [
      'ChatGPT 的“专武”——只要是跑 GPT 模型，我会毫不犹豫启动 `CodeX`。',
      '- [优点] 综合体验最稳，==提示词缓存命中率极高、接近 100%==，模型智力基本能保持“满血”发挥；',
      '- [缺点] 桌面版居然得从||傻逼|| **Microsoft Store** 下、令人头大；且切第三方模型得手改 `.codex/config.toml` 太麻烦，所以跑别的模型我还是使用小鲸鱼（DSH）。',
    ],
  },
  {
    name: 'DeepSeek Harness',
    tone: 'red',
    group: 'HARNESS',
    task: 'DeepSeek',
    note: [
      '把 `Harness` 概念真正铺进身边同学圈子的工具（获取门槛低、不用先折腾魔法就能上手），我反而还没用它接过原版小鲸鱼，倒常用它跑别的兼容模型。',
      '- [提醒] 目前还偏早期测试态，稳定性不如老牌客户端，折腾第三方插件前**务必留一个备用Harness**，防止把环境搞炸没法自己修。',
    ],
  },
  {
    name: 'Antigravity',
    tone: 'neutral',
    group: 'HARNESS',
    task: 'Gemini',
    note: [
      '对 `Google` 属实又爱又恨——`Gemini` 干活靠谱、说话又好听，可风控简直神经刀：动辄弹验证甚至封号，国区还得先洗干净 IP 与 DNS 漏点、折腾转区。',
      '我是特价 Pro 才选择下载的 `Antigravity`：本地走反代本来就有风控隐患，加上实际使用稳定性和 `DSH / CodeX` 比确实拉完了……',
    ],
  },
  {
    name: 'Claude Code',
    tone: 'neutral',
    group: 'HARNESS',
    task: 'Claude',
    note: [
      '算不上熟，只在硬切 Claude 干重活时才会打开的专武：',
      '- 以前为了连中转站特地装的（可惜中转模型经常被降智）；',
      '- 最大劝退点还是**贵**——中转站我都嫌肉疼，更别提随时可能被A÷封号的官方 PLAN 了。',
    ],
  },
];

export const LYNNHMA_INVENTORY: TechItem[] = [
  {
    name: 'MidasBrick',
    tone: 'red',
    group: 'DESKTOP',
    task: 'RTX 3050-4G 游戏本',
    note: [
      '现役主力电脑，外接屏幕常年焊死在桌上当固定主机。',
      '- [命名由来] 机身笨重，高二的时候在电脑城被坑了 **7000+** 买下这台 4G 显存游戏本——跟 Hypixel Skyblock 里暗拍天价溢价的 `Midas Sword` 一样性价比拉胯，干脆叫**迈达斯之砖**。',
      '- 等哪天我有钱了，打算换台更高端的主力机，让这台当备用机。',
    ],
  },
  {
    name: 'EarthCube',
    tone: 'blue',
    group: 'DESKTOP',
    task: 'HKC G27H2Max · 27"',
    note: '27 寸外接主显示屏，`MidasBrick` 的常驻输出窗口——这玩意比较大，就只能堆宿舍桌子上了。',
  },
  {
    name: 'FocalorsHeart',
    tone: 'blue',
    group: 'DESKTOP',
    task: 'Logitech G502 HERO',
    note: [
      '**芙卡洛斯之心**——贴了蓝白黑线漫画描边皮肤的“习武重鼠”。',
      '- [入手原因] 当时买这玩意纯粹是为了玩《原神》那维莱特（龙王）开转。',
    ],
  },
  {
    name: 'DiceOfTruth',
    tone: 'blue',
    group: 'DESKTOP',
    task: 'Colorful CN600 Pro(PCIE3.0)高速版 1TB',
    note: [
      '**真理之骰**——`MidasBrick` 的主力固态硬盘，存放系统和常用软件。',
      '2025年底`439`入手的，还好入手的早，当时固态硬盘没有这么贵。1TB够我存储很多资料了，主要用来备份电脑文件+||学习资料||。',
    ],
  },
  {
    name: 'ObsidianRose',
    tone: 'red',
    group: 'PORTABLE',
    task: 'Xiaomi Pad 9 Pro',
    note: '卖掉 CS2 的 `Lava Rose`（熔岩玫瑰）和 `Frost Rose`（寒霜玫瑰）钱买来的平板——熔岩遇水合成**黑曜石**，名字就是这么来的。上课远控宿舍的`MidasBrick`、看番打游戏，上课也可以不带纸和笔了（虽然我也没有）。',
  },
  {
    name: 'LividDagger',
    tone: 'red',
    group: 'PORTABLE',
    task: 'Redmi Turbo 3',
    note: '高考完换的主力手机。塑料感十足、便宜又极其轻便——就像 Hypixel Skyblock 里 Shadow Assassin 必备的 `Livid Dagger`（轻便、高攻速、背刺伤害翻倍）。',
  },
  {
    name: 'CropperDagger',
    tone: 'neutral',
    group: 'PORTABLE',
    task: 'Redmi K30',
      note: '现役备用机。从家人那捡漏的老包浆机，以前坏过一次花高价抢救回来备份数据，原本打算随时报废丢掉，结果被我拿来当主力机一直撑到高考完才换 `LividDagger`。外表的包浆+黄褐色的外壳，使其像一把久经沙场的铜制匕首，那就叫`CropperDagger`吧！',
  },
  {
    name: 'VitalRing',
    tone: 'blue',
    group: 'PORTABLE',
    task: '小米手环 9',
    note: '日常贴身挂件：早上把我从 7–8 小时深睡里震醒、消息提醒、出门抬手快捷付款，顺便全天盯着心率和睡眠健康。',
  },
  {
    name: 'SkyEcho',
    tone: 'red',
    group: 'AUDIO',
    task: 'OPPO Enco Free4',
    note: '现役主力无线耳机，原价 300 多叠券 **250 块** 拿下！续航和音质越级吊打高价耳机，==听歌仿佛身处高端电影院==。',
  },
  {
    name: 'CloudEcho',
    tone: 'blue',
    group: 'AUDIO',
    task: 'Disney CE-853',
    note: '家人送的无线老将——从高一一直用到现在，质量硬得离谱，只是如今年纪大了续航不太行。',
  },
  {
    name: 'RainbowLine',
    tone: 'neutral',
    group: 'AUDIO',
    task: '3.5mm 未知牌子 有线耳机',
    note: '家人送的神秘有线小白线，据说是苹果耳机，不过插头黑环+圆柱分线器，大概率是平替款。听歌比 `SkyEcho` 差远了，但插在 `EarthCube` 上打 CS2 听脚步 **0 延迟**，体验比无线猛得多。',
  },
  {
    name: 'FoolsGold',
    tone: 'neutral',
    group: 'AUDIO',
    task: 'NANK OE MIX',
    note: [
      '**愚人金**——以前尝试 `自媒体` 时接商单换来的（对方号称价值 500–600，一堆 同分区 UP 主也接了同款广 LOL）。',
      '- 轻便是唯一优点，塑料感重、音质一般，妥妥奸商货；用了不到一年耳机盒充电就坏了，直接废掉一只。',
    ],
  },
];

export const PERSONA_PROFILES: Record<IdentityId, PersonaProfile> = {
  LynnHMa: {
    id: 'LynnHMa',
    tagline: '新的一天开始了，依旧不想吃饭。',
    badges: [
      { text: '“坏学生”', tone: 'blue' },
      { text: 'Bad Student', tone: 'red' },
      { text: '<^x-^>w', tone: 'neutral' },
    ],
    codeTitle: 'runtime.cs',
    codeLines: [
      'throw new EggAllergyException();',
      'throw new LactoseIntoleranceException();',
    ],
    bio: [
      '||普通大学生，在上海某不知名双非就读 **化妆品技术与工程** 专业。@10||',
      '我不是天赋选手，因此没有特长，也没有爱好。'
    ],
    socialLinks: [
      { label: 'GitHub', href: 'https://github.com/LynnHMa', icon: 'github' },
      { label: 'Bilibili', href: 'https://space.bilibili.com/unknown', icon: 'bilibili' },
    ],
    qaTitle: 'Q&A',
    qa: [
      {
        q: '我的过去？',
        a: '||我生于**云南**的一个靠湖的锡矿小城，从小在昆明长大。原生家庭很普通，不耽误我感受到万亿分的慈爱。\n 我很想改变现状，却又无能为力（不少人都这样吧），很讽刺不是吗）\n 我的童年不算遗憾，但是比较无聊，这里就不展开了。@30||',
      },
      {
        q: '我的现在？',
        a: '## 我玩什么游戏？ \n 我玩的游戏真不算多，目前主玩CS2**电人**、MC、明日方舟。这些游戏/玩法给了我“精神上的富足”，所以我才会“持续介入”。\n 其实许多二游我都有尝试过，但由于有些电阳，没过多久就淡游或弃坑了。 \n ## 我的健康状况？ \n 我对蛋类奶类有些过敏，这使我的躯体有些弱（170cm / 45-50 kg）。\n 我很想改变现状，但这也是没有办法的事。\n 另外，我没有喜欢的食物和饮品，总是忘记进食，好在我经常能睡够7-8小时。\n （想请我吃饭的还是免了吧！ awa）',
      },
      {
        q: '我的明天？',
        a: '老实说，我不想画饼。\n 我也不知道明天会发生什么，拒绝做无效的规划——走一步看一步吧！',
      },
    ],
    techTitle: 'ATTEMPT',
    techItems: TECH_ITEMS,
    inventoryTitle: 'INVENTORY',
    inventoryItems: LYNNHMA_INVENTORY,
  },

  LynnH: {
    id: 'LynnH',
    tagline: ' UP BUT DOWN. ',
    badges: [
      { text: '[ 绿色青年 ]', tone: 'blue' },
      { text: '[ ??? ]', tone: 'neutral' },
      { text: '[ ??? ]', tone: 'red' },
    ],
    codeTitle: 'NewExperiment.java',
    codeLines: [
      "init();",
      '// end();',
      "end();"
    ],
    bio: [
      ' > 我们是不是在哪见过？',
    ],
    socialLinks: [
      { label: 'GitHub', href: 'https://github.com/LynnHMa', icon: 'github' },
      { label: 'Bilibili', href: 'https://space.bilibili.com/unknown', icon: 'bilibili' },
    ],
    qaTitle: 'ABOUT',
    qa: [
      {
        q: '关于我',
        a: '我也不知道我是谁，毕竟互联网的身份是可以随意拟造的。\n 如果要问的话，“我”是`LynnH_Ma`，真实身份是一名普通网友，也是一位敢于尝试的失败者（LOSER）。\n 至于更多细节，这里就先不赘述了 :D',
      },
      {
        q: '“我”的爱好',
        a: '我喜欢类比，我喜欢在互联网上做一些实验（`EXPERIMENTS`、`WORTHFUL THINGS I THOUGHT`）。\n 任何事物、任何过程都可以比做是一场实验，有得总有失，我希望能在实验中获得有价值的事物。',
      },
      {
        q: '这个网站是干嘛的？',
        a: '这是我的个人网站，也算兴趣使然吧，偶尔我会分享一些无聊的文章。如果文章对你有用，那就更好了。',
      },
    ],
    techTitle: '技术栈',
    techItems: LYNNH_TECH_STACK,
  },

  NurlMe: {
    id: 'NurlMe',
    tagline: '我是糯米，知名游戏 UP主。',
    badges: [
      { text: '2021–2025', tone: 'blue' },
      { text: '知名UP主', tone: 'blue' },
      { text: '#实验失败品', tone: 'red' },
    ],
    codeTitle: 'NurlMe.cs',
    codeLines: [
      'public class NurlMe : Youtuber',
      '    {',
      '        private const string OLD_NAME = "Dohuynm_Ma";',
      '        private const string LAST_NAME = "NurlMe";',
      '        public string Name{get; private set;}',
      '        public void Idle()',
      '        {',
      '            // Early 2021',
      '            var mrdm = new SubExperiment("MrDm");',
      '',
      '            // Middle 2024',
      '            mrdm.Stop("1. Inspiration dried up. \\n 2. In dangerous*");',
      '            var gardonOfKing = new SubExperiment("GOK");',
      '',
      '            // Middle 2025',
      '            gardonOfKing.Stop("Lone.");',
      '            var pvzMath = new SubExperiment("PVZ-Math");',
      '            var avengerKing = new SubExperiment("AvengerKing");',
      '            avengerKing.Stop("Business cooperation only.");',
      '',
      '            // 2025-8',
      '            pvzMath.Stop("All failed.");',
      '            Stop();',
      '        }',
      '        public class SubExperiment',
      '        {',
      '            public string Name{get; private set;}',
      '            public string IsActive{get; private set;} = true;',
      '            public string StopReason{get; private set;}',
      '',
      '            public SubExperiment(string name)',
      '            {',
      '                Name = name;',
      '                IsActive = true;',
      '            }',
      '            public SubExperiment(string name,bool isActive) : base(name)',
      '            {',
      '                IsActive = isActive;',
      '            }',
      '',
      '            public void Stop(string reason)',
      '            {',
      '                StopReason = reason;',
      '                IsActive = false;',
      '            }',
      '        }',
      '    }',
    ],
    bio: [
      '我是一名皇室战争玩家，喜欢做CR整活视频。',
      '我是一名Minecraft玩家，时不时会在SweetRice的整活！',
      '我是一名PVZ玩家，同时是一名游戏开发者，你永远猜不到我的下一款游戏是什么。'
    ],
    qaTitle: '旧档说明 Q&A',
    qa: [
      {
        q: '为什么不更 [皇室战争] 了？',
        a: [
          '## 先解释一下：什么是“魔改”？',
          '说白了，就是用 **MT 管理器**把《皇室战争》的安装包拆开（`.apk` 本质上就是个 `.zip`），拿表格软件改里面控制卡牌与兵种属性的 `.csv` 配置文件——游戏绝大多数核心参数都写死在表里，你想要什么离谱效果，几乎都能直接动手改。',
          '我当时干的就是这事。挑的底包是国外私服 `masterroyale（MR）`：几乎把整张兵种表翻新魔改了一遍，换掉图标和包名，打包丢给粉丝试玩，对外叫 **“MrDm（INCLUDED ZERO）”改版**。',
          '更好笑的是，这私服后端居然漏洞百出——它判定对局胜负的标志竟然是：**“任意一方客户端先触发游戏结束”**。',
          '这就很离谱了：如果玩家 A 拿的是 MR 原版包，玩家 B 拿的是魔改 `MrDm`，两人一撞车，B 放完 `跌打酒 + 糯米汁 + 孤儿` 直接开局秒拆对面国王塔；轮到 A 这边，牌都还没捂热，屏幕直接跳结算画面。',
          '结果大批 MR **正常**玩家都被 `MrDm` “毒打”了一遍，更别提改版还给人家服务器涌去一堆人流——MR 服务器很快就吃不消了，三天两头被挤炸。（换做你是服主，肯定也得顺着日志查凶手，恨不得把凶手骨灰扬了LOL）',
          '没过多久 MR 官方开始封堵反制，一度把 `.csv` 锁死了；架不住身边大佬多，小伙伴总能掏出各种绕过门道，官方补丁几乎次次白给。期间也有 BS 区过来的、自称“逆向工程师”的懂哥在评论区阴阳：*“只会改别人服务器，一点水平都没有”* 之类的。',
          '## 原因其实很直白：',
          '说到底，服务器是**别人家**的。我往外发这种降维打击的魔改包，本质上就跟在别人的盘子里发外挂没两样，服主自然反对；我也真不想一直当这个“拆台恶人”，甚至一度动过念头干脆自己架个皇室战争私服算了。',
          '但冷静一算，这玩意终究踩在**灰产**线上，搞下去准没好果子吃；加上我早不玩这游戏了、脑洞和灵感也快见底，实在不必死磕在《皇室战争》一条路上——',
        ],
      },
      {
        q: '为什么不更 [我的世界] 了？',
        a: [
          '## 先说说，我在 MC 分区主要折腾什么？',
          '其实早在 2022 年中旬，我就和搭档（后来我高考坐牢期间帮着代管账号的朋友）试探过 MC 分区。那会儿他刚考完高考闲着没事，我还在高一坐牢、做视频又正好卡进瓶颈期，干脆把号借给他飞一把。',
          '约定也很简单：他可以“顶着我身份”随便直播和发片，想干嘛都行——结果他直接转头去了 MC 区，开了个租赁服在 B 站发了条“三连加开服时长”之类的骗赞视频，硬是滚出了**十几万播放和一大堆硬币**。卧槽！在 CR 区我哪见过这么多硬币？我们当场拍板：==以后**值得**转战 MC 区！== 毕竟百万播放满天飞，涨粉肯定比CR快吧！',
          '可惜我实在不喜欢冈易代理的手机版，自己平时又主玩电脑国际的 **Java 版**，一时半会儿没想明白 MC 该拍什么，只好先按兵不动继续做 CR。',
          '真正的转机没隔多久：另一个朋友（CHEESE）拉到了赞助商，打算开个正儿八经的 **JAVA 版服务器**！！我立马主动贴上去合作，包下“宣传”和“招新”的活儿——当时手里攥着约 `5.5 万` CR 粉丝（里面本来就混着不少双修玩家），又正好刷到知名 MC 服主“Mr牛奶”的切片，索性照着他的风格做起服主整蛊玩家的视频来带新。好在粉丝粘性还算顶，服务器刚开那阵挺红火：日活能稳在 **20–30 人**，大伙儿上线拍合照甚至能逼近40-50人。',
          '同年年底赶上网课期间，我还顺手抓了一波“**观众关注/送礼刷障碍物阻止 AI 自动通关 MC**”的互动直播风口，单日涨粉破千，一路把`NurlMe`这个号抬上了 **10万粉**。那会儿真以为自己要在 MC 分区起飞了。',
          '## 可惜，盛极必衰来得特别快：',
          '互动直播带来的全是“凑热闹的路人”，而我原本那批**皇室战争老粉根本不买 MC 的账**；更尴尬的是，因为高中封校期间把号交给异地搭档代播代发，IP、声线和直播风格一割裂，评论区老粉早就有“这号是不是卖了 / 被夺舍了”的怀疑。表面上是**11万**粉，平时真发个 MC 视频，播放往往就剩**两三千**，粘性已经碎得差不多了。',
          '与此同时，合作开服（`SweetRice`）摊子大了之后，服内管理开始冒出各种扯皮和烂事。我当时还在高中坐牢、每周也就周末能摸几小时电脑，没有什么实际的技术力，全靠一口“拍视频招新”的流量续命——宣传一停，人就散得差不多了。',
          '## 所以，最后彻底放弃了：',
          '仔细复盘，继续顶着一个受众彻底撕裂的十万粉空壳硬水 MC 切片，既没意思又耗神。索性趁着高考前干脆断更停摆，彻底放下了 `NurlMe` 这边的 MC 摊子；高考完再说——',
        ],
      },
      {
        q: '为什么我不更 [植物大战僵尸] 了？',
        a: [
          '## 被迫速成 Unity',
          '2024 年高考刚结束，我撞上 PVZ 二创大热，脑子一热用“假画面预告片”试了个水——把《皇室战争》玩法缝进《植物大战僵尸》做成 **`GOK（国王的花园）`**，结果居然真被 B 站工作人员联系推上了首页热门。为了赶在热度消退前交出真货，我硬是从7月底到8月初赶出了Beta版，联机版先暂时不说，起码能玩单机的就OK，从 Beta 一路补到了 `2025-01-26` 的 `v1.05`，十期视频累计滚出了约 **180 万播放**。',
          '## 心凉的事',
          '真正让我心凉的有两件事：一件是 **2025 年 5 月** 应某位分区编辑邀约赶制周年庆新版本v1.1（黑夜更新），忙活完直接被放了鸽子，流量全倾斜给几百万粉大 UP 不说，愿意试玩我新版本的粉丝也是少之又少,果断停更。 我还在贴吧发现官方活动拿“人机水贴”充宣传——里面用的**全网独家素材还是我单独私发给那位编辑的**，连我发给编辑的女巫僵尸白边他们都没抠干净 = =。',
          '《国王的花园》停更之后，我接着首发做了更偏独立整活的 `PVZ-Math（数学版）`：投币率不差、五期也攒了快五十万播放，这游戏我觉得玩法算创新，但是B站就是死活不推（只重点推了第一期），这样下去也没招。',
          '另一件彻底拍死更新念头的，是 **2025 年 8 月初** 粉丝群发《PVZ 数学版》新版试玩包的时候：我漏了一个**“所有人都没法开局”的致命 Bug**，发出去直到第二天正式发布，**粉丝群内居然只有1个人来反馈**——不是修好了，是根本已经没什么人下载试玩。',
        ],
      },
      {
        q: '为什么我 [不更新] 了？',
        a: [
          '## 彻底的失败。。。',
          '从 `CR（5.5w）` ➔ `MC 互动直播（10w+）` ➔ `PVZ（14w）`，这一个号前前后后经历过三次彻底跨圈的大换血。每一轮热点都在拉一群只看那一口乐子的新路人，而原本攒下的老粉又不买下一个分区的账——到头来十四万关注底下，真正点开新视频的往往就剩几千人，发一期不蹭热点的纯原创基本就是凉一期。',
          '其实我怀念的，一直是高中时候“周末改改 CSV / 随手整点怪活 -> 录屏上传”那种轻量、马上能收到正反馈的快乐；而现在要硬卷视频区，动辄得啃庞大的工程和逐帧动画，写了一堆脚本也早就提不起劲去熬夜肝完。后来就连旧站最后一次提交里写的那句牢骚（~~“如果 B 站流量能给够，我甚至可以一周一更（”~~），也被我在 `2025-02-25` 亲手删掉，正式给 `NurlMe` 敲下了 `Stop();`。'
        ],
      },
    ],
    techTitle: 'PROGRAMS',
    techItems: [
      {
        name: 'MRDM（INCLUDED ZERO）',
        tone: 'red',
        note: '魔改 `masterroyale` 安装包 `.csv` 得到的改版——本质上是“外挂本体”，老粉都懂无需赘述。',
      },
      {
        name: '国王的花园',
        tone: 'blue',
        note: '一款把《皇室战争》玩法硬缝进《植物大战僵尸》外壳里的同人游戏（`GOK`）。',
      },
      {
        name: 'PVZ数学版',
        tone: 'neutral',
        note: '纯原创素材与算术规则、顺手蹭了一把 PVZ 热度的独立小实验。',
      },
      {
        name: '复仇者国王',
        tone: 'blue',
        note: [
          '我的第一款 **3D 游戏**：操控《皇室战争》的老国王大杀四方。',
          '里面的国王模型全是我在 `Blender` 里纯手搓的——人生头一回学建模，国王长相有点呆呆的哈哈哈。',
        ],
      },
    ],
    portalHref: '/nurlme',
    portalLabel: 'NurlMe 旧站',
    socialLinks: [
      { label: 'GitHub', href: 'https://github.com/DohuynmMa', icon: 'github' },
      { label: 'Bilibili', href: 'https://space.bilibili.com/405288318', icon: 'bilibili' },
    ],
  },

  CunMin18: {
    id: 'CunMin18',
    tagline: '一名生活在Minecraft村庄的普通村民。',
    badges: [
      { text: '2025-?', tone: 'blue' },
      { text: '虚拟UP主', tone: 'neutral' },
      { text: 'Villager', tone: 'red' },
    ],
    codeTitle: 'CunMin18.java',
    codeLines: [
      'if (profession == Profession.???) {',
      '  this.rightEye.dim();',
      '  throw new FreeWillException("???");',
      '}',
    ],
    bio: [
      '一名生活在Minecraft村庄的普通村民，喜欢记录我与邻居的日常~'
    ],
    qaTitle: '留言板',
    qa: [
      {
        q: '为什么你的右眼颜色要暗一些？',
        a: '因为一些原因，拾八的右眼视力不是很好，所以颜色就发暗了 <D',
      },
      {
        q: '你最喜欢的食物是什么？',
        a: '拾八最喜欢的食物是小麦面包~',
      }
    ],
    techTitle: '能力',
    techItems: [
      { name: 'MOD', tone: 'red', note: '开发 `Mod` 直接改写自己所处世界的底层规则与数据。' },
      { name: 'VIDEO', tone: 'blue', note: '制作视频记录我与村民邻居们的日常生活~' },
      { name: 'COMMAND_BLOCK', tone: 'blue', note: '听说玩家们很喜欢靠这颗方块手搓大型演出？' },
      { name: 'MODELING', tone: 'neutral', note: '用 `Blockbench` 给所处世界的生物们一点点塑个形！' },
    ],
    portalHref: '/cunmin18',
    portalLabel: 'CunMin18 官网',
    socialLinks: [
      { label: 'GitHub', href: 'https://github.com/CunMin18', icon: 'github' },
      { label: 'Bilibili', href: 'https://space.bilibili.com/3546955261152215', icon: 'bilibili' },
    ],
  },
};
