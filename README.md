# A6·A7 维基

> 把四年，存进一座小博物馆。

浙鳌中学 2029 届 A6、A7 班（2026 年入学，2029 年毕业；作为提前招班级，故事从 2025 年算起）的班级记忆档案馆：记录一起经历过的重大活动，也为粉笔头、纸条、饭卡、班服这样的旧物编号、建档、写文物手记。

- 线上地址：<https://a67.totoqwq.eu.org>
- 仓库：<https://github.com/TotoQWQ/A67Wiki>
- 投稿邮箱：<a67@totoqwq.eu.org>

> 本站是同学自发的**非官方**班级档案，不代表浙鳌中学或任何班级、老师的官方立场。开馆初期展柜暂时空着，等待亲历者投稿；所有入藏条目都会注明来源与署名，记不清的细节标注“待考 / 待校准”，欢迎当事人修订。

**当前状态**：站点框架、说明页、投稿流程与部署已就绪；开馆时用于演示的示例条目已按维护者要求移除（保留在 git 历史中），`content/events/`、`content/artifacts/`、`content/classes/` 目前为空，等待同学通过邮件或 Issue 提供的真实内容如实入馆。论文特藏页（`/papers/`）已归档同学上传的《门到底几点锁？》PDF 原文，图片特藏页（`/gallery/`）已归档一张“登”级表朋友圈截图，活动相册页（`/choir/`）收录 2026 年 11 月 7 日高一英语合唱比赛的 54 张现场照片。

---

## 站点有什么

- **重大活动（卷一）**：按时间排列的活动条目，支持按提前招 / 高一 / 高二 / 高三筛选。
- **文物手记（卷二）**：带 `A67-000` 馆藏编号的文物条目 + 待认领的“征集线索”。
- **论文特藏**：`/papers/` 归档同学上传的论文原文，支持页内阅读与 PDF 下载。
- **图片特藏**：`/gallery/` 归档同学上传的图片与梗图原图；`/choir/` 是高一英语合唱比赛的活动相册（54 张现场照片）。
- **编年史**：把活动与站史里程碑排在一条时间线上。
- **班级档案（卷四）**：A6、A7 两个班级的档案页。
- **教师与教练**：`/teachers/` 记录两班的班主任、任课老师与竞赛教练（目前已记物理竞赛教练季栓、冯研）。
- **最近更改 / 条目索引**：全站改动与所有条目的地图。
- **全站搜索**：`Ctrl/Cmd + K` 或 `/` 呼出，支持多关键词、高亮与键盘导航。
- **在线草稿生成器**：在浏览器里填写表单，生成符合本站格式的 Markdown，可复制、下载、`mailto:` 发邮件或打开 GitHub Issue；所有内容只在本机处理，不上传。
- **明暗主题**：默认跟随系统，可手动切换并记住选择。
- **自托管字体与 OG 图**：不依赖任何第三方 CDN、统计或追踪脚本。

## 届别与年份约定

A6、A7 是浙鳌中学 **2029 届**：2026 年 9 月入学，2029 年 6 月毕业。因为两班是提前招班级，班级故事从 2025 年提前招算起，实际跨度是 **2025→2029**（站内简称“25to29”）。学期、年级的显示年份统一维护在 `src/config.mjs` 的 `TERMS` 与 `GRADES` 中：`提前招`（2025—2026）之后依次是高一（2026—2027）、高二（2027—2028）、高三（2028—2029）。

## 技术栈

- **Node.js 20+**（开发时使用 Node 24），纯 ESM，零前端框架、零运行时依赖。
- 构建脚本：`scripts/build.mjs` 把 `content/` 下的 Markdown 渲染成静态 HTML，输出到 `dist/`。
- Markdown：`markdown-it` + `markdown-it-footnote` + `markdown-it-container`，frontmatter 用 `gray-matter`。
- 字体：构建时从 `@fontsource/noto-serif-sc` 与 `@fontsource-variable/newsreader` 复制分片并生成 `fonts.css`。
- 图片：`npm run og` 用 `sharp` 从 SVG 生成 OG 封面与各尺寸 PNG 图标（日常构建不需要重新生成）。

## 本地开发

```powershell
npm install
npm run dev      # http://127.0.0.1:4173 ，监听 content / src / public 改动并自动重建
npm run build    # 仅构建到 dist/
npm run check    # 校验 frontmatter、馆藏编号、内链与锚点、搜索索引与 sitemap
npm run og       # 重新生成 public/og-cover.png 与图标（改了站名或印章后再跑）
```

