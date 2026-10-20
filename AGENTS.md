# Repository Guidelines

## 结构与技术栈
新能源场站数字孪生安全监测系统：React 18 + TypeScript + Vite 6，Ant Design 6 暗色主题 + Tailwind 3，三维场景用 three / react-three-fiber / drei，Redux Toolkit 管理状态，Supabase 为数据层，ECharts 图表。
`components/layout` 是页面骨架，`three/` 为场站-机房-机柜-设备模型，`modals/` 全局弹窗，`visualization/` 大屏，`ui/` 浮层。`services/api.ts` 封装全部表操作，`types/database.types.ts` 为类型来源。数据层级 stations → rooms → cabinets → devices → alarms，迁移在 `supabase/migrations/`，改表必须新增迁移。
场景刷新、定位、相机复位、打开历史通过 `appSlice` 的递增 trigger 字段传递，组件订阅计数，不要直接调用子组件。

## 命令
使用 pnpm：`pnpm dev`、`pnpm build`（先 `tsc -b`）、`pnpm check`（仅类型检查）、`pnpm lint`、`pnpm preview`。无测试脚本。

## 风格
别名 `@/*` → `src/`。`strict` 关闭且 ESLint 允许 `any`，新代码仍应从 `database.types.ts` 取类型。函数组件 + 命名导出，文件名 PascalCase；样式以 Tailwind 为主，主题色在 `tailwind.config.js` 与 `App.tsx` 的 Ant token 中。界面文案中文。

## 配置
`.env` 的 `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY` 会注入前端，切勿使用 service_role key；写操作统一包 `withTimeout`。`vercel.json` 做 SPA 重写，`wrangler.jsonc` 将 `dist/` 部署到 Cloudflare。

## 提交
使用 Conventional Commits（英文 type + 中文描述），如 `feat: 新增 cloudflare 部署 wrangler.jsonc 文件`；主分支 `main`。
