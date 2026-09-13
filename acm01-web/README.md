# acm01-web

React + Vite 前端（社区 / 赛事 / Wiki UI）。

## 开发

```bash
npm install
npm run dev
```

默认代理 Java API：`http://127.0.0.1:8080`。

## 构建与冒烟

```bash
npm run build
npm run smoke
```

`smoke` 会打登录与核心列表接口；若桌面 gateway（`:5174`）在跑，还会检查 `/wiki-api/health`。

环境变量（可选）：`ACM_API`、`ACM_GATEWAY`、`ACM_USER`、`ACM_PASS`。