依赖安装缓存写在项目内的 `.npm-cache/`（见 `.npmrc`），避免污染系统目录。

## 内容模型

所有条目都在 `content/` 下，用 Markdown + YAML frontmatter 编写。构建时会校验必填字段、重复地址、重复馆藏编号与失效的 `related`。

### 重大活动 `content/events/*.md`

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 标题 |
| `subtitle` |  | 标题下的引言 / 副标题 |
| `summary` |  | 卡片与搜索摘要；留空取正文前 110 字 |
| `date` |  | `YYYY-MM` 或 `YYYY-MM-DD`，决定时间线位置 |
| `dateLabel` |  | 展示用日期，如 `2025.12` |
| `term` | 是 | `提前招` `高一上` `高一下` `高二上` `高二下` `高三上` `高三下`（`提前招` 用于 2025 年提前招阶段的条目） |
| `venue` / `organizer` / `participants` |  | 地点 / 主办 / 参与人员，不确定写“待校准” |
| `status` / `statusTone` |  | 默认 `待校对` / `draft` |
| `featured` / `featuredOrder` |  | 是否上首页精选及顺序 |
| `editorNote` |  | 正文上方的“编者说明” |
| `updated` / `author` / `changeNote` |  | 最后修订日期、作者、最近更改说明 |
| `tags` / `aliases` / `related` / `sources` |  | 标签；搜索别名；相关条目 slug；参考来源 |

### 文物手记 `content/artifacts/*.md`

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文物名称 |
| `catalog` |  | 馆藏编号，格式 `A67-000`，全站唯一 |
| `subtitle` / `summary` |  | 副标题 / 摘要 |
| `era` / `foundAt` / `material` / `collection` |  | 年代 / 发现位置 / 材质 / 现藏 |
| `status` / `statusTone` |  | 如 `常设`、`馆藏手记`、`征集线索` |
| `featured` / `featuredOrder` / `editorNote` |  | 同上 |
| `tags` / `aliases` / `related` |  | 同上 |

### 班级档案 `content/classes/*.md`

`title`、`summary` 必填；常用 `className`、`cohort`、`enrolled`、`graduated`、`headTeacher`、`motto`、`classSong`、`order`、`status`、`statusTone`。不确定的信息写“待考”，不要猜。

### 本站页面 `content/pages/*.md`

`preface`（创刊词）、`about`（关于本站）、`contribute`（参与编写）、`papers`（论文特藏）、`gallery`（图片特藏）、`teachers`（教师与教练）、`choir`（高一英语合唱比赛相册）七页。常用字段：`title`、`kicker`、`subtitle`、`summary`、`order`、`updated`、`status`、`infobox`。`contribute.md` 额外带 `widget: draft`，用于在正文后挂载草稿生成器与待撰条目；`papers.md` 通过站内 HTML 嵌入 `public/files/papers/` 下的 PDF，`gallery.md` 通过 `.figure-embed` 嵌图并引用 `public/images/gallery/` 下的图片，`choir.md` 用 `.photo-grid` 相册网格引用 `public/images/gallery/choir/` 下的缩略图与网页大图。

### 通用规则

- 任意条目设 `draft: true` 即不参与构建；设 `slug` 可覆盖由文件名推导的网址。
- 可选字段不会强制校验，但 `npm run check` 会给出提醒。
- 在 `content/` 下新增 `.md` 后运行 `npm run dev` 或 `npm run build` 即可看到页面。
- “待撰条目”列表在 `src/config.mjs` 的 `wanted` 中维护；搜索热词在 `searchSuggestionChips`。

### Markdown 扩展

除了标准 Markdown、表格与脚注，还支持自定义提示容器：

```markdown
::: note 展签
笺注 / 说明
:::

::: warn 留意
需要提醒读者的事
:::

::: todo 待补全
留给亲历者补充的问题
:::

::: quote
一段引文
:::
```

标题会自动生成锚点并收集进目录；外部链接自动加外链标识与 `rel="noopener noreferrer"`。

## 投稿方式

站点「参与编写」页给出了完整指南与邮件模板，共四条路径：

1. **邮件投稿（推荐）**：把正文、署名、是否同意公开、图片授权说明发到 <a67@totoqwq.eu.org>。内容不会直接公开，由编写组整理后再入库。
2. **在线草稿生成器**：在 `/contribute/#draft` 填写表单 → 生成 Markdown → 复制 / 下载 `.md` / 调用邮件客户端 / 打开 GitHub Issue。
3. **GitHub Issue**：使用仓库的「投稿 / 纠错」Issue 表单。
4. **直接编辑**：改 `content/` 下的 Markdown 并开 Pull Request。

