# 塔罗咨询网站 MVP 设计文档

| 项目信息 | 内容 |
|---|---|
| 文档版本 | v3（最终确认） |
| 日期 | 2026-11-28 |
| 状态 | 已与产品负责人确认 |
| 关联规范 | `AGENTS.md`（提交 / 测试 / 可插拔架构约束） |

## 1. 概述

一个**纯前端**的中文塔罗咨询网站。用户首次进入时配置自己的 OpenAI 兼容 LLM 接口（BYOK，Base URL + API Key + 模型名），随后完成完整咨询流程：

```
选择牌阵 → 填写问题表单 → 多轮澄清对话 → 追问 → 问题结束（生成简短描述）
→ 洗牌抽牌 → 流式生成解读 → 问题管理（回看 / 继续追问）
```

核心原则：

- **零后端**：不请求任何自建服务；唯一外呼是用户自己配置的 LLM 接口。
- **AI 输出全程流式/打字机呈现**，等待感最低。
- **可插拔模块架构**，严格遵守 `AGENTS.md`（模块边界、接口契约、注册表插拔、接口兼容）。
- **如实告知边界**：浏览器直连的 CORS 限制、localStorage 明文 Key 的风险、塔罗咨询的娱乐与自我反思定位。

非目标（MVP 明确不做）：账号体系与云同步、支付、多语言、四牌阵以上的更多牌阵、图片生成、社区功能。

## 2. 决策记录

| 编号 | 决策点 | 结论 |
|---|---|---|
| D1 | LLM 接入方式 | 纯前端 BYOK，浏览器直连 OpenAI 兼容接口，Key 存 localStorage（放弃"后端 LLM"方案） |
| D2 | 牌阵范围 | 13 个牌阵：单牌、三牌阵（经典 + 问题阻碍建议 / 现状行动结果 / 你对方走向 三种变体）、二选一、五牌十字、五牌爱情十字、六芒星、马蹄、维纳斯之爱、凯尔特十字、一年运势 |
| D3 | 牌面视觉 | 公版 Rider-Waite-Smith 经典插画（1909，Public Domain） |
| D4 | 技术栈 | Vite + React + TypeScript，纯静态构建 |
| D5 | 澄清对话节奏 | 最多 3 轮，每轮 1–2 问，用户可随时提前结束 |
| D6 | AI 人设 | 温柔陪伴型顾问：语言温和、建议具体可执行、不宿命论 |
| D7 | 抽牌交互 | 洗牌动画 + 牌背扇形展开 + 用户手动点选 |
| D8 | 正逆位 | 支持，逆位概率 30% |
| D9 | 视觉风格 | 星空暗紫风（深靛紫背景 + 金色点缀 + 衬线标题） |
| D10 | 历史记录 | 保留，首页即「我的问题」管理页 |
| D11 | 响应式 | 桌面优先，窄屏降级适配 |
| D12 | 打字机 | 全部 AI 文本打字机效果；流式优先，非流式时整段到达后逐字动画 |
| D13 | 追问位置 | 抽牌前（补充信息）+ 解读后（继续追问）都支持，均不限轮数 |
| D14 | 简短描述 | 结束环节由 LLM 生成（≤30 字标题 + 一句摘要），可直接编辑后锁定 |
| D15 | 配置门禁 | 强制配置：未完成首次配置不可使用任何业务功能 |
| D16 | 配置时机 | 首次进入引导配置向导；之后可在设置页修改 |

偏差台账（相对最初需求的偏离，均经产品负责人确认）：

