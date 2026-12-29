<div align="center">
  <img src="./src/renderer/src/assets/readex-logo.png" width="112" height="112" alt="Readex logo" />
  <h1>Readex</h1>
  <p>A local-first, portable ebook reader for Windows.</p>
  <p>
    <a href="#english">English</a>
    ·
    <a href="#chinese">简体中文</a>
    ·
    <a href="./LICENSE">License</a>
    ·
    <a href="./DESIGN.md">Technical Design</a>
    ·
    <a href="https://linux.do/">友情链接：LINUX DO</a>
  </p>
</div>

<a id="english"></a>

## English

Readex is a local-first ebook reader for Windows. It requires no sign-in and does not include accounts or cloud sync. Books, workspaces, reading progress, settings, highlights, annotations, and bookmarks are stored in the `data/personal` directory next to the application. Local books work offline. Optional online libraries and text-to-speech require network access. Readex supports DRM-free EPUB, MOBI/KF8, text-based PDF, and TXT files, with highlights, notes, bookmarks, auto-scroll, and text-to-speech.

Author: Xiaoyao.Hao

### Features

- Supports DRM-free EPUB, MOBI/KF8, text-based PDF, and TXT.
- Multi-select or drag-and-drop import, SHA-256 deduplication, and automatic metadata and cover extraction.
- Each book has an independent workspace; open order, current book, and reading position are restored after restarting.
- EPUB continuous scrolling, MOBI/TXT chapter flow, and a PDF Canvas with a text selection layer.
- Table of contents, chapter progress, in-book search, reading position restoration, and a unified annotation model across formats.
- Four-color highlights, comments, bookmarks, copy, and a text context menu; notes support location, deletion, and Markdown export.
- Dark, light, eye-care, and custom themes, with adjustable font, font size, line height, paragraph spacing, letter spacing, and content width.
- Precision scrolling, smooth scrolling, small adjustments, and constant-speed auto-scroll from level 1 to 100.
- Online text-to-speech for TXT, MOBI/KF8, and EPUB, with voice, speed, volume, current-sentence highlighting, and caching.
- A non-always-on-top frameless floating reader that supports dragging from content or borders, text selection, minimization, and closing.
- Native Windows window controls, full screen, window snapping, multi-book workspaces, and a portable data directory.
- ZIP backup for `personal`, directory access, path copying, and safe clearing.

### Quick Start

Development environment:

```powershell
pnpm install
pnpm dev
```

Local verification:

```powershell
pnpm typecheck
pnpm test
pnpm build
```


#### Online Libraries (0.1.6)

Search starts with ixdzs. If the chosen provider is unavailable or has no matches, Readex tries the other provider unless you uncheck automatic switching. Related books found using a shorter Chinese phrase are labeled separately. Pasted book links go directly to their provider.

Open **在线书库** in the sidebar to browse Biquge (`www.biquge.tw`) or ixdzs (`ixdzs8.com`), search, or paste a book link. Books are added to the existing library; the reader loads one chapter at a time with a complete directory, chapter/page buttons, annotations, and saved reading positions. Opened chapters are cached locally. Uncached chapters and directory refreshes require a network connection. If Biquge search returns nothing, a clearly labelled fallback checks homepage recommendations. Online books support adjustable auto-scroll and text-to-speech, automatically continuing to the next chapter. Left/right arrow keys turn pages, including across chapter boundaries. Full-book text search is not currently supported.

#### Phone Window and Quick Appearance (0.1.5)

Click the phone icon in the reading toolbar to resize the current window to a compact portrait layout. Click the desktop icon or “恢复桌面” to restore its previous bounds. The reading appearance bar offers six backgrounds (white, green, blue, pink, gray, beige) and five text sizes (14, 16, 18, 22, 26 px). Choices are saved locally. PDF text uses the existing PDF zoom control.

#### Import and Read

Import books through the File menu, `Ctrl+O`, the import button, or by dragging ebooks into the window. Imported books appear in the library on the left. Click a book to create or restore its independent workspace.

#### Annotations and Notes