隐私红线：

- 不要在公开 Issue、PR 或正文里写未经本人同意的真实姓名、联系方式、住址、成绩单等个人信息。
- 图片需确认拍摄者与画面中人物同意公开；公开 Issue 里先只写图片说明，不要直接上传照片。
- 邮件投稿的原始信件与附件只保存在维护者本地（`mail/` 下已 gitignore），不会提交进仓库。

邮件从收件到入库的整理流程、目录约定与待确认清单见 [`mail/README.md`](mail/README.md)（提取脚本：`npm run mail:extract`，即 `python mail/tools/extract_mail.py`）。

## 部署（GitHub Pages）

仓库已带两个工作流：

- `.github/workflows/deploy.yml`：推送到 `main`（或手动触发）→ `npm ci` → `npm run build` → `npm run check` → 通过 `actions/deploy-pages` 发布 `dist/`。
- `.github/workflows/ci.yml`：Pull Request 时运行构建与校验。

首次启用步骤：

1. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**（也可以由管理员调用 `POST /repos/TotoQWQ/A67Wiki/pages` 设置 `build_type=workflow`）。
2. **Custom domain** 填 `a67.totoqwq.eu.org`（仓库里 `public/CNAME` 也是这个值，构建后会复制到 `dist/CNAME`）。
3. 在 Cloudflare 的 `totoqwq.eu.org` 区域添加一条 DNS 记录：
   - 类型：`CNAME`
   - 名称：`a67`
   - 目标：`totoqwq.github.io`
   - 代理状态：**仅 DNS（灰云）**
4. 等 GitHub 签发证书后，在 Pages 设置中勾选 **Enforce HTTPS**。

`src/config.mjs` 中的 `url` 决定 canonical / OG / sitemap 的绝对地址；如果将来迁到别的域名，只需改这一处和 `public/CNAME`，以及 `.github/ISSUE_TEMPLATE/config.yml` 里的链接。`SITE_BASE` 环境变量可用于把站点部署在子路径下（例如 `/A67Wiki/`）。

> 为什么 `a67` 指向 `totoqwq.github.io` 而不是仓库名：`totoqwq.eu.org` 已是 `totoqwq.github.io` 用户站点的自定义域名；项目仓库配置了自定义域名 `a67.totoqwq.eu.org` 后，GitHub 会按请求的 Host 把流量交给本仓库的 Pages。

## 目录结构

```text
A67Wiki/
├─ content/                 条目与页面（Markdown + frontmatter）
│  ├─ events/               重大活动
│  ├─ artifacts/            文物手记
│  ├─ classes/              班级档案
│  └─ pages/                创刊词 / 关于本站 / 参与编写 / 论文特藏 / 图片特藏 / 教师与教练 / 合唱比赛相册
├─ public/                  静态文件：CNAME、favicon、OG 图、图标、webmanifest、files/papers/ 论文 PDF、images/gallery/ 图片（含 choir/ 合唱比赛相册）、images/school/ 学校字标
├─ scripts/
│  ├─ build.mjs             构建 dist/
│  ├─ dev.mjs               本地开发服务器 + 监听重建
│  ├─ check.mjs             内容与链接校验
│  └─ make-og.mjs           生成 OG 封面与 PNG 图标
├─ src/
│  ├─ config.mjs            站点配置、导航、学期、待撰条目
│  ├─ content.mjs           读取与校验内容
│  ├─ markdown.mjs          Markdown 渲染与 TOC
│  ├─ components.mjs        页头、页脚、卡片、信息框、草稿生成器…
│  ├─ pages.mjs             各页面模板
│  ├─ utils.mjs             工具函数
│  ├─ client/main.js        主题、搜索、筛选、TOC 高亮、草稿生成器
│  └─ styles/*.css          设计 token 与各页面样式（构建时拼接）
├─ mail/                    邮件投稿整理流程（原始邮件不入库）
└─ .github/                 Actions 工作流与 Issue 表单
```

## 许可

- **代码**（`scripts/`、`src/` 中除原创文案外的程序部分）：MIT License。
- **内容与原创文案**（`content/` 全部条目、站点文案、封面与印章设计）：CC BY-NC-SA 4.0。

详见 [`LICENSE`](LICENSE)。投稿经整理发布后，默认以同一内容许可署名发布，除非投稿人在来信中另有说明。
