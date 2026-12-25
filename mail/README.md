# 邮件投稿整理流程

公开投稿邮箱 **a67@totoqwq.eu.org** 会转发到维护者的私人收件邮箱。这个目录用来把「收件 → 提取正文与附件 → AI 归类整理 → 与投稿人确认 → 入库发布」固定成一套可重复的流程。

> 隐私底线：**原始邮件、附件与整理草稿只留在维护者本地**。`mail/inbox/`、`mail/work/`、`mail/private/` 都已写进 `.gitignore`，任何情况下都不要把原始邮件、投稿人邮箱、真实姓名或未授权的照片提交进公开仓库。维护者的私人转发邮箱也**不要**写进仓库、网页或 Issue。

## 目录约定

```text
mail/
├─ README.md                  本说明
├─ inbox/                     【不提交】导出的原始 .eml 放这里
├─ work/                      【不提交】脚本输出与 AI 整理草稿
│  ├─ index.json              所有已提取邮件的总览（供 AI 快速扫描）
│  └─ <YYYYMMDD-xxxxxxxx>/    一封邮件一个目录
│     ├─ meta.json            发件人、主题、日期、附件列表
│     ├─ body.txt             纯文本正文（HTML 邮件会自动转成文本）
│     ├─ body.html            原 HTML 正文（仅当邮件带 HTML 部分）
│     ├─ attachments/         附件原文件
│     ├─ draft.md             （AI 整理后）候选条目 Markdown
│     ├─ draft-2.md …         同一封邮件含多个条目时
│     ├─ correction.md        （AI 整理后）纠错/修订建议
│     └─ questions.md         （AI 整理后）待确认清单
├─ samples/sample.eml         合成样例邮件（可安全提交，用于测试脚本）
├─ tools/extract_mail.py      把 .eml 提取成 work/<id>/ 的脚本（仅用 Python 标准库）
├─ prompts/organize-mail.md   给 AI 的整理指令与输出模板
└─ template-reply.md          给投稿人的确认回复模板
```

## 第一步：收信与导出 `.eml`

1. 同学发邮件到 `a67@totoqwq.eu.org`，邮件按现有转发规则进入维护者的私人邮箱。
2. 在私人邮箱里把需要处理的邮件导出为 `.eml`（不同邮箱入口名称略有不同，常见为邮件右上角「更多 → 导出邮件 / 下载邮件」；如果网页版不支持，可用 Thunderbird 等邮件客户端收取后「另存为 .eml」）。
3. 把 `.eml` 文件放进 `mail/inbox/`（文件名随意，建议 `20261226-张三-饭卡.eml`）。
   - 只处理标题以 `[活动]`、`[文物]`、`[纠错]`（或 `[班级]`、`[其他]`）开头的邮件；广告、通知、退信可直接忽略，别放进 `inbox/`。
   - 如果一封邮件同时包含正文与若干张照片，保持原样导出一个 `.eml` 即可，附件会在提取时拆出。

## 第二步：一键提取正文与附件

在仓库根目录运行（需要 Python 3.9+，无需安装任何第三方库）：

```powershell
python mail/tools/extract_mail.py
```

也可以只处理指定文件，或强制重新提取：

```powershell
python mail/tools/extract_mail.py mail/inbox/20261226-张三.eml
python mail/tools/extract_mail.py --force
```

脚本会输出 `mail/work/<日期>-<哈希>/` 与 `mail/work/index.json`，并打印每封邮件提取到的字数与附件数。它只读本地文件，不联网、不发送任何内容。第一次使用可以先用样例试跑：

```powershell
python mail/tools/extract_mail.py mail/samples/sample.eml
# 确认 mail/work/ 下生成了 meta.json、body.txt、body.html、attachments/ 后，可删除这次测试输出
```

## 第三步：让 AI 统一整理

在一个 AI 会话（Claude Code 等）里直接下指令，例如：

> 请阅读 `mail/README.md` 和 `mail/prompts/organize-mail.md`，处理 `mail/work/index.json` 里所有 `has_draft` / `has_questions` 还是 `false` 的邮件，为每一封生成 `draft.md` 与 `questions.md`，先不要修改 `content/`。

AI 会按 `mail/prompts/organize-mail.md` 的规则：

- 按邮件主题前缀与内容，归类为**重大活动 / 文物手记 / 班级档案 / 纠错修订**；
- 只使用邮件里真实出现的信息，记不清的一律写“待考”，不脑补、不美化；
- 生成符合站点 schema 的 `draft.md`（frontmatter + 正文）和一份 `questions.md`（署名与公开意愿、待确认细节、图片授权、隐私风险、建议 slug 与馆藏编号、对应哪条待撰题目）；
- 对敏感内容先做脱敏或直接停下，把判断写进 `questions.md`，等你决定。