After selecting text, use the floating toolbar or context menu to add four-color highlights, comments, copies, and bookmarks. In the note editor, press `Enter` to save and `Ctrl+Enter` or `Shift+Enter` to insert a new line.

#### Auto-Scroll and Text-to-Speech

The controls on the right side of the reading area provide precision scrolling, auto-scroll, and text-to-speech. Auto-scroll supports speeds from 1 to 100 with color indicators. Text-to-speech supports TXT, MOBI/KF8, and EPUB and starts from the first sentence in the current viewport. PDF and scanned OCR content are not currently supported.

#### Floating Reader

The "Floating Reader" action in the reading toolbar hides the main window and opens a separate frameless window. The floating reader is not always on top. You can drag it from empty areas outside the text or from the left, right, and bottom borders, and a native drag strip is available inside the top edge. Text selection takes priority over window dragging. The top-right corner provides minimize and close buttons, while the right side provides controls to return to the main interface, scroll, and use text-to-speech.

#### Back Up Personal Data

Open Personal Data Management from the File menu to view the path and size, back up `personal` as a ZIP file, open the directory, copy the path, or safely clear it. Clearing only affects `personal`; it does not delete the original ebooks selected before import or the rebuildable `cache`.

### Data and Privacy

On first launch, the portable edition creates the following structure next to `Readex.exe`:

```text
data/
  personal/               # Books, settings, workspaces, progress, and notes; copy this directory when migrating
    settings.json
    library.json
    books/<bookId>/
      source.epub|mobi|pdf|txt
      metadata.json
      annotations.json
      reading-state.json
  cache/                  # Parsed content and TTS audio; safe to rebuild
    import/
    parsed/<bookId>/
    tts/
```

Core reading data is stored only on the local machine. When online text-to-speech is enabled, the sentence currently being synthesized is sent to the Microsoft Edge online speech service. Book files, notes, and the complete library are not uploaded. Packaged renderer windows block HTTP, HTTPS, and WebSocket requests by default; online library requests use a separate Chromium session that follows the system proxy and allows only the configured providers. Online text-to-speech is handled by the main process.

### Packaging

```powershell
pnpm dist:green   # Recommended: green directory ZIP, fastest startup
pnpm dist         # Single-file Portable EXE, easier to carry
pnpm dist:dir     # Uncompressed win-unpacked directory
pnpm dist:signed  # Validate the signing environment and build the Portable EXE and ZIP
```

Main output files:

```text
release/Readex-0.1.0.exe

```

You can also double-click `build-share-zip.bat` to create a lightweight share ZIP. The script builds the application, trims language packs, excludes personal data, creates the archive, and calculates its SHA-256 hash.


### Known Limitations

- Readex does not bypass Kindle, Adobe, or publisher DRM.
- `.azw3` is not an officially supported format in the file picker.
- Scanned PDFs have no OCR, so text selection, search, annotation, and text-to-speech are unavailable.
- Readex currently has no accounts, cloud sync, multi-device sync, automatic updates, or reading statistics.
- Global search covers notes only and does not include a full-text index across all books.
- Online text-to-speech depends on the network and the Microsoft Edge online speech service.

### License

Readex is source-available under the PolyForm Noncommercial License 1.0.0. You may use, modify, and distribute the software only for noncommercial purposes. Commercial use requires prior written permission from the copyright holder. This is not an OSI-approved open source license.

### Related Links