| 编号 | 原始设想 | 实际方案 | 原因 |
|---|---|---|---|
| L1 | "后端使用 LLM" | 纯前端 BYOK 直连 | 与"仅前端"目标不可兼得，选择保持零后端 |
| L2 | 先 Mock 原型、后接真 LLM | 强制真实 BYOK | 产品负责人改定；Mock 仅作为测试替身保留在测试代码中 |
| L3 | 浏览器直连任意 LLM 服务 | 仅支持开启 CORS 的 OpenAI 兼容服务 | 浏览器跨域限制；错误提示中引导自建代理 |
| L4 | localStorage 安全存储 Key | 明文存储 + 显著风险提示 | 纯前端无更优解；提供清除配置入口 |
| L5 | 独立 `draft` 存储键 | 会话状态自带续传能力，不设独立草稿键 | 简化存储模型，避免双写不一致 |
| L6 | Wikimedia Commons 直连下载牌图 | 改从 GitHub 公版牌组镜像（mixvlad/TarotCards，720px）下载 | 构建环境无法访问 Wikimedia；素材同为 1909 年公版 RWS 扫描图，`npm run fetch-cards` 可重复执行 |

## 3. 用户流程与状态机

### 3.1 会话阶段（phase）

```
clarifying ──第3轮结束或用户提前结束──▶ following ──「结束提问」──▶ closing
                                          ▲                          │
                                          └────── 「返回补充」 ◀──────┘
                                                                     │ 「确认并抽牌」
                                                                     ▼
  completed ◀──解读生成完毕── reading（生成中） ◀── 翻牌 ◀── drawing（抽牌中）
      │
      └──「继续追问」──▶ postreading（携带解读上下文，不重新抽牌，status 保持 completed）
```

- `Session.status`：`in_progress`（clarifying / following / closing / drawing / reading 期间）| `completed`（解读完成）。
- `postreading` 阶段仍属于 `completed` 会话的扩展聊天，不改变 status。
- 任意阶段均持久化，刷新可从断点恢复（进行中会话自动恢复，不弹选择）。

### 3.2 全局门禁

1. 无有效配置（`traot.v1.settings` 不存在或校验失败）→ 只能进入配置向导，不可进入任何业务页面。
2. 抽牌前必须经过 `closing` 且用户点击「确认并抽牌」；无后门跳过。
3. 抽牌必须选满牌阵张数才能翻牌进入解读。

## 4. 页面清单

| 页面 | 职责 | 入口 |
|---|---|---|
| Onboarding 配置向导 | Base URL / API Key / 模型名 + 连通性测试，通过后保存进入首页 | 首次访问；无有效配置时强制停留 |
| 首页（我的问题） | 问题管理列表：简短描述标题、状态徽标、牌阵、日期；操作：回看 / 继续追问 / 删除；新建咨询按钮 | 默认页 |
| 牌阵选择 | 三牌阵 / 凯尔特十字卡片选择，展示位置含义 | 新建咨询 |
| 问题表单 | 问题类型、涉及人物、人物关系、具体问题 | 选定牌阵后 |
| 对话页 | 统一聊天界面：澄清 → 追问 → 结束环节（确认卡 + 可编辑标题） | 表单提交后 |
| 抽牌页 | 洗牌动画、牌背扇形、手动选牌、翻牌落位 | 结束环节确认后 |
| 解读页 | 流式生成：总结 + 逐位解读 + 综合建议 + 温柔提醒 | 抽牌完成 |
| 回看详情页 | 只读：对话记录、牌面与牌阵、完整解读；底部「继续追问」入口 | 历史列表 |
| 设置页 | 查看（Key 脱敏）/ 修改配置、重新测试、清除配置 | 全局入口 |

屏幕切换由 `session` 状态机驱动，不使用 URL 路由（MVP 取舍，换页即状态变更）。

## 5. 模块架构

### 5.1 目录结构