> 如果投稿人在邮件里写明「不希望经过 AI 处理」，请跳过 AI 整理，直接人工编辑。`mail/work/` 中的草稿只是候选，**未经确认不要放进 `content/`**。

## 第四步：与投稿人确认

对照 `questions.md`，用 `mail/template-reply.md` 回复投稿人，至少确认：

- 署名方式（真名 / 化名 / 匿名）与是否同意公开；
- 整理稿中“待考”或调整过的日期、地点、人名；
- 照片是否由本人拍摄、画面中人物是否同意公开（默认先不发布图片）；
- 是否同意以 CC BY-NC-SA 4.0 发布，以及是否接受编辑润色。

把确认结果记录在 `questions.md`（例如把 `- [ ]` 改成 `- [x]` 并注明日期与来源），再进入发布。未获回复或未确认公开意愿的内容，只保留在 `mail/work/`，不发布。

## 第五步：入馆发布

确认完成后，让 AI 或维护者手动执行：

1. 把 `draft.md` 放到对应目录，并用 ASCII slug 命名（与 `draft.md` 里的 `slug` 一致）：
   - 活动：`content/events/<slug>.md`
   - 文物：`content/artifacts/<slug>.md`（`catalog` 由维护者分配下一个未使用的 `A67-xxx` 编号）
   - 班级：`content/classes/<slug>.md`
   - 纠错：修改原条目，更新 `updated` 与 `changeNote`
2. 把 `updated` 改成发布当天日期；把 `status` 设为 `待校对` / `馆藏手记` / `征集线索` / `持续编写` 等（见 `content/pages/about.md` 的条目状态说明）；`changeNote` 写“整理自同学邮件投稿（<邮件 id>）”，不要写邮箱地址。
3. 如果图片已获授权：用 `sharp` 或任意工具压缩到长边 ≤ 1600px、去掉 EXIF，保存为 `public/images/<slug>/<ascii-name>.jpg`，在正文用 `![说明](/images/<slug>/<ascii-name>.jpg)` 引用。未获授权的附件不要复制进 `public/`。
4. 本地验证：

   ```powershell
   npm run build
   npm run check
   npm run dev   # 浏览器检查条目排版、搜索、关联条目与最近更改
   ```

5. 提交并推送（提交说明里只写条目名与投稿 id，不要写私人邮箱或未经同意的真实姓名）：

   ```powershell
   git add content/events/<slug>.md public/images/<slug>/
   git commit -m "入馆：<条目标题>（邮件 <id>）"
   git push
   ```

   推送到 `main` 后 GitHub Actions 会自动重建并部署 Pages。部署完成后回复投稿人发布链接（模板见 `mail/template-reply.md` 下半部分）。

## 常见情况

- **一封邮件写了多件事**：AI 输出 `draft-1.md`、`draft-2.md`……并在 `questions.md` 里逐条列出，由维护者决定是否拆成多篇。
- **纠错 / 补充细节**：AI 输出 `correction.md`（目标条目 slug、要改的字段或段落、原文引用、建议改法），确认后直接改原条目，不新建页面。
- **只有 HTML 正文**：提取脚本会自动转纯文本并在 `meta.json` 的 `notes` 里注明；排版细节以 `body.html` 为准。
- **附件是截图 / 聊天记录**：图片里的第三人信息同样属于隐私范围，先确认图中人物是否同意，再决定是否使用。
- **投稿人要求删除**：从 `content/` 与已发布历史中移除相关内容（必要时联系维护者处理 git 历史），并删除 `mail/work/` 中对应目录。
- **同一人多次来信**：用 `questions.md` 里的邮件 id 关联；不要覆盖已发布的旧稿，按修订流程更新。

## 给 AI 的快速启动指令

```text
请按 mail/README.md 的流程工作：
1. 阅读 mail/work/index.json，找出尚未生成 draft.md / questions.md 的邮件；
2. 逐封阅读 mail/work/<id>/meta.json、body.txt（必要时 body.html 与 attachments/），按 mail/prompts/organize-mail.md 生成 draft.md（或 correction.md、draft-2.md…）与 questions.md；
3. 不要修改 content/ 与 public/，不要提交或输出任何私人邮箱、联系方式或未经同意的真实姓名；
4. 完成后汇总：每封邮件归到哪类、建议标题、还缺哪些确认，以及哪些邮件因隐私或信息不足需要人工处理。
```
