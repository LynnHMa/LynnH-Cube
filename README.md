# LynnH-Cube

普通人的个人网站（`lynnhma.xyz`），纯静态构建，无外部后端依赖。

## 站点路由

- 主页：`/me`（点击名字或头像切换 `LynnHMa` / `LynnH` / `NurlMe` / `CunMin18`）
- 实验归档：`/me/experiments`（`NurlMe` 需第 5 次解锁，`CunMin18` 需第 18 次解锁，状态保存在 Cookie）
- 博客手账：`/me/blog/` 与 `/me/blog/<slug>`
- 旧站归档：`/nurlme`
- Minecraft 官网：`/cunmin18`

## 内容管理（纯 Markdown 驱动）

- **添加 / 编辑实验日志**：在 `src/content/experiments/` 下新建或修改 `.md` 文件，通过 frontmatter 的 `folder`（`LynnH` / `NurlMe` / `CunMin18`）与 `order` 控制分类和显示顺序。
- **添加 / 编辑博客文章**：在 `src/content/posts/` 下新建或修改 `.md` 文件，按 `date` 自动倒序排列。

## 技术栈

- Vite 6 + TypeScript 5
- `marked` + `highlight.js` + `DOMPurify`（本地 Markdown 静态解析）
- 原生 Web Animations API（WAAPI）与 Canvas 2D 动效

## 本地开发与构建

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## GitHub Pages 自动部署

仓库已内置 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)：每次推送到 `main` 分支（或手动触发 `workflow_dispatch`）会自动执行类型检查、静态打包并部署至 **GitHub Pages**。

- 默认自动适配项目子路径（`https://lynnhma.github.io/LynnH-Cube/me`）。
- 绑定自定义域名（在仓库 `Settings -> Pages -> Custom domain` 填入 `lynnhma.xyz`）后重新触发一次 Action，即可自动切换为根路径（`https://lynnhma.xyz/me`）。