```
src/
  config/
    registry.ts              # 模块注册中心：LLM provider、可用牌阵、功能开关
  modules/
    settings/                # LLM 配置：校验 / 存取 / 脱敏（Key 逻辑集中于此）
      index.ts               # 公开出口
      internal/
    llm/                     # LLMProvider 接口 + openai-compatible 实现 + 错误分类
      index.ts
      internal/
        openai-compatible.ts
        sse.ts
        errors.ts
    deck/                    # 78 张牌数据 + 抽牌算法（RNG 可注入）
      index.ts
      internal/cards.ts
    spreads/                 # 牌阵定义（纯数据）
      index.ts
      internal/three-card.ts
      internal/celtic-cross.ts
    session/                 # 会话状态机 + localStorage 持久化 + 历史索引
      index.ts
      internal/
    dialogue/                # 澄清 / 追问 / 结束环节 / 解读后追问（提示词 + 解析）
      index.ts
      internal/
    reading/                 # 解读生成（上下文组装 + 提示词 + 解析）
      index.ts
      internal/
  app/                       # 外壳：屏幕组件、主题、Typewriter、装配根
    screens/
    components/
    theme/
    composition.ts           # 唯一装配点：从 registry 取实现注入 app
  main.tsx
public/
  cards/                     # 78 张 RWS 牌图（{cardId}.jpg）
```

### 5.2 公开接口契约（先定义、后实现）

```ts
// settings
interface SettingsStore {
  load(): LLMSettings | null;              // 校验失败返回 null
  save(s: LLMSettings): void;
  clear(): void;
}
interface LLMSettings { baseURL: string; apiKey: string; model: string; updatedAt: number }
validateSettings(input: unknown): ValidationResult; // 字段级错误信息
maskKey(key: string): string;                       // sk-****abcd

// llm
interface LLMProvider {
  stream(messages: ChatMessage[], opts: { signal?: AbortSignal }): AsyncIterable<string>;
  testConnection(settings: LLMSettings): Promise<TestResult>;
}
type LLMErrorKind = 'auth' | 'rate_limit' | 'network' | 'cors' | 'timeout' | 'bad_response' | 'aborted';
class LLMError extends Error { kind: LLMErrorKind; userMessage: string }

// deck
interface DrawnCard { cardId: string; reversed: boolean }
getAllCards(): Card[];
drawCards(count: number, rng: () => number): DrawnCard[];   // 无重复；reversed 概率 0.3

// spreads
interface Spread { id: string; name: string; description: string; cardCount: number;
                   positions: { id: string; title: string; meaning: string }[];
                   scenario?: string;      // 选择页展示的适用场景
                   readingHint?: string }  // 注入解读提示词的牌阵解读要点
listSpreads(): Spread[];
getSpread(id: string): Spread;

// session
interface SessionStore {
  list(): SessionSummary[];                 // 按 updatedAt 降序
  get(id: string): Session | null;
  create(form: QuestionForm, spreadId: string): Session;
  update(id: string, patch: Partial<Session>): Session;   // 校验阶段迁移合法性
  remove(id: string): void;
}

// dialogue
startClarify(session, llm): AsyncIterable<string>          // 流式问题文本，完成后解析入 message
submitAnswer(session, text): void
startFollowupTurn(session, text, llm): AsyncIterable<string>
generateClosing(session, llm): Promise<ClosingResult>       // { title, summary, confirm }
startPostReadingTurn(session, text, llm): AsyncIterable<string>

// reading
generateReading(session, llm, onChunk): Promise<Reading>
```

### 5.3 AGENTS.md 约束映射

| 约束 | 落地方式 |
|---|---|
| 模块边界隔离（规则 3） | 每个模块独立目录，`internal/` 私有；跨模块只允许 import 对方 `index.ts`；牌图/数据资源归所属模块 |
| 面向接口交互（规则 4） | 各模块 `index.ts` 先定义接口与类型，实现放 `internal/`；`app` 只依赖公开出口 |
| 配置化插拔（规则 5） | `config/registry.ts` 注册 provider / 牌阵 / 功能开关；运行时仅注册 openai-compatible，测试经同一接口注入替身；移除模块 = 删目录 + 删注册项 |
| 接口兼容（规则 6） | 接口只增不改；破坏性变更保留旧签名并 `@deprecated` + 迁移说明 |
| 提交规范（规则 1） | `type(module): 描述`，如 `feat(dialogue): 实现结束环节标题生成` |
| 测试规范（规则 2） | 每模块独立单测，外部依赖全 Mock，交付前全绿 |

