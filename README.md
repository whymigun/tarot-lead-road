# 星引路 · Star Guide

> 先想清楚，再抽牌。

星引路是一个纯前端的 AI 塔罗咨询工具：先用最多三轮对话陪你把问题想清楚，再抽牌、逐位解读。所有对话与牌阵数据只保存在浏览器本机，大模型接口由使用者自备（BYOK），项目不内置任何密钥。

## 功能特性

- **先澄清，再解读**：抽牌前最多 3 轮追问，帮你把模糊的困惑收敛成一个具体的问题。
- **13 种牌阵**：单张、三张（多主题变体）、五芒星、马蹄、六芒星、凯尔特十字、爱情十字、二选一、金星、年轮等，每种牌阵附带适用场景与解读提示。
- **78 张韦特牌**：完整大阿尔卡那 + 四组小阿尔卡那，公版 Rider-Waite-Smith 牌面。
- **逐位解读**：总览、每个位置一张牌的牌义、整体建议与温柔提醒；流式输出 + 打字机效果。
- **随时回看**：历史记录支持查看完整对话、抽牌与解读。
- **强制 BYOK**：OpenAI 兼容接口（Base URL / API Key / 模型名），未配置不可使用。
- **纯前端、无后端**：密钥与数据都只留在浏览器 localStorage，仅发送到你配置的 Base URL。

## 界面截图

| 首页 | 问题类型选择 |
|---|---|
| ![首页](assets/submission/02-home.png) | ![问题类型](assets/submission/04b-question-type.png) |

![解读结果](assets/submission/06-reading.png)

## 快速开始

环境要求见 [requirements.txt](requirements.txt)，需要 Node.js 20.19+（建议 22 LTS 及以上）。

```bash
npm install
npm run dev      # 开发模式，默认 http://localhost:5173
npm test         # 运行单元测试（Vitest）
npm run build    # 类型检查 + 生产构建，输出 dist/
npm run preview  # 预览构建产物
```

首次打开会引导配置模型接口：填写 Base URL、API Key 与模型名称后即可使用。

## 隐私说明

- API Key 以明文保存在浏览器 localStorage，界面中有风险提示；请仅在个人设备上使用，并定期更换。
- 所有请求只会发往你填写的 Base URL，项目本身不收集、不上传任何数据。
- 清理浏览器站点数据会同时删除会话记录与密钥配置。
- 若接口服务不支持浏览器跨域（CORS），需要在服务端允许跨域或改用支持 CORS 的网关。

## 技术栈

- React 19 + TypeScript（strict）
- Vite 8
- Vitest + Testing Library + jsdom
- 无后端、无数据库；localStorage 持久化

## 项目结构

```
src/
  app/        界面层：屏幕、组件、主题
  modules/    业务模块：llm / dialogue / reading / spreads / deck / session / settings
  config/     模块注册中心（可插拔启用）
  test/       测试替身与工具
scripts/      牌面素材下载脚本
```

模块之间通过公开接口通信、内部实现隔离；启用哪些模块由 `src/config/registry.ts` 决定。

## 牌面素材

78 张公版 Rider-Waite-Smith 牌面（1909），图片来自 [mixvlad/TarotCards](https://github.com/mixvlad/TarotCards)，可用 `npm run fetch-cards` 重新获取。

## License

[GNU General Public License v3.0](LICENSE)（GPL-3.0）