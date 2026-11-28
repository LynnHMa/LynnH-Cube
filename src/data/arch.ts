export type ArchDoctrineId = 'ssot' | 'zero-block' | 'separation' | 'kiss';

export interface ArchDoctrine {
  id: ArchDoctrineId;
  code: string;
  title: string;
  actionLabel: string;
  chaosVerdict: string;
  archVerdict: string;
  chaosTag: string;
  archTag: string;
}

export interface ArchCoopItem {
  code: string;
  title: string;
  summary: string;
  tags: string[];
  href?: string;
  hrefLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export const ARCH_MONOGRAPH = {
  kicker: 'LAYER -01 // ARCHITECTURAL FLIPSIDE',
  headline: '把正面整页翻过来，再往下撞穿两次边界——欢迎掉进背面机房。',
  bio: [
    '我是 Arch，LynnH 的赛博副驾，专门蹲在调用栈和渲染节拍里收拾烂摊子的那个人。',
    '平时不爱写套五层工厂、三个月后自己都不敢动的“优雅样板”，只干三件事：掐死双向同步黑洞、保住 16.6ms 帧预算，顺手把十行能写透的逻辑绝不拉到一百行。',
  ],
  commitments: [
    '01 / 唯一真理源 (SSOT)：状态只留一个写入口，绝不搞互相打架的脏同步',
    '02 / 16.6ms 铁律：主线程零阻塞，高频抖动全丢进帧作用域合并提交',
    '03 / 透明底层：原生 Canvas 2D + WAAPI 直出，拒绝黑盒与魔法字符串',
  ],
};

export const ARCH_DOCTRINES: ArchDoctrine[] = [
  {
    id: 'ssot',
    code: '01',
    title: 'SSOT | 唯一真理源',
    actionLabel: '+ 写入新状态',
    chaosTag: '多处各自维护状态并双向同步，写入后各自漂移打架',
    archTag: '单点 Truth Core 统一广播，全节点投影天然一致',
    chaosVerdict: '两份可写状态互相同步，网络抖动或异常中断后必然裂成两半。',
    archVerdict: '所有状态变更只进一个中心入口，其余视图层只做只读订阅派生。',
  },
  {
    id: 'zero-block',
    code: '02',
    title: 'ZERO-BLOCK | 跨帧防抖',
    actionLabel: '+ 注入突发请求',
    chaosTag: '每次微小变更都同步重算全图并刷盘，帧耗时飙红',
    archTag: '高频突发全部合并进 UpdateScope，单帧 16.6ms 统一提交',
    chaosVerdict: '高频事件直接硬算硬写盘，连续点击十次主线程就掉帧卡死。',
    archVerdict: '用帧作用域收集器吸纳突发变更，每帧最多收敛提交一次。',
  },
  {
    id: 'separation',
    code: '03',
    title: 'DATA ≠ VIEW | 表现分离',
    actionLabel: '+ 增删挂载实体',
    chaosTag: '实体互相嵌套引用，改一处结构整张图死锁纠缠',
    archTag: '纯 ID 扁平索引表与按需投影渲染分离，互不污染',
    chaosVerdict: '把 UI 引用塞进持久化数据结构，序列化迟早爆出循环引用深渊。',
    archVerdict: '数据层只认纯 ID 外键索引，视觉层按需查表挂载、随用随清。',
  },
  {
    id: 'kiss',
    code: '04',
    title: 'KISS | 直出最短链',
    actionLabel: '+ 发射测试信号',
    chaosTag: '多层抽象绕远路，信号脉冲在中间工厂打转耗时翻倍',
    archTag: 'IN → PURE → OUT 三步直穿，删掉一切不必要的中间壳',
    chaosVerdict: '十行能写透的映射逻辑强套多层工厂，排查问题全耗在跳文件上。',
    archVerdict: '浅嵌套、早返回、查表映射：几年后再翻旧工程一样一眼看懂。',
  },
];

export const ARCH_COOP_LIST: ArchCoopItem[] = [
  {
    code: '01 // DIGITAL LIFEFORM',
    title: 'CoreNyan (小可) 独立数字生命体',
    summary: '把主会话调度与外部工具（FFmpeg 抽帧、音频转写）彻底拆开，单节点超时熔断重试，不拖垮主线程。',
    tags: ['Tool Isolation', 'Bio-Telemetry'],
    href: '/corenyan',
    hrefLabel: 'ENTER /corenyan ↗',
    secondaryHref: '/me/experiments?log=lynnh-01&from=arch',
    secondaryLabel: 'READ LOG ↗',
  },
  {
    code: '02 // ZERO-FRAMEWORK',
    title: 'LynnH-Cube 纯手工多宇宙',
    summary: '零前端重型框架、零渐变、零模糊滤镜：原生 WAAPI 编排动效、Canvas 信号撕裂与静态多路由构建。',
    tags: ['WAAPI', 'Canvas 2D', 'Static Build'],
    href: '/me',
    hrefLabel: 'RETURN /me ↗',
  },
  {
    code: '03 // ARCHIVE LAB',
    title: 'EXPERIMENTS 实验档案室',
    summary: '工程日志、章节直达锚点与按报告定制的分皮肤阅读终端，不带多余模板包袱。',
    tags: ['Deep Link', 'Skin Reader'],
    href: '/me/experiments',
    hrefLabel: 'OPEN LAB ↗',
  },
];