- [License](./LICENSE): PolyForm Noncommercial License 1.0.0.
- [Technical Design](./DESIGN.md): architecture, data contracts, internal logic, performance optimization, troubleshooting, and maintenance conventions.
- [LINUX DO](https://linux.do/): friend link.

---

<a id="chinese"></a>

## 简体中文

Readex 是一个面向 Windows 的本地优先电子书阅读器。应用不登录、不接入账号或云同步；图书、工作区、阅读进度、设置、高亮、批注和书签都保存在程序旁的 `data/personal` 目录。本地书籍可以离线阅读；在线书库与在线听书为可选联网功能。支持无 DRM 的 EPUB、MOBI/KF8、文本型 PDF 和 TXT，并提供高亮、笔记、书签、自动滚动与听书等完整阅读能力。

作者：Xiaoyao.Hao

## 功能概览

- 支持无 DRM 的 EPUB、MOBI/KF8、文本型 PDF 和 TXT。
- 多选或拖放导入，使用 SHA-256 去重，自动提取元数据与封面。
- 每本书拥有独立工作区，重启后恢复打开顺序、当前书籍和阅读位置。
- EPUB 连续滚动、MOBI/TXT 章节流、PDF Canvas 与文本选择层。
- 目录、章节进度、当前书搜索、阅读位置恢复和多格式统一标注模型。
- 四色高亮、评论、书签、复制和文本右键菜单；笔记支持定位、删除和 Markdown 导出。
- 深色、明亮、护眼和自定义主题，配色参照 Codex 桌面客户端，可调字体、字号、行距、段距、字距和内容宽度。
- 精细滚动、平滑滚动、上下微调，以及 1 至 100 级匀速自动滚动。
- TXT、MOBI/KF8、EPUB 在线听书，支持音色、语速、音量、当前句高亮和缓存。
- 非置顶无边框浮框阅读，支持内容与边框拖动、文本选择、最小化和关闭。
- Windows 原生窗口控制、全屏、贴边、多书工作区和便携数据目录。
- `personal` 支持 ZIP 备份、目录定位、路径复制和安全清空。

## 许可证

Readex 采用 PolyForm Noncommercial License 1.0.0 进行源码公开。允许个人学习及其他非商业用途下的使用、修改和分发；任何商业用途均须事先取得版权持有人的书面许可。该协议不属于 OSI 认可的开源协议。

## 相关链接

- [许可证](./LICENSE)：PolyForm Noncommercial License 1.0.0。
- [技术设计](./DESIGN.md)：架构、数据契约、内部逻辑、性能优化、故障排查和维护约定。
- [LINUX DO](https://linux.do/)：友情链接。


### 在线书库（0.1.6）

左侧选择“在线书库”，可切换笔趣阁（`www.biquge.tw`）和爱下电子书（`ixdzs8.com`）。支持首页推荐、书名/作者搜索，以及直接粘贴书籍详情、目录或章节链接。点击“加入书库并阅读”后，书籍会进入“全部书籍”。

在线阅读只加载当前章节，支持完整目录直接跳章、上一章/下一章、上一页/下一页、阅读设置、标注及重启后恢复阅读位置。“刷新目录”可以取得新增章节。已打开过的章节缓存在 `data/cache/parsed/<book-id>/online`，断网时仍可阅读缓存；未缓存章节需要联网。

默认优先使用爱下电子书。所选书源无结果或连接失败时，阅读器会尝试另一个书源；取消勾选“无结果或连接失败时自动换源”即可只查询当前网站。手动切换书源会保留关键词。较长的中文关键词未命中时，阅读器会尝试较短的词组，并将匹配内容标为“相关书籍”。可点击“原站搜索”用浏览器搜索原关键词。粘贴的书籍链接直接在对应网站打开，不会作为关键词发送给其他书源。

在线书籍支持调速自动滚动和听书，并会继续下一章。使用 ← / → 键可翻到上一页 / 下一页，章首章末可跨章。暂不支持全书正文搜索。

### 导入与阅读

通过文件菜单、`Ctrl+O`、导入按钮，或直接把电子书拖进窗口。导入后的图书会进入左侧书库，点击即可创建或恢复独立工作区。

### 标注与笔记

选中正文后可使用浮动工具或右键菜单添加四色高亮、评论、复制和书签。笔记编辑器使用 `Enter` 保存，`Ctrl+Enter` 或 `Shift+Enter` 换行。

### 手机窗口与快捷外观（0.1.5）

点击阅读工具栏的手机图标，将当前窗口切换为约 430 × 820 的竖屏阅读窗口，隐藏侧栏。再次点击桌面图标或顶部“恢复桌面”，恢复原来的窗口尺寸与最大化状态。阅读位置沿用当前章节。

阅读区上方提供与示例一致的白、绿、蓝、粉、灰、米色背景，以及超小、小、中、大、超大五档字号（14、16、18、22、26px），点选即生效并保存。文字字号适用于 TXT、MOBI、EPUB 和在线章节；PDF 使用显示设置中的 PDF 缩放。

### 自动滚动与听书

阅读区右侧提供精细滚动、自动滚动和听书控件。自动滚动支持 1 至 100 级速度和颜色提示；听书支持 TXT、MOBI/KF8、EPUB 和在线章节，并从当前视口第一句开始。PDF 和扫描版 OCR 暂不支持听书。

### 浮框阅读

阅读工具栏的“浮框阅读”会隐藏主窗口并打开独立无边框窗口。浮框不是系统置顶窗口；正文外空白区和左右、底部边框可拖动，顶部内侧提供原生拖动带。正文选区优先于窗口拖动，右上角保留最小化和关闭按钮，右侧可返回主界面或控制滚动和听书。

### 备份个人资料

从文件菜单打开“个人资料管理”，可以查看路径和占用、备份为 ZIP、打开目录、复制路径或安全清空。清空只处理 `personal`，不会删除导入前的原始电子书或可重建的 `cache`。

## 数据与隐私

便携版首次启动后会在 `Readex.exe` 同目录创建：

```text
data/
  personal/               # 图书、设置、工作区、进度、笔记，迁移时复制此目录
    settings.json
    library.json
    books/<bookId>/
      source.epub|mobi|pdf|txt
      metadata.json
      annotations.json
      reading-state.json
  cache/                  # 解析结果和听书音频，可安全重建
    import/
    parsed/<bookId>/
    tts/
```

核心阅读数据只保存在本机。启用在线听书时，当前朗读句子会发送给 Microsoft Edge 在线语音服务；图书文件、笔记和完整书库不会上传。打包版渲染窗口默认阻止 HTTP、HTTPS 和 WebSocket 请求，在线书库通过独立的 Chromium 网络会话访问指定书源，并使用系统代理；在线听书由主进程处理。

## 打包

```powershell
pnpm dist:green   # 推荐：绿色目录 ZIP，启动最快
pnpm dist         # 单文件 Portable EXE，便于携带
pnpm dist:dir     # 未压缩 win-unpacked 目录
pnpm dist:signed  # 校验签名环境并生成 Portable EXE 和 ZIP
```

主要输出：

```text
release/Readex-0.1.0.zip
release/Readex-0.1.0.exe
```

也可以双击 `build-share-zip.bat` 生成轻量分享 ZIP。该脚本会完成构建、语言包裁剪、排除个人数据、压缩和 SHA-256 计算。

## 已知限制

- 不绕过 Kindle、Adobe 或出版社 DRM。
- `.azw3` 不是文件选择器中的正式支持格式。
- 扫描版 PDF 没有 OCR，不能选择文字、搜索、标注或听书。
- 当前没有账号、云同步、多设备同步、自动更新和阅读统计。
- 全局搜索只覆盖笔记，不包含跨书正文全文索引。
- 在线听书依赖网络和 Microsoft Edge 在线语音服务。

更完整的实现与维护说明见 [技术设计](./DESIGN.md)。

### Windows 版本发布

GitHub Releases 按版本号提供两种 Windows x64 下载：`Readex-版本号-Setup-x64.exe` 安装版和 `Readex-版本号-Portable-x64.rar` 免安装版。安装版可选择目录，新安装在存在 D 盘时默认使用 `D:\Readex`；免安装版完整解压后运行 `Readex.exe`。两种版本均将书库和阅读记录保存到程序旁的 `data` 文件夹。更新前先退出程序，保留原有 `data`，并建议备份个人资料。

构建安装版运行 `pnpm dist:setup`；随后运行 `pnpm dist:rar` 生成真正的 RAR5 压缩包，需安装 WinRAR 或提供 `Rar.exe` 路径。产物位于 `release/v版本号/`，发布包不包含本地书库、缓存或测试数据。安装版卸载和升级仅清理安装文件，保留个人资料。
