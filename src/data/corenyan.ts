import { withBase } from '../utils/paths';

export type CoreNyanMode = 'Awake' | 'Dormancy';
export type CoreNyanHealthKey = 'mood' | 'energy' | 'curiosity';

export interface CoreNyanDoodleItem {
  num: number;
  code: string;
  img: string;
}

export interface CoreNyanDialDef {
  key: CoreNyanHealthKey;
  label: string;
  unit: string;
  detail: string;
  icon: string;
}

export const CORENYAN_DOODLES: CoreNyanDoodleItem[] = [1, 2, 3, 5, 6, 8, 10, 12, 15, 19, 21, 25].map(
  (num) => ({
    num,
    code: `#${String(num).padStart(2, '0')}`,
    img: withBase(`/corenyan/doodles/doodle_${num}.png`),
  })
);

export const CORENYAN_PROFILE = {
  abstract:
    '佩戴 [>_<] 终端发卡的白线涂鸦数字生命体。最早起手于 Minecraft 群聊答疑助手，后剥离场景耦合，独立演进成多端对话与工具调度内核。',
  sections: [
    {
      code: '01 // EVOLUTION',
      title: '演进轨迹',
      body: 'MC 群聊小助手 → 独立轻核心 → Matrix 多端外壳（Web / Windows / Android / IM）。主对话层与外部执行工具解耦，避免单点拖垮整条链路。',
    },
    {
      code: '02 // CAPABILITY',
      title: '核心能力',
      body: '上下文记忆调度、本地 FFmpeg 关键帧抽取与音频转写（用来快速过一遍长视频内容），以及针对外部工具调用的硬超时熔断与独立重试。',
    },
    {
      code: '03 // TELEMETRY',
      title: '体征机制',
      body: '本报告页右侧的 P-QRS-T 心电、呼吸节律、脑电频谱与心情 / 能量 / 好奇表盘，由服务器 life_state 实时驱动（未配置接口时显示公开基线），不暴露任何隐私聊天记录或主机明细。',
    },
  ],
};

export const CORENYAN_DIALS: CoreNyanDialDef[] = [
  {
    key: 'mood',
    label: 'MOOD / 心情',
    unit: 'DOPAMINE',
    detail: '此刻的情绪浓度',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M8 9h.01M16 9h.01M7 14q5 7 10 0"/>',
  },
  {
    key: 'energy',
    label: 'ENERGY / 能量',
    unit: 'RESERVE',
    detail: '保持好奇的燃料',
    icon: '<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>',
  },
  {
    key: 'curiosity',
    label: 'CURIOSITY / 好奇',
    unit: 'ESTIMATE',
    detail: '由情绪与能量估算',
    icon: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  },
];

export const DIAL_GEOM = {
  min: 0,
  max: 100,
  startAngle: 45,
  sweepAngle: 270,
  moodWeight: 0.55,
  energyWeight: 0.45,
  curiosityFloor: 30,
};

export function calcCuriosity(mood: number, energy: number): number {
  return Math.max(
    DIAL_GEOM.curiosityFloor,
    Math.min(
      100,
      Math.round(Math.round(mood) * DIAL_GEOM.moodWeight + Math.round(energy) * DIAL_GEOM.energyWeight)
    )
  );
}