## 6. 数据模型与存储

```ts
interface Card {
  id: string;            // major-00…major-21 / wands-01…14 / cups / swords / pentacles
  nameZh: string; nameEn: string;
  arcana: 'major' | 'minor';
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  image: string;         // /cards/{id}.jpg
  uprightKeywords: string[];
  reversedKeywords: string[];
}

interface QuestionForm {
  type: '感情' | '事业' | '学业' | '人际' | '财运' | '其他';
  typeCustom?: string;                 // type=其他 时必填
  people: { name: string; relation: string }[];   // 0–2 人，默认空 = 仅求问者本人
  relationship: string;                // 人物之间关系描述，可空
  question: string;                    // 10–500 字，必填
}

interface Message { id: string; role: 'ai' | 'user';
  kind: 'clarify' | 'answer' | 'followup' | 'closing' | 'postreading';
  content: string; at: number }

interface Session {
  id: string; createdAt: number; updatedAt: number;
  status: 'in_progress' | 'completed';
  phase: 'clarifying' | 'following' | 'closing' | 'drawing' | 'reading' | 'postreading';
  spreadId: string;
  form: QuestionForm;
  title?: string; summary?: string;    // 结束环节生成，用户可编辑后锁定
  messages: Message[];
  clarifyRounds: number;               // 0–3
  draw?: { cards: { cardId: string; positionId: string; reversed: boolean }[] };
  reading?: Reading;
}

interface Reading {
  overview: string;
  positions: { positionId: string; cardId: string; reversed: boolean; interpretation: string }[];
  advice: string[];
  gentleNote: string;
}
```

localStorage 键（前缀 `traot.v1.`，版本化）：

| 键 | 内容 |
|---|---|
| `traot.v1.settings` | `LLMSettings` |
| `traot.v1.sessions` | `Record<sessionId, Session>` |

容错规则：

- 解析失败 / 结构不符 → 该条数据隔离（跳过并提示），不崩溃、不整体清空。
- 单会话体积上限约 200KB，超出时提示并阻止继续追加超长文本。
- `QuotaExceededError` → 提示用户删除旧问题后重试。

## 7. LLM 接入（BYOK）

### 7.1 配置与连通性测试

- 字段：`Base URL`（归一化：去尾部 `/`，自动补 `/v1` 若用户未带版本段）、`API Key`、`模型名`；三项必填。
- 「连通性测试」向 `{baseURL}/chat/completions` 发送最小非流式请求（`max_tokens: 1`）；成功才允许保存完成向导。
- 失败分类提示：401/403 Key 无效；429 限流；网络错误；疑似 CORS（`TypeError: Failed to fetch` 且无响应）→ 提示该接口不支持浏览器直连，可改用支持 CORS 的兼容服务或自建代理；超时 ≥ 30s。
- Key 仅存 localStorage 并只发往所填地址；设置页 Key 脱敏显示，提供「清除配置」（需二次确认，不影响已有问题记录）。

### 7.2 流式接口与降级

- 请求体：`{ model, messages, stream: true }`；响应按 SSE 解析 `data:` 行，`[DONE]` 结束；必须正确处理跨 chunk 截断的 JSON 行。
- 降级链：SSE 流 → 若对端忽略 `stream` 返回普通 JSON，取 `choices[0].message.content` 一次性产出；网络中断保留已产出部分，UI 提供「重试」。
- `AbortController` 支持用户中途停止生成；停止后保留已显示文本并标记。
- 超时：首字节 60s，两 chunk 间隔 30s。

### 7.3 结构化输出

