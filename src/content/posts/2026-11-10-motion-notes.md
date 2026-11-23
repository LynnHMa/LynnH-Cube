---
title: 写网页动效时顺手记下的几个小习惯
date: 2026-11-10
category: 折腾
tags: [动效, 笔记]
summary: 前阵子给聊天界面加动画时攒下来的几个小技巧，这次做个人主页也顺手搬过来用了。
---

做自己玩的网页时，我很喜欢加一点微交互——比如鼠标划过行时底色顺滑跟过来、切换分类时下划线滑过去。但如果动画写乱了，点快两下就会闪烁或者卡在半路。

之前折腾另一套网页界面时，被这些问题折磨过几轮，后来慢慢定下了几个自己用着比较顺手的小习惯。

## 1. 优先用可打断的 Web Animations API

单纯用 CSS class 切动画，在用户快速连点切换视图时很容易抽搐。用原生的 `element.animate()` 配合一个简单的版本号检查，每次新动画启动前把旧动画 cancel 掉，手感稳很多：

```ts
const states = new WeakMap<Element, { version: number; anim?: Animation }>();

export function playSpring(el: HTMLElement, keyframes: Keyframe[], duration = 260) {
  const prev = states.get(el);
  prev?.anim?.cancel();
  const version = (prev?.version ?? 0) + 1;
  const anim = el.animate(keyframes, {
    duration,
    easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)',
    fill: 'both',
  });
  states.set(el, { version, anim });
  return anim;
}
```

## 2. 尽量只动 `transform` 和 `opacity`

早期不懂事的时候经常直接过渡 `height` 或者 `margin`，笔记本风扇一响页面就开始掉帧。后来基本只碰合成层能吃满加速的那几个属性：`transform`、`opacity` 和少量的 `clip-path`。

## 3. 尽量别在后台空转循环

切后台或者关掉动效开关时停掉不必要的计时和帧回调，笔记本续航和风扇声音都会安静很多。