- 澄清问题、结束环节要求模型输出严格 JSON（澄清 `{"questions":["…","…"]}`，至多 2 条；结束 `{"title":"≤30字","summary":"…","confirm":{…}}`）。
- 解析管线：剥代码围栏 → `JSON.parse` → 结构校验；失败则追加「只输出 JSON」重试一次；再失败走宽松兜底（按行拆分问题 / 截断生成标题），并在 UI 如实标注「自动整理」。
- 解读输出为 JSON（结构见 `Reading`），失败重试一次后降级为纯文本分段展示。

### 7.4 提示词要点

- 系统人设：温柔陪伴型中文塔罗顾问；建议具体可执行、给出 3–5 条行动项；不宿命论；不做医疗/法律/财务承诺；声明塔罗用于自我反思与娱乐。
- 上下文组装：表单全文 + 已发生的问答时间线 + （抽牌后）牌阵每个位置的标题与含义 + 抽到的牌名/正逆位/**结构化牌义关键词**（禁止模型自编牌义）+ 问题标题与摘要。
- 各阶段提示词由 `dialogue` / `reading` 模块各自维护，集中在模块内部常量文件。

## 8. 对话引擎（三阶段 + 解读后追问）

| 阶段 | 规则 | 结束条件 |
|---|---|---|
| clarifying | AI 每轮 1–2 个澄清问题（JSON 输出解析）；用户自由文本回答；`clarifyRounds` 计数 | 满 3 轮自动进入 following；或用户点「直接结束澄清」 |
| following | 不限轮数；用户任意提问/补充，AI 结合全文上下文回答（纯文本流） | 用户点「结束提问」→ closing |
| closing | 生成确认卡（类型/人物/核心问题/关键点）+ 简短标题（≤30 字）+ 摘要；标题可编辑，需非空 | 用户「确认并抽牌」→ drawing；或「返回补充」回 following |
| postreading | 从问题管理进入；上下文含完整解读；不限轮数；不重新抽牌 | 用户返回列表即离开 |

- 聊天时间线统一渲染（Typewriter），AI 消息带打字机，用户消息即时。
- 历史「继续追问」对已完成会话追加 `postreading` 消息，不改动 draw/reading 数据。

## 9. 抽牌与牌阵

### 9.1 牌阵定义（13 个，顺序即选择页顺序）

| 牌阵 | 张数 | 位置 | 适用场景 |
|---|---|---|---|
| 单牌阵 | 1 | 核心提示 | 日运、快速提示、简单是非参考 |
| 三牌阵（圣三角） | 3 | 过去 / 现在 / 未来 | 大部分普通问题，新手首选 |
| 三牌阵 · 问题阻碍建议 | 3 | 问题 / 阻碍 / 建议 | 卡点问题，想知道怎么办 |
| 三牌阵 · 现状行动结果 | 3 | 现状 / 行动 / 结果 | 评估一个决定的走向 |
| 三牌阵 · 你对方走向 | 3 | 你 / 对方 / 关系走向 | 关系类问题的双方与走向 |
| 二选一牌阵 | 5 | 现状 / 选项 A 状况 / 选项 A 结果 / 选项 B 状况 / 选项 B 结果 | 两难抉择 |
| 五牌十字阵 | 5 | 核心 / 潜在机会 / 根源 / 过去 / 接下来发展 | 比三张更深，感情与卡点常用 |
| 五牌爱情十字 | 5 | 你的想法 / 对方想法 / 现状 / 阻碍 / 走向 | 感情关系专项 |
| 六芒星牌阵 | 7 | 你的心态 / 对方心态 / 过去 / 现在 / 未来 / 建议 / 结局 | 一对一关系（感情、合作） |
| 马蹄牌阵 | 7 | 过去 / 现在 / 隐藏因素 / 阻碍 / 外部影响 / 建议 / 结果 | 事件发展推演 |
| 维纳斯之爱 | 6 | 你的心态 / 对方心态 / 关系基础 / 主要矛盾 / 吸引力与联结 / 未来走向 | 亲密关系深度解读 |
| 凯尔特十字 | 10 | 现状 / 挑战 / 根源 / 过去 / 目标 / 近期未来 / 自我态度 / 外部环境 / 希望与恐惧 / 最终结果 | 复杂大事、长期困扰 |
| 一年运势牌阵 | 12 | 1 月 – 12 月 | 整年逐月状态 |

- 每个牌阵携带 `scenario`（选择页展示「适用场景」）与 `readingHint`（注入解读提示词，规定该牌阵的解读逻辑，如二选一对比、逐月节奏、双方心态对照）。
- 新增牌阵仅需在 `spreads` 模块定义并加入 `config/registry.ts` 启用列表，解读、抽牌、展示链路自动适配。

### 9.2 抽牌交互

1. 洗牌动画（约 1.2s，可点击跳过；`prefers-reduced-motion` 直接跳过）。
2. 78 张牌背扇形展开（桌面）；点击选牌，按点击顺序对应牌阵位置序号；已选牌浮起标记；窄屏降级为网格。
3. 选满张数后「翻牌」：3D 翻转揭示牌面与正逆位，落位到牌阵布局。
4. 确认前可「重新洗牌」重抽；确认后进入解读生成。
5. 抽牌算法：Fisher-Yates 洗牌 + 顺序取前 N 张，`crypto.getRandomValues` 驱动；单会话内无重复牌；逆位概率 0.3（RNG 可注入，测试用种子固定）。

### 9.3 牌义数据

78 张牌各含正位 3–5 个关键词、逆位 2–4 个关键词（自写，不抄受版权保护的解读文本）；叙事性解读完全由 LLM 基于关键词与问题上下文生成。

## 10. 解读结构

- **总览**：一段综合判断（约 100–200 字）。
- **逐位解读**：每张牌 = 位置含义 × 牌义 × 正逆位 × 用户问题，80–150 字/位。
- **综合建议**：3–5 条具体可执行行动项。
- **温柔提醒**：一句非宿命论收尾。
- 生成过程流式呈现；完整后写入 `Session.reading`，status → `completed`。

## 11. 牌面素材

- 来源：1909 年 Rider-Waite-Smith 公版扫描图；Wikimedia Commons 不可达，改从 GitHub 公版镜像 `mixvlad/TarotCards` 的 720px 版本下载（见偏差台账 L6）。
- 落地：`npm run fetch-cards` 将 78 张下载至 `public/cards/{cardId}.jpg`，已存在且大于 1KB 的文件自动跳过，可重复执行。
- 降级：任何牌图缺失时渲染符号占位牌（卡名 + 符形），不阻塞流程；记入偏差台账。

## 12. 视觉与交互规范

- 主题 tokens（CSS 变量，原生 CSS + CSS Modules，无 UI 框架依赖）：
  - 背景：深靛紫 `#0B0A1F` ~ `#1A1233` 渐变 + 星点纹理；
  - 点缀 / 强调：金 `#D4AF37`；正文：暖白 `#EDE9F7`；次级文字：淡紫灰；
  - 标题：衬线中文字体（Noto Serif SC，回退系统衬线）；正文：Noto Sans SC / 系统无衬线。
- 桌面优先：内容区最大 1200px 居中；凯尔特十字按十字布局定位；≤768px 时牌阵降级为纵向列表、扇形降级为网格。
- 打字机：统一 `Typewriter` 组件消费「文本块流」；流式即收即显；非流式 30ms/字动画；点击消息区立即全显；`prefers-reduced-motion` 直接全显；解读页自动滚动跟随，用户上滑时暂停跟随。
- 动效：洗牌/翻牌为 CSS 动画；全部动效遵循 reduced-motion 降级。

## 13. 错误处理

| 场景 | 表现 | 恢复 |
|---|---|---|
| 配置缺失 / 失效 | 强制停留在向导 | 重新配置 |
| LLM 401/403 | 对话区错误气泡 + 「去设置」 | 修改 Key |
| 429 限流 | 提示稍后重试，保留输入 | 重试按钮 |
| 网络 / CORS | 分类提示（含代理建议） | 重试按钮 |
| 流式中断 | 保留已生成部分并标注「中断」 | 重试或继续 |
| JSON 解析失败 | 重试一次 → 宽松兜底并标注 | 无感降级 |
| localStorage 配额 / 损坏 | 提示清理或跳过损坏记录 | 删除旧问题 |
| 牌图缺失 | 符号占位牌 | 无需处理 |
| 进行中会话恢复 | 进入即恢复最后阶段 | 正常继续 |

## 14. 测试策略

- 工具：Vitest + @testing-library/react；假定时器测打字机；假 fetch 测 SSE；种子 RNG 测抽牌。
- 单测覆盖（按模块）：
  - `deck`：78 张数据完整性（关键词/图片路径非空）、洗牌无重复、张数正确、逆位分布边界、种子确定性；
  - `spreads`：全部牌阵张数 = 位置数、位置 id 唯一、`scenario` 与 `readingHint` 非空；
  - `session`：阶段迁移合法性、增删改查、存储往返、损坏数据隔离、配额异常；
  - `dialogue`：澄清 ≤3 轮、提前结束、追问不限轮、结束环节 JSON 解析重试与兜底、解读后上下文组装；
  - `reading`：提示词包含表单 + 全部牌位/正逆位/关键词、解析校验；
  - `llm`：SSE 跨 chunk 截断解析、`[DONE]`、非流式降级、401/429/超时/中断、连通性测试；
  - `settings`：字段校验、存取往返、脱敏；
  - `Typewriter`：假定时器全量播放、点击跳过、reduced-motion、流式排队；
  - 门禁：无配置不可进首页、未结束确认不可抽牌、未选满不可翻牌。
- 外部依赖（LLM、localStorage、随机源、时间）一律在测试中 Mock。
- 真实 LLM 端到端不自动化（需真实 Key），改为手动验证清单：配置 → 澄清 → 追问 → 结束 → 抽牌 → 解读 → 回看 → 继续追问 → 刷新恢复。

## 15. 交付里程碑

| 里程碑 | 内容 |
|---|---|
| M1 | 工程脚手架（Vite + React + TS + Vitest）、主题 tokens、状态机驱动屏幕壳、注册表骨架 |
| M2 | `settings` + Onboarding 向导 + `llm` OpenAI 兼容实现（SSE / 测试连接 / 错误分类） |
| M3 | `deck`（78 张数据 + 牌图接入）+ `spreads`（两牌阵）+ `session` 存储与状态机 |
| M4 | 问题表单 + `dialogue` 三阶段 + Typewriter |
| M5 | 抽牌交互 + `reading` 流式解读页 |
| M6 | 问题管理列表 + 回看详情 + 解读后追问 |
| M7 | 单测补齐全绿 + 手动 E2E 清单跑通 + 偏差台账更新 |
| M8（后续） | 部署到 Qoder Sites |

## 16. 风险与后续迭代

| 风险 | 应对 |
|---|---|
| 部分服务不支持浏览器直连（CORS） | 错误提示明确引导；文档标注建议服务 |
| localStorage 明文 Key | 显著风险提示 + 脱敏 + 清除入口；加密可在后续迭代加密钥口令方案 |
| RWS 图片源不可用 | 构建时验证 + 符号占位降级 |
| LLM 输出不合规 JSON | 重试 + 宽松兜底 + 如实标注 |
| 长会话撑爆存储 | 体积上限与清理引导 |

后续迭代候选：多 Key / 模型预设管理、更多牌阵、导入导出、Key 本地加密、i18n、移动端手势抽牌。